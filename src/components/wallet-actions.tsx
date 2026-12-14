"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, X } from "lucide-react";

import { DesignIcon, type DesignIconName } from "@/components/design-icon";
import { formatCents, parseAmountToCents } from "@/lib/money";
import {
  chipClass,
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/lib/ui";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: ReactNode;
};

function Sheet({ open, onClose, title, description, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby={titleId}
      className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[30px] border-0 bg-white p-0 text-[#343434] shadow-[0_-30px_80px_-30px_rgba(21,17,92,0.5)]"
    >
      <div className="px-6 pb-1 pt-3">
        <div aria-hidden="true" className="mx-auto h-1.5 w-12 rounded-full bg-[#e7e6f1]" />
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-[20px] font-semibold tracking-tight text-brand">
              {title}
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-[#979797]">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f4f3fa] text-[#898989] transition hover:text-brand"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="px-6 pb-7 pt-4">{children}</div>
    </dialog>
  );
}

type ActionResponse = { balance?: string } | null;

type AsyncState = {
  pending: boolean;
  error: string | null;
};

function useWalletAction() {
  const router = useRouter();
  const [state, setState] = useState<AsyncState>({ pending: false, error: null });

  async function run(
    endpoint: string,
    payload: Record<string, unknown>,
    onSuccess: (data: ActionResponse) => void,
  ) {
    setState({ pending: true, error: null });

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string; balance?: string }
        | null;

      if (!response.ok) {
        setState({ pending: false, error: data?.error ?? "Something went wrong." });
        return;
      }

      setState({ pending: false, error: null });
      onSuccess(data);
      router.refresh();
    } catch {
      setState({ pending: false, error: "Network error. Please try again." });
    }
  }

  return { ...state, run };
}

function ErrorText({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <p role="alert" className={errorBannerClass}>
      {message}
    </p>
  );
}

function SuccessView({
  title,
  message,
  onDone,
}: {
  title: string;
  message: string;
  onDone: () => void;
}) {
  return (
    <div className="flex flex-col items-center pb-2 text-center">
      <Image
        src="/illustrations/transfer-success.svg"
        width={342}
        height={188}
        alt=""
        unoptimized
        className="h-[150px] w-auto"
      />
      <h3 className="mt-2 text-[20px] font-semibold tracking-tight text-brand">{title}</h3>
      <p className="mt-1.5 max-w-[17rem] text-[12px] leading-relaxed text-[#979797]">
        {message}
      </p>
      <button type="button" onClick={onDone} className={`${primaryButtonClass} mt-6`}>
        Done
      </button>
    </div>
  );
}

type Tile = {
  label: string;
  icon: DesignIconName;
  color: string;
  sheet?: "buy" | "send" | "receive";
  href?: string;
};

const TILE_CLASS =
  "flex h-[104px] flex-col items-center justify-center gap-3 rounded-[16px] bg-white px-2 text-center shadow-[0_14px_32px_-26px_rgba(23,23,43,0.55)] ring-1 ring-[#f6f5fb] transition hover:-translate-y-0.5 active:scale-[0.98]";

export function WalletActions({
  isAdmin = false,
  initialAction,
  userEmail,
}: {
  isAdmin?: boolean;
  initialAction?: "buy" | "send";
  userEmail: string;
}) {
  const router = useRouter();
  const [openSheet, setOpenSheet] = useState<"buy" | "send" | "receive" | null>(
    initialAction ?? null,
  );

  function closeSheet() {
    setOpenSheet(null);
    if (initialAction) {
      router.replace("/");
    }
  }

  const tiles: Tile[] = [
    { label: "Buy DUSD", icon: "wallet", color: "#3629b7", sheet: "buy" },
    { label: "Send", icon: "transfer", color: "#ff4267", sheet: "send" },
    { label: "Receive", icon: "receive", color: "#0890fe", sheet: "receive" },
    { label: "Activity", icon: "activity", color: "#3629b7", href: "/activity" },
    { label: "Card", icon: "card", color: "#fb6b18", href: "/card" },
    { label: "Settings", icon: "settings", color: "#898989", href: "/settings" },
    ...(isAdmin
      ? [
          {
            label: "Admin",
            icon: "mobile-banking" as const,
            color: "#ffaf2a",
            href: "/admin",
          },
          {
            label: "Invites",
            icon: "invites" as const,
            color: "#ff4267",
            href: "/admin/invites",
          },
        ]
      : []),
  ];

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        {tiles.map((tile) => {
          const content = (
            <>
              <DesignIcon name={tile.icon} size={28} color={tile.color} />
              <span className="text-[12px] font-medium leading-4 text-[#343434]">
                {tile.label}
              </span>
            </>
          );

          if (tile.sheet) {
            return (
              <button
                key={tile.label}
                type="button"
                onClick={() => setOpenSheet(tile.sheet ?? null)}
                className={TILE_CLASS}
              >
                {content}
              </button>
            );
          }

          return (
            <Link key={tile.label} href={tile.href ?? "/"} className={TILE_CLASS}>
              {content}
            </Link>
          );
        })}
      </div>

      <TopupSheet open={openSheet === "buy"} onClose={closeSheet} />
      <TransferSheet open={openSheet === "send"} onClose={closeSheet} />
      <ReceiveSheet
        open={openSheet === "receive"}
        onClose={closeSheet}
        email={userEmail}
      />
    </>
  );
}

function TopupSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Buy Digital US Dollas"
      description="Sandbox purchase · $1 = 1 DUSD · min $1, max $10,000"
    >
      {open ? <TopupForm onDone={onClose} /> : null}
    </Sheet>
  );
}

function TopupForm({ onDone }: { onDone: () => void }) {
  const [amount, setAmount] = useState("");
  const [success, setSuccess] = useState<string | null>(null);
  const { pending, error, run } = useWalletAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cents = parseAmountToCents(amount);
    const label = cents ? formatCents(cents) : `$${amount}`;

    await run("/api/topup", { amount }, () => {
      setSuccess(`You added ${label} to your Digital US Dolla balance.`);
    });
  }

  if (success) {
    return <SuccessView title="Top-up successful!" message={success} onDone={onDone} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="topup-amount" className={labelClass}>
          Amount in USD
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] font-semibold text-[#979797]">
            $
          </span>
          <input
            id="topup-amount"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="100.00"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={`${inputClass} pl-8 text-[16px] font-semibold tabular-nums`}
            required
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[25, 100, 500].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setAmount(preset.toFixed(2))}
            className={chipClass}
          >
            ${preset}
          </button>
        ))}
      </div>

      <ErrorText message={error} />

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <DesignIcon name="wallet" size={20} color="#ffffff" />
        )}
        {pending ? "Adding funds…" : "Buy Digital US Dollas"}
      </button>
    </form>
  );
}

function TransferSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Send Digital US Dollas"
      description="Peer-to-peer · sent instantly from your balance"
    >
      {open ? <TransferForm onDone={onClose} /> : null}
    </Sheet>
  );
}

function TransferForm({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [success, setSuccess] = useState<string | null>(null);
  const { pending, error, run } = useWalletAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cents = parseAmountToCents(amount);
    const label = cents ? formatCents(cents) : `$${amount}`;
    const recipient = email.trim();

    await run("/api/transfer", { email, amount, note }, () => {
      setSuccess(`You have successfully transferred ${label} to ${recipient}.`);
    });
  }

  if (success) {
    return (
      <SuccessView title="Transfer successful!" message={success} onDone={onDone} />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="transfer-email" className={labelClass}>
          Recipient email
        </label>
        <input
          id="transfer-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="sarah@usdolla.test"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="transfer-amount" className={labelClass}>
          Amount in DUSD
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] font-semibold text-[#979797]">
            $
          </span>
          <input
            id="transfer-amount"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="25.00"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={`${inputClass} pl-8 text-[16px] font-semibold tabular-nums`}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="transfer-note" className={labelClass}>
          Note <span className="text-[#cacaca]">(optional)</span>
        </label>
        <input
          id="transfer-note"
          name="note"
          type="text"
          maxLength={140}
          placeholder="Dinner split"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className={inputClass}
        />
      </div>

      <ErrorText message={error} />

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <DesignIcon name="transfer" size={20} color="#ffffff" />
        )}
        {pending ? "Sending…" : "Send Digital US Dollas"}
      </button>
    </form>
  );
}

function ReceiveSheet({
  open,
  onClose,
  email,
}: {
  open: boolean;
  onClose: () => void;
  email: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Receive DUSD"
      description="Share your email so another tester can send you Digital US Dollas."
    >
      <div className="flex flex-col items-center text-center">
        <span className="grid size-20 place-items-center rounded-full bg-[#e6f3ff]">
          <DesignIcon name="receive" size={40} color="#0890fe" />
        </span>
        <p className="mt-4 text-[12px] text-[#979797]">Your USDolla email</p>
        <p className="mt-1 break-all rounded-[15px] bg-[#faf9ff] px-4 py-3 text-[14px] font-medium text-brand">
          {email}
        </p>
        <button
          type="button"
          onClick={copyEmail}
          className={`${primaryButtonClass} mt-4`}
        >
          {copied ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
          {copied ? "Email copied" : "Copy email"}
        </button>
        <p className="mt-3 text-[10px] leading-relaxed text-[#cacaca]">
          Sandbox only · transfers are instant and have no fees.
        </p>
      </div>
    </Sheet>
  );
}
