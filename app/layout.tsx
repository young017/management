import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "오늘, 작게 시작해요",
  description: "무기력한 날에도 작은 습관 하나로 다시 시작하는 서비스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className={`${geist.className} bg-stone-50 antialiased min-h-full`}>
        <div className="max-w-lg mx-auto min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
