import type { ReactNode } from "react";

import { BackButton } from "@/components/back-button";

type ScreenHeaderProps = {
  title: string;
  backHref: string;
  right?: ReactNode;
};

/** Purple nav bar used by Activity, Settings, Notifications and admin screens. */
export function ScreenHeader({ title, backHref, right }: ScreenHeaderProps) {
  return (
    <header className="relative px-6 pb-14 pt-[max(2rem,env(safe-area-inset-top))] text-white">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <BackButton fallbackHref={backHref} />
          <h1 className="flex h-6 items-center truncate text-[16px] font-medium leading-none">
            {title}
          </h1>
        </div>
        {right}
      </div>
    </header>
  );
}
