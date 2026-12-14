import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth-forms";
import { Brand } from "@/components/brand";

export const metadata: Metadata = {
  title: "Register · USDolla",
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-10">
      <Brand subtitle="Closed-test sandbox wallet" />

      <section className="rounded-3xl border border-border-subtle bg-surface/80 p-5 shadow-[0_20px_60px_-30px_rgba(16,185,129,0.45)]">
        <h1 className="text-2xl font-semibold tracking-tight">Create your wallet</h1>
        <p className="mt-1 text-sm text-muted">
          USDolla is invite-only during the closed test. Codes are issued by an admin and expire
          within 24 hours.
        </p>
        <div className="mt-5">
          <RegisterForm />
        </div>
      </section>

      <p className="text-center text-[11px] text-muted">
        Sandbox only — balances are not real money.
      </p>
    </main>
  );
}
