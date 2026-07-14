import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { Role } from "@/generated/prisma/enums";

/** Roles ordered by privilege — a higher role satisfies a lower requirement. */
const ROLE_RANK: Record<Role, number> = {
  STUDENT: 0,
  LECTURER: 1,
  EDITOR: 2,
  ADMIN: 3,
};

/** Returns the session user or redirects to sign-in (preserving the target). */
export async function requireUser(callbackUrl?: string) {
  const session = await auth();
  if (!session?.user) {
    const params = callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : "";
    redirect(`/sign-in${params}`);
  }
  return session.user;
}

/** Like requireUser, but also enforces a minimum role (e.g. EDITOR for /admin). */
export async function requireRole(minimum: Role, callbackUrl?: string) {
  const user = await requireUser(callbackUrl);
  if (ROLE_RANK[user.role] < ROLE_RANK[minimum]) redirect("/dashboard");
  return user;
}
