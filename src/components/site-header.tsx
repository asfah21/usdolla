import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";

import { Brand } from "@/components/brand";

type HeaderUser = {
  name: string;
  email: string;
  isAdmin: boolean;
};

export function SiteHeader({ user }: { user: HeaderUser }) {
  return (
    <header className="flex items-center justify-between gap-3 py-2">
      <Brand subtitle="Closed-test sandbox" />

      <div className="flex items-center gap-2">
        {user.isAdmin ? (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-3 py-1.5 text-xs font-medium text-emerald transition hover:bg-emerald/20"
          >
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Admin
          </Link>
        ) : null}

        <form action="/api/auth/logout" method="post">
          <button
            type="submit"
            aria-label={`Sign out ${user.email}`}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border-subtle bg-surface text-muted transition hover:text-foreground"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </header>
  );
}
