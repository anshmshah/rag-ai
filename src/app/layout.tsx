import type { Metadata } from "next";
import { Geist, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Docentra — Private Knowledge. Intelligent Answers.",
  description: "Enterprise Retrieval-Augmented Generation platform powering private knowledge search, vector intelligence, and verified document-grounded answers.",
  icons: {
    icon: "/brand/docentra-mark.svg",
    shortcut: "/brand/docentra-mark.svg",
    apple: "/brand/docentra-mark.svg",
  },
  openGraph: {
    title: "Docentra — Private Knowledge. Intelligent Answers.",
    description: "Enterprise Retrieval-Augmented Generation platform powering private knowledge search, vector intelligence, and verified document-grounded answers.",
    siteName: "Docentra",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster 
          position="bottom-right" 
          toastOptions={{
            className: 'font-mono text-sm border border-border bg-background text-foreground shadow-lg rounded-lg',
            style: { background: 'var(--background)', color: 'var(--foreground)' }
          }} 
        />
      </body>
    </html>
  );
}
