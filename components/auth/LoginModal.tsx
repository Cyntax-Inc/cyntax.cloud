"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, LogIn, X } from "lucide-react";
import CyntaxLogo from "../CyntaxLogo";
import TurnstileChallenge from "./TurnstileChallenge";

const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

// Only mount the form and security widget while the modal is requested.
export default function LoginModal() {
  const searchParams = useSearchParams();

  return searchParams.get("login") === "1" ? <LoginDialog /> : null;
}

function LoginDialog() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const busyRef = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement;
    const htmlOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;

    // Open before the Turnstile child's passive effects measure its width.
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) dialog.close();
      document.documentElement.style.overflow = htmlOverflow;
      document.body.style.overflow = bodyOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  function closeDialog() {
    if (busyRef.current) return;

    const url = new URL(window.location.href);
    url.searchParams.delete("login");
    // Next.js synchronizes native history changes with useSearchParams.
    // Keep the current scroll position and any unrelated URL parameters.
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Keep the password-visibility restriction even for Enter submissions.
    if (busyRef.current || showPassword) return;

    if (!turnstileSiteKey || !turnstileToken) {
      setError("Please complete the security verification.");
      return;
    }

    busyRef.current = true;
    setLoading(true);
    setError("");
    let undoFirebaseSignIn: (() => Promise<void>) | undefined;

    try {
      // Public homepage visitors do not need Firebase initialized to browse.
      const [{ signInWithEmailAndPassword, signOut }, { auth }] = await Promise.all([
        import("firebase/auth"),
        import("../../lib/firebase"),
      ]);
      const cred = await signInWithEmailAndPassword(auth, email, password);
      undoFirebaseSignIn = () => signOut(auth);
      const idToken = await cred.user.getIdToken();

      const sessionRes = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, turnstileToken }),
      });
      const sessionData = await sessionRes.json();

      if (!sessionRes.ok) {
        if (sessionRes.status === 403) {
          throw new Error("Security verification failed. Please try again.");
        }
        if (sessionRes.status === 503) {
          throw new Error("Security verification is unavailable. Please try again later.");
        }
        throw new Error(sessionData.error || "Unable to create session");
      }

      // Keep the modal locked until the authenticated dashboard replaces it.
      router.replace("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      if (undoFirebaseSignIn) {
        await undoFirebaseSignIn().catch(() => {});
      }

      const code = err && typeof err === "object" && "code" in err ? err.code : null;
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        setError("Invalid email or password.");
      } else if (err instanceof Error && err.message.startsWith("Security verification")) {
        setError(err.message);
      } else {
        console.error("Authentication error:", err);
        setError("Unable to sign in. Please try again later.");
      }

      // A Turnstile token must not be reused for another login attempt.
      setTurnstileToken(null);
      setResetSignal((count) => count + 1);
      busyRef.current = false;
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="client-login-title"
      aria-describedby="client-login-description"
      aria-busy={loading}
      onCancel={(e) => {
        e.preventDefault();
        closeDialog();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_1.5rem)] w-[calc(100%_-_1.5rem)] max-w-[440px] overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#10131f] p-0 text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="p-4 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <CyntaxLogo className="w-[136px] sm:w-[156px]" />
            <span className="border-l border-white/20 pl-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300">
              
            </span>
          </div>
          <button
            type="button"
            aria-label="Close client login"
            onClick={closeDialog}
            disabled={loading}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:border-white/25 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 border-b border-white/10 pb-5">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[var(--cloud-accent)]">
            <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
            Secure client access
          </div>
          <h2 id="client-login-title" className="text-2xl font-semibold tracking-tight text-white">
            Client login
          </h2>
          <p id="client-login-description" className="mt-2 text-sm leading-6 text-slate-400">
            Sign in to manage billing, invoices and support.
          </p>
        </div>

        <form onSubmit={login} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-white/80">
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="you@company.com"
              className="h-12 w-full rounded-lg border border-white/15 bg-white/[0.04] px-3.5 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-violet-400/60 sm:text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={loading}
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-white/80">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="h-12 w-full rounded-lg border border-white/15 bg-white/[0.04] pl-3.5 pr-14 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-violet-400/60 sm:text-sm [&::-ms-reveal]:hidden"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoCapitalize="none"
                spellCheck={false}
                aria-describedby="password-visibility-status"
                readOnly={loading}
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-controls="login-password"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                disabled={loading}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
              </button>
            </div>
            <p
              id="password-visibility-status"
              role="status"
              className={showPassword ? "mt-2 text-xs leading-5 text-amber-300" : "sr-only"}
            >
              {showPassword ? "Hide your password to continue signing in." : ""}
            </p>
          </div>

          <div className="min-w-0">
            {turnstileSiteKey ? (
              <TurnstileChallenge
                siteKey={turnstileSiteKey}
                onTokenChange={setTurnstileToken}
                resetSignal={resetSignal}
              />
            ) : (
              <p className="text-sm text-rose-300">
                Security verification is unavailable. Please contact support.
              </p>
            )}
          </div>

          {error ? (
            <div role="alert" className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-300">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading || showPassword || !turnstileToken || !turnstileSiteKey}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[var(--cloud-accent)]/50 bg-[var(--cloud-primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--cloud-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
            <LogIn className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <p className="mt-5 border-t border-white/10 pt-4 text-center text-xs leading-5 text-slate-400">
          Need account assistance?{" "}
          <a href="mailto:hosting@cyntax.cloud" className="font-medium text-[var(--cloud-accent)] transition hover:text-white">
            Contact support
          </a>
        </p>
      </div>
    </dialog>
  );
}
