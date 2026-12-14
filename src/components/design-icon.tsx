import type { CSSProperties } from "react";

export type DesignIconName =
  | "wallet"
  | "transfer"
  | "receive"
  | "mobile-banking"
  | "pig"
  | "card"
  | "activity"
  | "invites"
  | "receipt"
  | "home"
  | "bell"
  | "back"
  | "eye"
  | "settings";

const ICON_URLS: Record<DesignIconName, string> = {
  wallet: "/icons/wallet.svg",
  transfer: "/icons/transfer.svg",
  receive: "/icons/receive.svg",
  "mobile-banking": "/icons/mobile-banking.svg",
  pig: "/icons/pig.svg",
  card: "/icons/card.svg",
  activity: "/icons/activity.svg",
  invites: "/icons/invites.svg",
  receipt: "/icons/receipt.svg",
  home: "/icons/home.svg",
  bell: "/icons/bell.svg",
  back: "/icons/back.svg",
  eye: "/icons/eye.svg",
  settings: "/icons/settings.svg",
};

type DesignIconProps = {
  name: DesignIconName;
  size?: number;
  color?: string;
  className?: string;
  label?: string;
};

/**
 * Renders the original FigCraft SVGs as a CSS mask so every icon keeps its
 * exact silhouette while being tintable with the design-system colours.
 */
export function DesignIcon({
  name,
  size = 24,
  color = "currentColor",
  className = "",
  label,
}: DesignIconProps) {
  const style: CSSProperties = {
    width: size,
    height: size,
    backgroundColor: color,
    maskImage: `url(${ICON_URLS[name]})`,
    WebkitMaskImage: `url(${ICON_URLS[name]})`,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
  };

  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block shrink-0 ${className}`}
      style={style}
    />
  );
}
