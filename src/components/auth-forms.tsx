"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  LogIn,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-emerald/60 focus:ring-2 focus:ring-emerald/20";

const labelClass = "block text-xs font-medium text-muted";

const primaryButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald/90 disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-emerald/40 disabled:cursor-not-allowed disabled:opacity-60";

function ErrorBanner({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
      {message}
    </p>
  );
}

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

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
            required
          />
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

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border-subtle" />
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
          Quick demo login
        </span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      <div className="grid gap-2">
        <button
          type="button"
          onClick={() => handleQuickLogin("alex")}
          disabled={pending !== null}
          className={secondaryButtonClass}
        >
          {pending === "alex" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="size-4 text-emerald" aria-hidden="true" />
          )}
          Quick Demo Login: Alex (User)
        </button>
        <button
          type="button"
          onClick={() => handleQuickLogin("admin")}
          disabled={pending !== null}
          className={secondaryButtonClass}
        >
          {pending === "admin" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ShieldCheck className="size-4 text-emerald" aria-hidden="true" />
          )}
          Quick Demo Login: Admin
        </button>
      </div>

      <p className="text-center text-xs text-muted">
        Closed test only.{" "}
        <Link href="/register" className="font-medium text-emerald hover:underline">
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
          <input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
            required
          />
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
            className={`${inputClass} font-mono uppercase tracking-widest`}
            required
          />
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
        <Link href="/login" className="font-medium text-emerald hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
