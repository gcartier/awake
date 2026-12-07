import type { Metadata } from "next";
import { Source_Sans_3, Lora } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Awake - Sanctuary for Somatic Inquiry",
  description: "An intimate copilot for direct pointing, somatic presence, and shadow integration.",
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light">
      <body className={`${sourceSans.variable} ${lora.variable} antialiased selection:bg-[#d89b53]/20`}>
        {children}
        <Script id="suppress-default-context-menu" strategy="afterInteractive">
          {`
            window.addEventListener('contextmenu', function(e) {
              const selection = window.getSelection();
              const hasSelection = selection && !selection.isCollapsed && selection.toString().trim().length > 0;
              const target = e.target;
              const isEditable = target && (
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable
              );
              if (!hasSelection && !isEditable) {
                e.preventDefault();
              }
            });
          `}
        </Script>
      </body>
    </html>
  );
}
