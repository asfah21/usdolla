import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Brand } from "@/components/brand";
import { RegisterForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Register · USDolla",
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col bg-white">
      <header className="relative overflow-hidden bg-brand px-6 pb-12 pt-6 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-16 size-48 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 top-16 size-32 rounded-full bg-[#8f86ff]/25"
        />

        <div className="relative flex items-center justify-between">
          <Link
            href="/login"
            aria-label="Back to sign in"
            className="grid size-9 place-items-center rounded-full bg-white/12 text-white transition hover:bg-white/20"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
          <Brand tone="light" subtitle="Closed-test wallet" />
        </div>

        <h1 className="relative mt-6 text-lg font-semibold tracking-tight">Create account</h1>
      </header>

      <div className="-mt-6 flex-1 rounded-t-[30px] bg-white px-6 pb-10 pt-8">
        <h2 className="text-2xl font-semibold tracking-tight text-brand">Join USDolla</h2>
        <p className="mt-1 text-xs font-medium text-[#343434]/75">
          Use an invite code from an admin to get started
        </p>

        <Image
          src="/illustrations/sign-up.svg"
          width={213}
          height={165}
          alt=""
          priority
          unoptimized
          className="mx-auto my-6 h-[132px] w-auto"
        />

        <RegisterForm />
      </div>
    </main>
  );
}
