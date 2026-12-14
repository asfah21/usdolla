"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { DesignIcon } from "@/components/design-icon";
import {
  errorBannerClass,
  inputClass,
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

function PasswordToggle({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? "Hide password" : "Show password"}
      className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center"
    >
      <span className="relative grid place-items-center">
        <DesignIcon name="eye" size={20} color="#898989" />
        {visible ? (
          <span className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#898989]" />
        ) : null}
      </span>
    </button>
  );
}

export function LoginForm({ showDemo = false }: { showDemo?: boolean }) {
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
        <div>
          <label htmlFor="login-email" className="sr-only">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="login-password" className="sr-only">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${inputClass} pr-12`}
              required
            />
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((value) => !value)}
            />
          </div>
        </div>

        <p className="text-right text-[12px] font-medium text-[#cacaca]">
          Forgot your password?
        </p>

        <ErrorBanner message={error} />

        <button type="submit" disabled={pending !== null} className={primaryButtonClass}>
          {pending === "form" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {pending === "form" ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="text-center text-[12px] text-[#343434]">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-brand hover:underline">
          Sign Up
        </Link>
      </p>

      {showDemo ? (
        <div className="flex items-center justify-center gap-3 text-[12px] text-[#cacaca]">
          <span>Demo access</span>
          <span className="h-3 w-px bg-[#ececf4]" />
          <button
            type="button"
            onClick={() => handleQuickLogin("alex")}
            disabled={pending !== null}
            className="font-medium text-brand transition hover:underline disabled:opacity-60"
          >
            {pending === "alex" ? "Loading…" : "Alex"}
          </button>
          <span className="h-3 w-px bg-[#ececf4]" />
          <button
            type="button"
            onClick={() => handleQuickLogin("admin")}
            disabled={pending !== null}
            className="font-medium text-brand transition hover:underline disabled:opacity-60"
          >
            {pending === "admin" ? "Loading…" : "Admin"}
          </button>
        </div>
      ) : null}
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
        <div>
          <label htmlFor="register-name" className="mb-1.5 block text-[12px] font-medium text-[#979797]">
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

        <div>
          <label htmlFor="register-email" className="mb-1.5 block text-[12px] font-medium text-[#979797]">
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

        <div>
          <label htmlFor="register-password" className="mb-1.5 block text-[12px] font-medium text-[#979797]">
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
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((value) => !value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-invite" className="mb-1.5 block text-[12px] font-medium text-[#979797]">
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
          <p className="mt-1.5 text-[10px] font-medium text-[#cacaca]">
            Invite-only · single-use · expires within 24 hours
          </p>
        </div>

        <ErrorBanner message={error} />

        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="text-center text-[12px] text-[#343434]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  );
}
