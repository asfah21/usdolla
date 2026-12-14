import type { Metadata } from "next";
import Image from "next/image";

import { BackButton } from "@/components/back-button";
import { Brand } from "@/components/brand";
import { RegisterForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Sign up · USDolla",
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col bg-brand">
      <header className="px-6 pb-10 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
        <div className="flex items-center justify-between">
          <BackButton fallbackHref="/login" label="Back to sign in" />
          <Brand tone="light" subtitle="Closed-test wallet" />
        </div>
      </header>

      <div className="relative flex-1 rounded-t-[30px] bg-white px-6 pb-10 pt-6">
        <h2 className="text-[24px] font-semibold leading-[30px] tracking-tight text-brand">
          Create your account
        </h2>
        <p className="mt-1 text-[12px] font-medium text-[#343434]">
          Use an invite code from an admin to get started
        </p>

        <Image
          src="/illustrations/sign-up.svg"
          width={213}
          height={165}
          alt=""
          priority
          unoptimized
          className="mx-auto my-6 h-[165px] w-[213px]"
        />

        <RegisterForm />
      </div>
    </main>
  );
}
