"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Cloud sign-in is not set up on this site.");
      return;
    }

    // Supabase puts errors in the hash or the query string when a link is bad or expired.
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const urlError = hash.get("error_description") ?? query.get("error_description");
    if (urlError) {
      setError(urlError);
      return;
    }

    const code = query.get("code");
    const linkError =
      "This sign-in link is not valid or it has already been used. Open the link in the same browser where you asked for it, or request a new link in Settings.";

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        // The Supabase client may already have exchanged the one-time code.
        // It only does that when this browser holds the matching verifier.
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        let session = data.session;

        if (code) {
          // A guest session has no email. Any session without an email means the
          // code exchange did not happen yet (or failed). Try it here to learn.
          if (!session || !session.user.email) {
            const { data: exchanged, error: exchangeError } =
              await supabase.auth.exchangeCodeForSession(code);
            if (cancelled) return;
            session = !exchangeError && exchanged.session ? exchanged.session : null;
          }
        }

        if (session) {
          router.replace("/library");
        } else {
          setError(linkError);
        }
      } catch {
        if (!cancelled) setError("Could not finish sign-in. Check your connection and try again.");
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [router]);

  return (
    <div className="view auth-callback">
      <div className={`auth-callback-card${error ? " is-error" : ""}`} role="status" aria-live="polite">
        {error ? (
          <>
            <TriangleAlert size={26} aria-hidden="true" />
            <h1>Sign-in link failed</h1>
            <p>{error}</p>
            <Link href="/settings" className="button button-lime">
              Open settings
            </Link>
          </>
        ) : (
          <>
            <LoaderCircle size={26} className="auth-spinner" aria-hidden="true" />
            <h1>Signing you in</h1>
            <p>One moment while BVAULT opens your workspace.</p>
          </>
        )}
      </div>
    </div>
  );
}
