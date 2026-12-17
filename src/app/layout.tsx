import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { brand } from "@/data/brand";
import { jsonPath } from "@/data/profile";
import { ProfileTool } from "@/components/ProfileTool";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  authors: [{ name: brand.name, url: brand.url }],
  creator: brand.name,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <link rel="describedby" href="/llms.txt" type="text/plain" />
      </head>
      <body className="font-body antialiased">
        {children}
        <ProfileTool jsonPath={jsonPath} />
      </body>
    </html>
  );
}
