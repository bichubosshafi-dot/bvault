"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";

const LINK_ERROR =
  "This sign-in link is not valid, has expired, or was already used. Open Profile & settings and request a new link.";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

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
    const urlError =
      hash.get("error_description") ??
      query.get("error_description") ??
      hash.get("error") ??
      query.get("error");
    if (urlError) {
      setError(urlError);
      return;
    }

    // New links put the tokens in the hash. Old PKCE links put a one-time code
    // in the query string.
    const hasHashTokens = Boolean(hash.get("access_token") && hash.get("refresh_token"));
    const code = query.get("code");
    if (!hasHashTokens && !code) {
      setError(LINK_ERROR);
      return;
    }

    let cancelled = false;

    async function finishSignIn() {
      if (!supabase) return;
      let codeTried = false;

      // The Supabase client reads the session tokens from the URL when it
      // loads. Give it a moment, then read the session. If this is an old PKCE
      // link, try the one-time code as a fallback.
      for (let attempt = 0; attempt < 20; attempt += 1) {
        if (cancelled) return;
        try {
          const { data } = await supabase.auth.getSession();
          if (cancelled) return;
          let session = data.session;

          if (code && !codeTried && (!session || !session.user.email)) {
            codeTried = true;
            const { data: exchanged, error: exchangeError } =
              await supabase.auth.exchangeCodeForSession(code);
            if (cancelled) return;
            if (!exchangeError && exchanged.session) session = exchanged.session;
          }

          if (session?.user.email) {
            router.replace("/library");
            return;
          }
        } catch {
          // Try again on the next pass.
        }
        await sleep(250);
      }

      if (!cancelled) setError(LINK_ERROR);
    }

    void finishSignIn();

    return () => {
      cancelled = true;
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
