import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: "BRIAN EDU RESOURCES | Kenyan CBC Educational Documents",
    template: "%s | BRIAN EDU RESOURCES",
  },
  description:
    "Schemes of work, lesson plans, notes, exams and more for PP1 to Grade 10 and DTE. Pay with M-Pesa and download instantly.",
  keywords: [
    "CBC",
    "Kenya",
    "schemes of work",
    "lesson plans",
    "records of work",
    "exams",
    "Grade 1",
    "Grade 8",
    "DTE",
    "teachers notes",
  ],
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: "BRIAN EDU RESOURCES",
  },
  icons: {
    icon: "/brand/brian-tech-education-app-icon.png",
    apple: "/brand/brian-tech-education-app-icon.png",
  },
  manifest: "/manifest.webmanifest",
  applicationName: "BRIAN EDU RESOURCES",
  appleWebApp: { capable: true, title: "Brian Edu Resources", statusBarStyle: "default" },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans min-h-screen flex flex-col`}>
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
