"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { DesignIcon, type DesignIconName } from "@/components/design-icon";

type NavItem = {
  label: string;
  icon: DesignIconName;
  href: string;
};

const ITEMS: NavItem[] = [
  { label: "Home", icon: "home", href: "/" },
  { label: "Activity", icon: "activity", href: "/activity" },
  { label: "Card", icon: "card", href: "/card" },
  { label: "Settings", icon: "settings", href: "/settings" },
];

export function AppNav() {
  const pathname = usePathname();

  function isActive(item: NavItem) {
    if (item.href === "/") {
      return pathname === "/";
    }
    if (item.href === "/activity") {
      return pathname.startsWith("/activity");
    }
    if (item.href === "/card") {
      return pathname.startsWith("/card");
    }
    if (item.href === "/settings") {
      return pathname.startsWith("/settings") || pathname.startsWith("/admin");
    }
    return false;
  }

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md bg-white px-4 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-14px_36px_-26px_rgba(23,23,43,0.45)]"
    >
      <ul className="flex items-center justify-around">
        {ITEMS.map((item) => {
          const active = isActive(item);

          return (
            <li key={item.label} className="flex h-11 items-center justify-center">
              {active ? (
                <Link
                  href={item.href}
                  className="flex h-9 items-center gap-2 rounded-full bg-brand px-4 text-[12px] font-medium text-white shadow-[0_10px_22px_-14px_rgba(54,41,183,0.9)]"
                >
                  <DesignIcon name={item.icon} size={20} color="#ffffff" />
                  {item.label}
                </Link>
              ) : (
                <Link
                  href={item.href}
                  aria-label={item.label}
                  className="grid size-10 place-items-center text-[#898989] transition hover:text-brand"
                >
                  <DesignIcon name={item.icon} size={20} color="#898989" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
