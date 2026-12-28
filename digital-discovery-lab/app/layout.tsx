import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "The Digital Discovery Lab | Discover It. Test It. Know It.",
    template: "%s | The Digital Discovery Lab",
  },
  description: "Explore AI tools, useful websites, creative software, and digital resources with The Digital Discovery Lab.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
