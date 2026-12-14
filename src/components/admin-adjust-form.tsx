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

export type AdminUserOption = {
  id: string;
  name: string;
  email: string;
  balanceLabel: string;
};

type AdminAdjustFormProps = {
  users: AdminUserOption[];
};

export function AdminAdjustForm({ users }: AdminAdjustFormProps) {
  const router = useRouter();
  const [userId, setUserId] = useState(users[0]?.id ?? "");
  const [direction, setDirection] = useState<"credit" | "debit">("credit");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/admin/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, direction, amount, note }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string; balance?: string }
        | null;

      if (!response.ok) {
        setPending(false);
        setError(data?.error ?? "Adjustment failed.");
        return;
      }

      const target = users.find((user) => user.id === userId);
      setPending(false);
      setSuccess(
        `${direction === "credit" ? "Credited" : "Debited"} ${target?.email ?? "user"} · new balance ${
          data?.balance ? `$${data.balance}` : "updated"
        }`,
      );
      setAmount("");
      setNote("");
      router.refresh();
    } catch {
      setPending(false);
      setError("Network error. Please try again.");
    }
  }

  const selected = users.find((user) => user.id === userId);

  return (
    <form onSubmit={handleSubmit} className={cardClass}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#fff4e0] text-[#d98a00]">
          <DesignIcon name="receipt" size={20} color="#d98a00" />
        </span>
        <div>
          <h2 className="text-[14px] font-semibold text-[#343434]">Manual adjustment</h2>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[#979797]">
            Credit or debit a tester&apos;s balance. Every change is recorded as an
            ADMIN_ADJUST transaction.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3.5">
        <div className="space-y-1.5">
          <label htmlFor="adjust-user" className={labelClass}>
            User
          </label>
          <select
            id="adjust-user"
            name="userId"
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            className={inputClass}
            required
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} · {user.email}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(["credit", "debit"] as const).map((option) => {
            const active = direction === option;

            return (
              <button
                key={option}
                type="button"
                onClick={() => setDirection(option)}
                aria-pressed={active}
                className={`h-11 rounded-[15px] border text-[12px] font-semibold capitalize transition ${
                  active
                    ? option === "credit"
                      ? "border-brand/30 bg-brand-soft text-brand"
                      : "border-pink/30 bg-[#ffe8ee] text-pink"
                    : "border-[#ececf4] bg-white text-[#979797] hover:text-[#343434]"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="adjust-amount" className={labelClass}>
            Amount in USD
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-[#979797]">
              $
            </span>
            <input
              id="adjust-amount"
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="50.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className={`${inputClass} pl-8 font-semibold tabular-nums`}
              required
            />
          </div>
          {selected ? (
            <p className="text-[12px] text-[#979797]">
              Current balance: {selected.balanceLabel}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="adjust-note" className={labelClass}>
            Reason
          </label>
          <input
            id="adjust-note"
            name="note"
            type="text"
            maxLength={140}
            placeholder="Bug bounty credit"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className={inputClass}
            required
          />
        </div>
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
          <DesignIcon name="receipt" size={18} color="#ffffff" />
        )}
        {pending ? "Applying…" : "Apply adjustment"}
      </button>
    </form>
  );
}
