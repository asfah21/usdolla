"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LogOut,
  ReceiptText,
  Send,
  ShieldCheck,
  Ticket,
  type LucideIcon,
} from "lucide-react";

type NavItem = {
  label: string;
  icon: LucideIcon;
  href: string;
  form?: boolean;
};

const USER_ITEMS: NavItem[] = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Activity", icon: ReceiptText, href: "/#history" },
  { label: "Send", icon: Send, href: "/?action=send" },
  { label: "Sign out", icon: LogOut, href: "/api/auth/logout", form: true },
];

const ADMIN_ITEMS: NavItem[] = [
  { label: "Home", icon: Home, href: "/" },
  { label: "Activity", icon: ReceiptText, href: "/#history" },
  { label: "Admin", icon: ShieldCheck, href: "/admin" },
  { label: "Invites", icon: Ticket, href: "/admin/invites" },
];

export function AppNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const items = isAdmin ? ADMIN_ITEMS : USER_ITEMS;

  function isActive(item: NavItem) {
    if (pathname === "/admin/invites") {
      return item.href === "/admin/invites";
    }
    if (pathname === "/admin") {
      return item.href === "/admin";
    }
    if (pathname === "/") {
      return item.href === "/";
    }
    return false;
  }

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-border-subtle bg-white/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-18px_40px_-30px_rgba(23,23,43,0.55)] backdrop-blur"
    >
      <ul className="flex items-center gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          const itemClass = `flex w-full flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[10px] font-medium transition ${
            active
              ? "bg-brand text-white shadow-[0_12px_24px_-14px_rgba(54,41,183,0.9)]"
              : "text-muted hover:text-brand"
          }`;

          return (
            <li key={item.label} className="min-w-0 flex-1">
              {item.form ? (
                <form action={item.href} method="post">
                  <button type="submit" className={itemClass}>
                    <Icon className="size-[18px]" aria-hidden="true" />
                    {item.label}
                  </button>
                </form>
              ) : (
                <Link href={item.href} className={itemClass}>
                  <Icon className="size-[18px]" aria-hidden="true" />
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
