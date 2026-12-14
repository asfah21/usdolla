"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  Loader2,
  Send,
  X,
} from "lucide-react";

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

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby={titleId}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl border border-border-subtle bg-surface p-0 text-foreground shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-5 py-4">
        <div>
          <h2 id={titleId} className="text-base font-semibold">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-muted">{description}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border-subtle text-muted transition hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="px-5 py-4">{children}</div>
    </dialog>
  );
}

const inputClass =
  "w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-emerald/60 focus:ring-2 focus:ring-emerald/20";

const labelClass = "block text-xs font-medium text-muted";

const primaryButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald/90 disabled:cursor-not-allowed disabled:opacity-60";

const chipClass =
  "rounded-full border border-border-subtle bg-background px-3 py-1 text-xs font-medium text-muted transition hover:border-emerald/40 hover:text-emerald";

type AsyncState = {
  pending: boolean;
  error: string | null;
};

function useWalletAction() {
  const router = useRouter();
  const [state, setState] = useState<AsyncState>({ pending: false, error: null });

  async function run(endpoint: string, payload: Record<string, unknown>, onSuccess: () => void) {
    setState({ pending: true, error: null });

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        setState({ pending: false, error: data?.error ?? "Something went wrong." });
        return;
      }

      setState({ pending: false, error: null });
      onSuccess();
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
    <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
      {message}
    </p>
  );
}

export function WalletActions() {
  const [openSheet, setOpenSheet] = useState<"buy" | "send" | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setOpenSheet("buy")}
          className="flex items-center justify-center gap-2 rounded-2xl bg-emerald px-4 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald/90"
        >
          <ArrowDownToLine className="size-4" aria-hidden="true" />
          Buy DUSD
        </button>
        <button
          type="button"
          onClick={() => setOpenSheet("send")}
          className="flex items-center justify-center gap-2 rounded-2xl border border-border-subtle bg-surface px-4 py-3 text-sm font-semibold text-foreground transition hover:border-emerald/40"
        >
          <Send className="size-4" aria-hidden="true" />
          Send P2P
        </button>
      </div>

      <TopupSheet
        open={openSheet === "buy"}
        onClose={() => setOpenSheet(null)}
      />
      <TransferSheet
        open={openSheet === "send"}
        onClose={() => setOpenSheet(null)}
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
  const { pending, error, run } = useWalletAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run("/api/topup", { amount }, onDone);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="topup-amount" className={labelClass}>
          Amount in USD
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">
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
            className={`${inputClass} pl-7 font-mono`}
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
          <ArrowDownToLine className="size-4" aria-hidden="true" />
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
  const { pending, error, run } = useWalletAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run("/api/transfer", { email, amount, note }, onDone);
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
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">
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
              className={`${inputClass} pl-7 font-mono`}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="transfer-note" className={labelClass}>
            Note <span className="text-muted/60">(optional)</span>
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
            <Send className="size-4" aria-hidden="true" />
          )}
          {pending ? "Sending…" : "Send Digital US Dollas"}
        </button>
      </form>
  );
}
