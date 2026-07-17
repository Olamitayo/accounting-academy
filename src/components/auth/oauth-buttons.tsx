import { oauthProviderIds } from "@/lib/auth";
import { signInWithProvider } from "@/lib/auth-actions";
import { buttonClasses } from "@/components/ui/button";

const LABELS: Record<string, string> = {
  google: "Continue with Google",
  apple: "Continue with Apple",
};

/**
 * Server component: renders a button per configured OAuth provider.
 * With no AUTH_GOOGLE_ID / AUTH_APPLE_ID in the environment it renders
 * nothing, so credentials-only dev setups show a clean form.
 */
export function OAuthButtons() {
  if (oauthProviderIds.length === 0) return null;
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="space-y-2.5">
        {oauthProviderIds.map((provider) => (
          <form key={provider} action={signInWithProvider.bind(null, provider)}>
            <button type="submit" className={buttonClasses({ variant: "outline", className: "w-full" })}>
              {LABELS[provider] ?? `Continue with ${provider}`}
            </button>
          </form>
        ))}
      </div>
    </>
  );
}
