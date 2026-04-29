import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import { Inter, JetBrains_Mono } from "next/font/google";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/theme-toggle";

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
    <html lang="en" suppressHydrationWarning className={cn("dark font-sans", inter.variable, jetbrainsMonoHeading.variable)}>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              const storageKey = "slipdf-theme";
              const storedTheme = window.localStorage.getItem(storageKey);
              const theme = storedTheme === "light" || storedTheme === "dark" ? storedTheme : "dark";
              document.documentElement.classList.toggle("dark", theme === "dark");
            })();`,
          }}
        />
        <ThemeToggle />
        {children}
      </body>
    </html>
  );
}
