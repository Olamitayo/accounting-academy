import Link from "next/link";
import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/auth-forms";
import { OAuthButtons } from "@/components/auth/oauth-buttons";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  return (
    <>
      <h1 className="text-xl font-semibold">Welcome back</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">
        Pick up your learning where you stopped.
      </p>
      <SignInForm callbackUrl={callbackUrl} />
      <OAuthButtons />
      <div className="mt-6 space-y-1.5 text-center text-sm text-muted-foreground">
        <p>
          <Link href="/forgot-password" className="hover:text-foreground">
            Forgot your password?
          </Link>
        </p>
        <p>
          New here?{" "}
          <Link href="/sign-up" className="font-medium text-primary hover:underline">
            Create a free account
          </Link>
        </p>
      </div>
    </>
  );
}
