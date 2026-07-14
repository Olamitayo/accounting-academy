"use server";

import { createHash, randomBytes } from "crypto";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { signIn, signOut } from "@/lib/auth";
import { sendMail } from "@/lib/mailer";

/** Shared shape returned to useActionState forms. */
export type FormState = { error?: string; success?: string };

const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters");

// ── Sign in ─────────────────────────────────────────────────────────────────

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const callbackUrl = (formData.get("callbackUrl") as string) || "/dashboard";
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: callbackUrl,
    });
    return {};
  } catch (err) {
    if (isRedirectError(err)) throw err; // successful sign-in redirects
    return { error: "Incorrect email or password." };
  }
}

export async function signInWithProvider(provider: "google" | "apple") {
  await signIn(provider, { redirectTo: "/dashboard" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

// ── Sign up ─────────────────────────────────────────────────────────────────

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name"),
  email: emailSchema,
  password: passwordSchema,
});

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }
  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists. Try signing in." };
  }

  await prisma.user.create({
    data: { name, email, passwordHash: await hash(password, 12) },
  });

  // Sign the new user straight in — redirects to the dashboard on success.
  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
    return {};
  } catch (err) {
    if (isRedirectError(err)) throw err;
    return { error: "Account created — please sign in." };
  }
}

// ── Password reset ──────────────────────────────────────────────────────────

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const email = parsed.data;

  // Same response whether or not the account exists — no email enumeration.
  const neutral = {
    success: "If an account exists for that email, a reset link has been sent.",
  };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return neutral;

  const token = randomBytes(32).toString("hex");
  await prisma.verificationToken.deleteMany({ where: { identifier: `reset:${email}` } });
  await prisma.verificationToken.create({
    data: {
      identifier: `reset:${email}`,
      token: sha256(token), // store only the hash
      expires: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    },
  });

  const base = process.env.APP_URL ?? "http://localhost:3000";
  const link = `${base}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
  await sendMail({
    to: email,
    subject: "Reset your Accounting Scholar password",
    text: `Hello ${user.name ?? ""},\n\nUse the link below to choose a new password. It expires in 1 hour.\n\n${link}\n\nIf you didn't request this, you can ignore this email.`,
  });

  return neutral;
}

const resetSchema = z.object({
  email: emailSchema,
  token: z.string().min(1, "Reset link is invalid"),
  password: passwordSchema,
});

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse({
    email: formData.get("email"),
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, token, password } = parsed.data;

  const record = await prisma.verificationToken.findFirst({
    where: { identifier: `reset:${email}`, token: sha256(token) },
  });
  if (!record || record.expires < new Date()) {
    return { error: "This reset link is invalid or has expired. Request a new one." };
  }

  await prisma.user.update({
    where: { email },
    data: { passwordHash: await hash(password, 12) },
  });
  await prisma.verificationToken.deleteMany({ where: { identifier: `reset:${email}` } });

  return { success: "Password updated. You can now sign in." };
}
