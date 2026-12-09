import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Strkify — Feel the Frequency",
  description: "Next-gen music streaming platform powered by Strkium.",
  icons: {
    icon: "/images/strkify-icon.png",
  },
  openGraph: {
    title: "Strkify — Feel the Frequency",
    description: "Next-gen music streaming platform powered by Strkium.",
    images: ["/images/strkify-og-banner.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable}`}
    >
      <body className="font-sans antialiased bg-strkify-bg text-strkify-text">
        {children}
      </body>
    </html>
  );
}
