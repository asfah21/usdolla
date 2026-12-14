"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-emerald/60 focus:ring-2 focus:ring-emerald/20";

const labelClass = "block text-xs font-medium text-muted";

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
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-4"
    >
      <div>
        <h2 className="text-sm font-semibold text-foreground">Create tester account</h2>
        <p className="mt-0.5 text-xs text-muted">
          Adds a user directly, without an invite code. Share the temporary password with them.
        </p>
      </div>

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
          className={`${inputClass} font-mono`}
          required
        />
      </div>

      <label className="flex items-center gap-2 text-xs text-muted">
        <input
          type="checkbox"
          checked={isAdmin}
          onChange={(event) => setIsAdmin(event.target.checked)}
          className="size-4 rounded border-border-subtle bg-background accent-emerald"
        />
        Grant admin access
      </label>

      {error ? (
        <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {error}
        </p>
      ) : null}

      {success ? (
        <p role="status" className="rounded-lg bg-emerald/10 px-3 py-2 text-xs text-emerald">
          {success}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <UserPlus className="size-4" aria-hidden="true" />
        )}
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
