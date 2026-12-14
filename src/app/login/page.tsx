import type { Metadata } from "next";

import { LoginForm } from "@/components/auth-forms";
import { Brand } from "@/components/brand";

export const metadata: Metadata = {
  title: "Sign in · USDolla",
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-10">
      <Brand subtitle="Closed-test sandbox wallet" />

      <section className="rounded-3xl border border-border-subtle bg-surface/80 p-5 shadow-[0_20px_60px_-30px_rgba(16,185,129,0.45)]">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">
          Sign in to your Digital US Dolla wallet.
        </p>
        <div className="mt-5">
          <LoginForm />
        </div>
      </section>

      <div className="rounded-2xl border border-border-subtle bg-surface/50 p-3 text-xs text-muted">
        <p className="font-medium text-foreground">Demo accounts</p>
        <p className="mt-1 font-mono text-[11px]">
          alex@usdolla.test · sarah@usdolla.test · admin@usdolla.test
        </p>
        <p className="mt-0.5 font-mono text-[11px]">password123</p>
      </div>
    </main>
  );
}
