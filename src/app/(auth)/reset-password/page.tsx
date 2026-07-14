import Link from "next/link";
import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  const { token, email } = await searchParams;

  if (!token || !email) {
    return (
      <>
        <h1 className="text-xl font-semibold">Link not valid</h1>
        <p className="mb-6 mt-1 text-sm text-muted-foreground">
          This reset link is missing its token. Request a fresh one below.
        </p>
        <Link href="/forgot-password" className="font-medium text-primary hover:underline">
          Request a new reset link
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-xl font-semibold">Choose a new password</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">
        Setting a new password for <span className="font-medium text-foreground">{email}</span>.
      </p>
      <ResetPasswordForm token={token} email={email} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Done?{" "}
        <Link href="/sign-in" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
