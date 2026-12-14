import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

import { PageShowGuard } from "@/components/page-show-guard";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "USDolla — Digital US Dollar Wallet",
  description:
    "USDolla is a closed-test sandbox wallet for buying, sending, and tracking Digital US Dollas.",
};

export const viewport: Viewport = {
  themeColor: "#3629b7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <PageShowGuard />
        {children}
      </body>
    </html>
  );
}
