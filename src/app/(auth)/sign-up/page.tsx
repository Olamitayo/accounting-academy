import Link from "next/link";
import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/auth-forms";
import { OAuthButtons } from "@/components/auth/oauth-buttons";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="text-xl font-semibold">Create your free account</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">
        Track progress, save lessons and practice for your exams.
      </p>
      <SignUpForm />
      <OAuthButtons />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
