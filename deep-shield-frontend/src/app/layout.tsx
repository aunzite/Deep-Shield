import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DeepShield - AI-Powered Digital Safety Toolkit",
  description:
    "DeepShield helps you detect AI-generated images and analyze news headlines for manipulation signals.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}

