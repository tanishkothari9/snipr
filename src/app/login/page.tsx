"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Brand } from "@/components/Brand";

type AuthMode = "login" | "signup";

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const isSignup = mode === "signup";

  // 🔒 lock body scroll while login page is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // ✅ if already logged in and user opens /login, send them back
  useEffect(() => {
    let cancelled = false;

    async function checkIfLoggedIn() {
      try {
        const res = await fetch("/api/verify");
        if (!res.ok || cancelled) return;
        redirectBackOrHome();
      } catch {
        // ignore – treat as not logged in
      }
    }

    checkIfLoggedIn();

    return () => {
      cancelled = true;
    };
  }, [router]);

  function redirectBackOrHome() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
    setPassword("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignup) {
        const signupRes = await fetch("/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });

        if (!signupRes.ok) {
          const data = await signupRes.json().catch(() => ({}));
          throw new Error(data.error || "Signup failed. Please try again.");
        }

        const loginRes = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        if (!loginRes.ok) {
          throw new Error(
            "Account created but auto login failed. Try logging in.",
          );
        }
      } else {
        const loginRes = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        if (!loginRes.ok) {
          throw new Error("Invalid email or password.");
        }
      }

      redirectBackOrHome();
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setOauthLoading(true);
    setError(null);
    try {
      await signIn("google", { callbackUrl: "/" });
    } catch {
      setError("Unable to connect Google right now. Please try again.");
      setOauthLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="relative w-full max-w-md">
        <Card className="overflow-hidden rounded-2xl border border-neutral-800/80 bg-neutral-950/80 text-neutral-50 shadow-2xl shadow-black/50 backdrop-blur-xl !p-0 !gap-0">
          {/* HEADER */}
          <CardHeader className="!flex !flex-col !items-center !space-y-4 !px-8 !pt-8 !pb-6 text-center">
            <Brand className="mx-auto" />
            <CardTitle className="!text-2xl font-semibold tracking-tight text-neutral-50">
              {isSignup ? "Create your account" : "Welcome back"}
            </CardTitle>
            <CardDescription className="!text-sm leading-relaxed text-neutral-400">
              {isSignup
                ? "Sign up to start creating, tracking and managing your links."
                : "Log in to access your dashboard and link analytics."}
            </CardDescription>
          </CardHeader>

          {/* CONTENT */}
          <CardContent className="!px-8 !pt-0 !pb-8 !space-y-6">
            {/* mode toggle */}
            <div className="flex rounded-full border border-neutral-800 bg-neutral-900/90 p-1 text-sm font-medium text-neutral-400">
              <Button
                type="button"
                variant="ghost"
                onClick={() => switchMode("login")}
                className={`flex-1 !h-10 !rounded-full transition-all ${
                  !isSignup
                    ? "bg-neutral-50 text-neutral-900 shadow-sm hover:bg-neutral-100"
                    : "text-neutral-400 hover:bg-neutral-800/70 hover:text-neutral-50"
                }`}
              >
                Log in
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => switchMode("signup")}
                className={`flex-1 !h-10 !rounded-full transition-all ${
                  isSignup
                    ? "bg-neutral-50 text-neutral-900 shadow-sm hover:bg-neutral-100"
                    : "text-neutral-400 hover:bg-neutral-800/70 hover:text-neutral-50"
                }`}
              >
                Sign up
              </Button>
            </div>

            {/* error banner */}
            {error && (
              <div className="rounded-lg border border-neutral-700 bg-neutral-900/90 px-4 py-3 text-sm text-neutral-100">
                <span className="font-medium text-neutral-200">Error: </span>
                <span className="text-neutral-300">{error}</span>
              </div>
            )}

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
              noValidate
            >
              {isSignup && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="name"
                    className="text-sm font-medium text-neutral-300"
                  >
                    Full name
                  </label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tanish Kothari"
                    required
                    className="!h-11 !rounded-xl !px-4 border-neutral-800 bg-neutral-900/85 text-sm placeholder:text-neutral-600 focus-visible:ring-neutral-200"
                    autoComplete="name"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-neutral-300"
                >
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="!h-11 !rounded-xl !px-4 border-neutral-800 bg-neutral-900/85 text-sm placeholder:text-neutral-600 focus-visible:ring-neutral-200"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-neutral-300"
                  >
                    Password
                  </label>
                  {!isSignup && (
                    <button
                      type="button"
                      className="text-xs font-medium text-neutral-300 underline-offset-2 hover:text-neutral-100 hover:underline"
                    >
                      Forgot?
                    </button>
                  )}
                </div>

                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="!h-11 !rounded-xl !px-4 border-neutral-800 bg-neutral-900/85 text-sm placeholder:text-neutral-600 focus-visible:ring-neutral-200"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                />
              </div>

              <Button
                type="submit"
                className="mt-2 w-full !h-11 !rounded-lg bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 text-sm font-semibold text-neutral-900 shadow-lg shadow-black/40 transition-all hover:from-neutral-300 hover:via-neutral-200 hover:to-neutral-300 hover:shadow-black/60 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={loading || oauthLoading}
              >
                {loading
                  ? "Please wait..."
                  : isSignup
                  ? "Create account"
                  : "Log in"}
              </Button>
            </form>

            {/* divider */}
            <div className="flex items-center gap-3 py-2 text-xs text-neutral-500">
              <Separator className="flex-1 bg-neutral-800" />
              <span className="shrink-0">or continue with</span>
              <Separator className="flex-1 bg-neutral-800" />
            </div>

            {/* Google button */}
                  <Button
  type="button"
  onClick={handleGoogleSignIn}
  className="flex w-full !h-11 items-center justify-center gap-2.5 !rounded-xl border border-neutral-700 bg-neutral-950/80 text-sm font-medium text-neutral-100
             transition-all duration-200
             hover:bg-white hover:text-neutral-900 hover:border-white hover:shadow-[0_10px_40px_rgba(255,255,255,0.15)] hover:-translate-y-0.5
             disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
  disabled={loading || oauthLoading}
>
  <span className="flex h-5 w-5 items-center justify-center rounded bg-neutral-900 text-xs font-bold text-neutral-50">
    G
  </span>
  <span>
    {oauthLoading ? "Connecting Google..." : "Continue with Google"}
  </span>
</Button>


          </CardContent>

          {/* FOOTER */}
          <CardFooter className="border-t border-neutral-800/60 !flex !flex-col !items-center !gap-2 !px-8 !pt-6 !pb-8 text-center">
            <div className="text-sm text-neutral-400">
              {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={() => switchMode(isSignup ? "login" : "signup")}
                className="font-semibold text-neutral-100 underline-offset-4 hover:underline"
              >
                {isSignup ? "Log in" : "Sign up"}
              </button>
            </div>
            <p className="text-xs text-neutral-600">
              By continuing, you agree to our Terms and Privacy Policy.
            </p>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
