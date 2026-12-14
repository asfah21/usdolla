"use client";

import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";

import { DesignIcon } from "@/components/design-icon";

type BackButtonProps = {
  fallbackHref: string;
  color?: string;
  className?: string;
  label?: string;
};

/**
 * Goes to the real previous page. When the page was opened directly (no
 * in-app history), it falls back to a sensible parent route.
 */
export function BackButton({
  fallbackHref,
  color = "#ffffff",
  className = "grid size-6 shrink-0 place-items-center",
  label = "Back",
}: BackButtonProps) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    const navigation = (
      window as Window & {
        navigation?: { currentEntry?: { index?: number } };
      }
    ).navigation;
    const index = navigation?.currentEntry?.index;
    const hasInAppHistory =
      typeof index === "number" ? index > 0 : window.history.length > 1;

    if (hasInAppHistory) {
      router.back();
      return;
    }

    router.push(fallbackHref);
  }

  return (
    <button type="button" onClick={handleClick} aria-label={label} className={className}>
      <DesignIcon name="back" size={24} color={color} />
    </button>
  );
}
