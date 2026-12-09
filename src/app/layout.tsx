import type { Metadata } from "next";
import { Fraunces, Nunito } from "next/font/google";
import { Suspense } from "react";
import PhoneFrame from "@/components/PhoneFrame";
import ThemeStyle from "@/components/ThemeStyle";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Weekly Wander",
  description: "One new adventure every week.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} ${fraunces.variable} antialiased`}>
      <body className="min-h-screen">
        <Suspense fallback={null}>
          <ThemeStyle />
        </Suspense>
        <PhoneFrame>{children}</PhoneFrame>
      </body>
    </html>
  );
}
