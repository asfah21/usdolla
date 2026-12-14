"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/lib/ui";

type LoginResponse = { error?: string; redirectTo?: string };

async function postJson(url: string, body: Record<string, unknown>) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => null)) as LoginResponse | null;

  return { ok: response.ok, data };
}

function ErrorBanner({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <p role="alert" className={errorBannerClass}>
      {message}
    </p>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState<"form" | "alex" | "admin" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function finish(redirectTo: string) {
    router.push(redirectTo);
    router.refresh();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending("form");
    setError(null);

    const { ok, data } = await postJson("/api/auth/login", { email, password });

    if (!ok) {
      setPending(null);
      setError(data?.error ?? "Sign in failed. Please try again.");
      return;
    }

    await finish(data?.redirectTo ?? "/");
  }

  async function handleQuickLogin(demo: "alex" | "admin") {
    setPending(demo);
    setError(null);

    const { ok, data } = await postJson("/api/auth/quick-login", { demo });

    if (!ok) {
      setPending(null);
      setError(data?.error ?? "Quick demo login failed.");
      return;
    }

    await finish(data?.redirectTo ?? "/");
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className={labelClass}>
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="alex@usdolla.test"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${inputClass} pr-12`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:text-brand"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="pt-0.5 text-right text-[10px] font-medium text-muted">
            Password resets are handled by an admin.
          </p>
        </div>

        <ErrorBanner message={error} />

        <button type="submit" disabled={pending !== null} className={primaryButtonClass}>
          {pending === "form" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogIn className="size-4" aria-hidden="true" />
          )}
          {pending === "form" ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="rounded-2xl border border-brand-soft bg-[#faf9ff] p-3.5">
        <p className="text-center text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
          Quick demo access
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleQuickLogin("alex")}
            disabled={pending !== null}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white text-[11px] font-medium text-foreground ring-1 ring-border-subtle transition hover:text-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending === "alex" ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
            )}
            Alex · User
          </button>
          <button
            type="button"
            onClick={() => handleQuickLogin("admin")}
            disabled={pending !== null}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white text-[11px] font-medium text-foreground ring-1 ring-border-subtle transition hover:text-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending === "admin" ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="size-3.5 text-brand" aria-hidden="true" />
            )}
            Admin
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-muted">
        New here?{" "}
        <Link href="/register" className="font-semibold text-brand hover:underline">
          Register with an invite code
        </Link>
      </p>
    </div>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const { ok, data } = await postJson("/api/auth/register", {
      name,
      email,
      password,
      inviteCode,
    });

    if (!ok) {
      setPending(false);
      setError(data?.error ?? "Registration failed. Please try again.");
      return;
    }

    router.push(data?.redirectTo ?? "/");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="register-name" className={labelClass}>
            Full name
          </label>
          <input
            id="register-name"
            name="name"
            autoComplete="name"
            placeholder="Jamie Tester"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="register-email" className={labelClass}>
            Email
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="register-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${inputClass} pr-12`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:text-brand"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="register-invite" className={labelClass}>
            Invite code
          </label>
          <input
            id="register-invite"
            name="inviteCode"
            autoComplete="off"
            placeholder="USD-AB12-CD34"
            value={inviteCode}
            onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
            className={`${inputClass} uppercase tracking-[0.12em]`}
            required
          />
          <p className="flex items-center gap-1.5 pt-0.5 text-[10px] font-medium text-muted">
            <ShieldCheck className="size-3 text-brand" aria-hidden="true" />
            Invite-only · single-use · expires within 24 hours
          </p>
        </div>

        <ErrorBanner message={error} />

        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-4" aria-hidden="true" />
          )}
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="text-center text-xs text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
