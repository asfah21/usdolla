import type { Metadata } from "next";
import Image from "next/image";

import { Brand } from "@/components/brand";
import { LoginForm } from "@/components/auth-forms";
import { isDemoLoginAllowed } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in · USDolla",
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
      <header className="px-6 pb-10 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
        <Brand tone="light" subtitle="Closed-test wallet" />
      </header>

      <div className="relative flex-1 rounded-t-[30px] bg-white px-6 pb-10 pt-6">
        <h2 className="text-[24px] font-semibold leading-[30px] tracking-tight text-brand">
          Welcome Back
        </h2>
        <p className="mt-1 text-[12px] font-medium text-[#343434]">
          Hello there, sign in to continue
        </p>

        <Image
          src="/illustrations/sign-in.svg"
          width={213}
          height={165}
          alt=""
          priority
          unoptimized
          className="mx-auto my-8 h-[165px] w-[213px]"
        />

        <LoginForm showDemo={isDemoLoginAllowed()} />
      </div>
    </main>
  );
}
