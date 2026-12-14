"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { DesignIcon } from "@/components/design-icon";

import {
  cardClass,
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  successBannerClass,
} from "@/lib/ui";

export function AdminCreateUserForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, isAdmin }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string; user?: { email: string } }
        | null;

      if (!response.ok) {
        setPending(false);
        setError(data?.error ?? "Could not create the account.");
        return;
      }

      setPending(false);
      setSuccess(
        `Created ${data?.user?.email ?? email}. They can sign in now with the temporary password; balance starts at $0.00.`,
      );
      setName("");
      setEmail("");
      setPassword("");
      setIsAdmin(false);
      router.refresh();
    } catch {
      setPending(false);
      setError("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cardClass}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-brand-soft text-brand">
          <DesignIcon name="invites" size={20} color="#ff4267" />
        </span>
        <div>
          <h2 className="text-[14px] font-semibold text-[#343434]">Create tester account</h2>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[#979797]">
            Adds a user directly, without an invite code. Share the temporary password with
            them.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3.5">
        <div className="space-y-1.5">
          <label htmlFor="new-user-name" className={labelClass}>
            Full name
          </label>
          <input
            id="new-user-name"
            name="name"
            autoComplete="off"
            placeholder="Jamie Tester"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="new-user-email" className={labelClass}>
            Email
          </label>
          <input
            id="new-user-email"
            name="email"
            type="email"
            autoComplete="off"
            placeholder="jamie@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="new-user-password" className={labelClass}>
            Temporary password
          </label>
          <input
            id="new-user-password"
            name="password"
            type="text"
            autoComplete="off"
            minLength={8}
            placeholder="min. 8 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <label className="flex items-center gap-2 text-[12px] font-medium text-[#979797]">
          <input
            type="checkbox"
            checked={isAdmin}
            onChange={(event) => setIsAdmin(event.target.checked)}
            className="size-4 rounded border-[#ececf4] accent-brand"
          />
          Grant admin access
        </label>
      </div>

      {error ? (
        <p role="alert" className={`${errorBannerClass} mt-3`}>
          {error}
        </p>
      ) : null}

      {success ? (
        <p role="status" className={`${successBannerClass} mt-3`}>
          {success}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={`${primaryButtonClass} mt-4`}>
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <DesignIcon name="invites" size={18} color="#ffffff" />
        )}
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
