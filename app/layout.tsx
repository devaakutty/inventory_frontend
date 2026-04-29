import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      {/* <body className={`$ bg-[#0a0a0c] text-white antialiased`}> */}
      <body className="bg-[#0a0a0c] text-white antialiased">
        {children}
      </body>
    </html>
  );
}