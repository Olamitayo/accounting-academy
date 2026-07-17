"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { reindexAll } from "@/lib/search";
import { syncKnowledgeChunks } from "@/lib/rag/indexing";
import type { Role, SectionKind } from "@/generated/prisma/enums";

/**
 * Admin server actions. Every action re-checks the caller's role from the
 * session — server actions are public endpoints, so page-level gating is
 * never enough. EDITOR can draft and edit; ADMIN can publish and manage
 * users. Role changes take effect at the user's next sign-in (JWT-based
 * sessions carry the role).
 */

const ROLE_RANK: Record<Role, number> = { STUDENT: 0, LECTURER: 1, EDITOR: 2, ADMIN: 3 };

async function requireRole(minimum: Role) {
  const session = await auth();
  const role = session?.user?.role;
  if (!role || ROLE_RANK[role] < ROLE_RANK[minimum]) {
    return null;
  }
  return session!.user;
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

// ── Lessons ─────────────────────────────────────────────────────────────────

export async function createLesson(formData: FormData): Promise<void> {
  const user = await requireRole("EDITOR");
  if (!user) redirect("/dashboard");

  const parsed = z
    .object({
      moduleId: z.string().min(1),
      title: z.string().trim().min(3).max(150),
      summary: z.string().trim().min(10).max(400),
    })
    .safeParse({
      moduleId: formData.get("moduleId"),
      title: formData.get("title"),
      summary: formData.get("summary"),
    });
  if (!parsed.success) redirect("/admin/lessons/new?error=validation");

  const { moduleId, title, summary } = parsed.data;
  const slug = slugify(title);
  const siblingCount = await prisma.lesson.count({ where: { moduleId } });
  const lesson = await prisma.lesson.create({
    data: {
      moduleId,
      slug,
      title,
      summary,
      order: siblingCount,
      status: "DRAFT",
      sections: {
        create: [
          {
            kind: "DEFINITION",
            heading: "Definition",
            body: "Start writing here…",
            order: 0,
          },
        ],
      },
    },
  });
  revalidatePath("/admin/lessons");
  redirect(`/admin/lessons/${lesson.id}`);
}

export async function updateLessonMeta(
  lessonId: string,
  formData: FormData
): Promise<void> {
  const user = await requireRole("EDITOR");
  if (!user) redirect("/dashboard");

  const parsed = z
    .object({
      title: z.string().trim().min(3).max(150),
      summary: z.string().trim().min(10).max(400),
      estMinutes: z.coerce.number().int().min(1).max(180),
    })
    .safeParse({
      title: formData.get("title"),
      summary: formData.get("summary"),
      estMinutes: formData.get("estMinutes"),
    });
  if (!parsed.success) return;

  await prisma.lesson.update({ where: { id: lessonId }, data: parsed.data });
  revalidatePath(`/admin/lessons/${lessonId}`);
}

// ── Sections ────────────────────────────────────────────────────────────────

export async function updateSection(
  sectionId: string,
  formData: FormData
): Promise<void> {
  const user = await requireRole("EDITOR");
  if (!user) redirect("/dashboard");

  const parsed = z
    .object({
      heading: z.string().trim().max(150),
      body: z.string().trim().min(1),
      kind: z.string(),
    })
    .safeParse({
      heading: formData.get("heading"),
      body: formData.get("body"),
      kind: formData.get("kind"),
    });
  if (!parsed.success) return;

  const section = await prisma.lessonSection.update({
    where: { id: sectionId },
    data: {
      heading: parsed.data.heading || null,
      body: parsed.data.body,
      kind: parsed.data.kind as SectionKind,
    },
  });
  revalidatePath(`/admin/lessons/${section.lessonId}`);
}

export async function addSection(lessonId: string, formData: FormData): Promise<void> {
  const user = await requireRole("EDITOR");
  if (!user) redirect("/dashboard");
  const kind = (formData.get("kind") ?? "EXPLANATION") as SectionKind;

  const max = await prisma.lessonSection.aggregate({
    where: { lessonId },
    _max: { order: true },
  });
  await prisma.lessonSection.create({
    data: {
      lessonId,
      kind,
      heading: null,
      body: "Write this section…",
      order: (max._max.order ?? -1) + 1,
    },
  });
  revalidatePath(`/admin/lessons/${lessonId}`);
}

export async function deleteSection(sectionId: string): Promise<void> {
  const user = await requireRole("EDITOR");
  if (!user) redirect("/dashboard");
  const section = await prisma.lessonSection.delete({ where: { id: sectionId } });
  revalidatePath(`/admin/lessons/${section.lessonId}`);
}

export async function moveSection(sectionId: string, direction: "up" | "down"): Promise<void> {
  const user = await requireRole("EDITOR");
  if (!user) redirect("/dashboard");

  const section = await prisma.lessonSection.findUniqueOrThrow({ where: { id: sectionId } });
  const neighbor = await prisma.lessonSection.findFirst({
    where: {
      lessonId: section.lessonId,
      order: direction === "up" ? { lt: section.order } : { gt: section.order },
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });
  if (neighbor) {
    await prisma.$transaction([
      prisma.lessonSection.update({ where: { id: section.id }, data: { order: neighbor.order } }),
      prisma.lessonSection.update({ where: { id: neighbor.id }, data: { order: section.order } }),
    ]);
  }
  revalidatePath(`/admin/lessons/${section.lessonId}`);
}

// ── Approval workflow ───────────────────────────────────────────────────────

export async function setLessonStatus(
  lessonId: string,
  status: "DRAFT" | "IN_REVIEW"
): Promise<void> {
  const user = await requireRole("EDITOR");
  if (!user) redirect("/dashboard");
  await prisma.lesson.update({ where: { id: lessonId }, data: { status } });
  revalidatePath(`/admin/lessons/${lessonId}`);
  revalidatePath("/admin/lessons");
}

/** ADMIN only: snapshot a revision, publish, and rebuild derived indexes. */
export async function publishLesson(lessonId: string): Promise<void> {
  const user = await requireRole("ADMIN");
  if (!user) redirect("/dashboard");

  const lesson = await prisma.lesson.findUniqueOrThrow({
    where: { id: lessonId },
    include: { sections: { orderBy: { order: "asc" } } },
  });

  await prisma.$transaction([
    prisma.lessonRevision.create({
      data: {
        lessonId,
        version: lesson.version,
        authorId: user.id,
        note: `Published by ${user.name ?? user.email}`,
        snapshot: JSON.parse(
          JSON.stringify({
            title: lesson.title,
            summary: lesson.summary,
            estMinutes: lesson.estMinutes,
            sections: lesson.sections.map((s) => ({
              kind: s.kind,
              heading: s.heading,
              body: s.body,
              order: s.order,
            })),
          })
        ),
      },
    }),
    prisma.lesson.update({
      where: { id: lessonId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        version: { increment: 1 },
      },
    }),
  ]);

  // Derived stores: search index + tutor knowledge chunks.
  try {
    await reindexAll();
    await syncKnowledgeChunks();
  } catch (err) {
    console.error("[publish] reindex failed", err);
  }

  revalidatePath(`/admin/lessons/${lessonId}`);
  revalidatePath("/admin/lessons");
  revalidatePath("/courses");
}

// ── Users (ADMIN) ───────────────────────────────────────────────────────────

export async function setUserRole(userId: string, formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  if (!admin) redirect("/dashboard");
  if (admin.id === userId) return; // cannot change your own role
  const parsed = z.enum(["STUDENT", "LECTURER", "EDITOR", "ADMIN"]).safeParse(formData.get("role"));
  if (!parsed.success) return;
  await prisma.user.update({ where: { id: userId }, data: { role: parsed.data as Role } });
  revalidatePath("/admin/users");
}
