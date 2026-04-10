import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import { Inter, JetBrains_Mono } from "next/font/google";
import { cn } from "@/lib/utils";

const jetbrainsMonoHeading = JetBrains_Mono({subsets:['latin'],variable:'--font-heading'});

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "Slipdf",
  description: "Fast, no-friction browser-based PDF editor.",
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable, jetbrainsMonoHeading.variable)}>
      <body>{children}</body>
    </html>
  );
}
