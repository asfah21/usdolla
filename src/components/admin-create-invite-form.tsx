"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, Ticket } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-emerald/60 focus:ring-2 focus:ring-emerald/20";

const labelClass = "block text-xs font-medium text-muted";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const DURATION_OPTIONS = [
  { value: 1, label: "1 hour" },
  { value: 6, label: "6 hours" },
  { value: 12, label: "12 hours" },
  { value: 24, label: "24 hours (max)" },
] as const;

function randomInviteCode(): string {
  const values = new Uint8Array(8);
  crypto.getRandomValues(values);

  let body = "";
  for (let index = 0; index < 8; index += 1) {
    body += CODE_ALPHABET[values[index] % CODE_ALPHABET.length];
    if (index === 3) {
      body += "-";
    }
  }

  return `USD-${body}`;
}

type CreatedInvite = {
  code: string;
  expiresAt: string;
  durationHours: number;
};

export function AdminCreateInviteForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [durationHours, setDurationHours] = useState<number>(24);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedInvite | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setCreated(null);
    setCopied(false);

    try {
      const response = await fetch("/api/admin/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim() || undefined,
          durationHours,
          note,
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string; invite?: CreatedInvite }
        | null;

      if (!response.ok || !data?.invite) {
        setPending(false);
        setError(data?.error ?? "Could not create the invite code.");
        return;
      }

      setPending(false);
      setCreated(data.invite);
      setCode("");
      setNote("");
      router.refresh();
    } catch {
      setPending(false);
      setError("Network error. Please try again.");
    }
  }

  async function copyCode() {
    if (!created) {
      return;
    }

    try {
      await navigator.clipboard.writeText(created.code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-4"
    >
      <div>
        <h2 className="text-sm font-semibold text-foreground">New invite code</h2>
        <p className="mt-0.5 text-xs text-muted">
          Single-use. Expires in 1–24 hours. Leave the code empty to generate one.
        </p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="invite-code" className={labelClass}>
          Code <span className="text-muted/60">(optional)</span>
        </label>
        <div className="flex gap-2">
          <input
            id="invite-code"
            name="code"
            autoComplete="off"
            placeholder="USD-AB12-CD34"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            className={`${inputClass} font-mono uppercase tracking-wide`}
          />
          <button
            type="button"
            onClick={() => setCode(randomInviteCode())}
            disabled={pending}
            className="shrink-0 rounded-xl border border-border-subtle bg-background px-3 text-xs font-medium text-muted transition hover:border-emerald/40 hover:text-emerald disabled:opacity-60"
          >
            Generate
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <label htmlFor="invite-duration" className={labelClass}>
            Valid for
          </label>
          <select
            id="invite-duration"
            name="durationHours"
            value={durationHours}
            onChange={(event) => setDurationHours(Number(event.target.value))}
            className={inputClass}
          >
            {DURATION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="invite-note" className={labelClass}>
            Note <span className="text-muted/60">(optional)</span>
          </label>
          <input
            id="invite-note"
            name="note"
            autoComplete="off"
            maxLength={80}
            placeholder="For Sarah’s friend"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {error ? (
        <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {error}
        </p>
      ) : null}

      {created ? (
        <div className="rounded-xl border border-emerald/30 bg-emerald/10 p-3">
          <p className="text-[10px] font-medium uppercase tracking-wide text-emerald/80">
            Invite created
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="font-mono text-lg font-semibold tracking-wide text-foreground">
              {created.code}
            </p>
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex items-center gap-1 rounded-full border border-emerald/30 px-2.5 py-1 text-[11px] font-medium text-emerald transition hover:bg-emerald/15"
            >
              {copied ? (
                <Check className="size-3" aria-hidden="true" />
              ) : (
                <Copy className="size-3" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            Expires{" "}
            {new Date(created.expiresAt).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
            {" · "}
            single use
          </p>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Ticket className="size-4" aria-hidden="true" />
        )}
        {pending ? "Creating invite…" : "Create invite code"}
      </button>
    </form>
  );
}
