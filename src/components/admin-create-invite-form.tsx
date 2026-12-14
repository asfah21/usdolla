"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2 } from "lucide-react";
import { DesignIcon } from "@/components/design-icon";

import {
  cardClass,
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/lib/ui";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const DURATION_OPTIONS = [
  { value: 1, label: "1 hour" },
  { value: 6, label: "6 hours" },
  { value: 12, label: "12 hours" },
  { value: 24, label: "24 hours" },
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
    <form onSubmit={handleSubmit} className={cardClass}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#e4faf5] text-[#0f9e84]">
          <DesignIcon name="invites" size={20} color="#0f9e84" />
        </span>
        <div>
          <h2 className="text-[14px] font-semibold text-[#343434]">New invite code</h2>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[#979797]">
            Single-use. Expires in 1–24 hours. Leave the code empty to generate one.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3.5">
        <div className="space-y-1.5">
          <label htmlFor="invite-code" className={labelClass}>
            Code <span className="normal-case text-[#cacaca]">(optional)</span>
          </label>
          <div className="flex gap-2">
            <input
              id="invite-code"
              name="code"
              autoComplete="off"
              placeholder="USD-AB12-CD34"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              className={`${inputClass} uppercase tracking-[0.1em]`}
            />
            <button
              type="button"
              onClick={() => setCode(randomInviteCode())}
              disabled={pending}
              className="h-11 shrink-0 rounded-[15px] border border-[#ececf4] bg-white px-3 text-[12px] font-semibold text-brand transition hover:border-brand/30 disabled:opacity-60"
            >
              Generate
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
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
              Note <span className="normal-case text-[#cacaca]">(optional)</span>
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
      </div>

      {error ? (
        <p role="alert" className={`${errorBannerClass} mt-3`}>
          {error}
        </p>
      ) : null}

      {created ? (
        <div className="mt-3 rounded-2xl border border-brand-soft bg-[#faf9ff] p-4">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-brand/70">
            Invite created
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="text-[18px] font-semibold tracking-[0.1em] text-brand">
              {created.code}
            </p>
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-brand ring-1 ring-border-subtle transition hover:bg-brand hover:text-white"
            >
              {copied ? (
                <Check className="size-3" aria-hidden="true" />
              ) : (
                <Copy className="size-3" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1.5 text-[10px] text-[#979797]">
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

      <button type="submit" disabled={pending} className={`${primaryButtonClass} mt-4`}>
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <DesignIcon name="invites" size={18} color="#ffffff" />
        )}
        {pending ? "Creating invite…" : "Create invite code"}
      </button>
    </form>
  );
}
