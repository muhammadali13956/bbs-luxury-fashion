"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import IntroSequence from "@/components/intro/IntroSequence";
import GlassCard from "@/components/ui/GlassCard";
import MagneticButton from "@/components/cursor/MagneticButton";
import { isApplePlatform } from "@/lib/utils";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.4 14.7 2.5 12 2.5 6.8 2.5 2.6 6.7 2.6 12S6.8 21.5 12 21.5c6.9 0 9.3-4.8 9.3-7.3 0-.5-.1-.9-.1-1.3H12z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.16 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.91h-2.34V22c4.78-.78 8.44-4.94 8.44-9.94Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.365 1.43c0 1.14-.44 2.05-1.31 2.9-.87.85-1.9 1.34-2.98 1.25-.11-1.09.44-2.13 1.28-2.94.87-.83 2.05-1.34 3.01-1.21ZM19.5 17.1c-.5 1.16-.74 1.68-1.39 2.71-.9 1.44-2.17 3.24-3.75 3.25-1.4.02-1.76-.92-3.66-.91-1.9.01-2.3.93-3.7.91-1.58-.02-2.78-1.64-3.68-3.08C1.13 16.3.66 11.6 2.6 8.51c1.02-1.63 2.71-2.6 4.28-2.6 1.6 0 2.6.92 3.94.92 1.29 0 2.06-.92 3.94-.92 1.4 0 2.88.77 3.94 2.09-3.47 1.9-2.9 6.9.8 9.1Z" />
    </svg>
  );
}

export default function LoginPage() {
  const [showApple, setShowApple] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/shop";
  const authError = searchParams.get("error");

  useEffect(() => {
    setShowApple(isApplePlatform());
  }, []);

  async function handleSignIn(provider: "google" | "facebook" | "apple") {
    setLoading(provider);
    await signIn(provider, { callbackUrl });
  }

  return (
    <IntroSequence>
      <main className="relative flex min-h-screen items-center justify-center px-6 py-24">
        <GlassCard strong className="w-full max-w-md p-10 md:p-12">
          <div className="mb-10 text-center">
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.5em] text-white/40">
              Maison de Mode
            </p>
            <h1 className="mt-3 font-display text-4xl italic text-gradient-aurora">BBS</h1>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              Sign in to enter the atelier. One account, every collection.
            </p>
          </div>

          {authError && (
            <p className="mb-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-center text-xs text-red-200">
              Sign-in failed. Please try again.
            </p>
          )}

          <div className="flex flex-col gap-3">
            <MagneticButton
              variant="glass"
              className="w-full justify-center bg-white/95 !text-void"
              onClick={() => handleSignIn("google")}
              disabled={loading !== null}
            >
              <GoogleIcon />
              {loading === "google" ? "Connecting…" : "Continue with Google"}
            </MagneticButton>

            <MagneticButton
              variant="glass"
              className="w-full justify-center"
              onClick={() => handleSignIn("facebook")}
              disabled={loading !== null}
            >
              <FacebookIcon />
              {loading === "facebook" ? "Connecting…" : "Continue with Facebook"}
            </MagneticButton>

            {showApple && (
              <MagneticButton
                variant="glass"
                className="w-full justify-center bg-black/60"
                onClick={() => handleSignIn("apple")}
                disabled={loading !== null}
              >
                <AppleIcon />
                {loading === "apple" ? "Connecting…" : "Continue with Apple"}
              </MagneticButton>
            )}
          </div>

          <p className="mt-10 text-center text-[0.7rem] leading-relaxed text-white/35">
            By continuing you agree to BBS's Terms of Service and Privacy
            Policy. We never post without your permission.
          </p>
        </GlassCard>
      </main>
    </IntroSequence>
  );
}
