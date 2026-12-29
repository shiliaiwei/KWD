import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import "./fonts.css";
import "./globals.css";

const siteUrl = "https://weikwd.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "សុវត្ថិភាពចរាចរណ៍ | WEI", template: "%s | WEI" },
  description: "សញ្ញាចរាចរណ៍ ២៤៧ សញ្ញា ក្នុង ១៥ ប្រភេទ ជាភាសាខ្មែរ។",
  applicationName: "WEI Road Safety",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "km_KH",
    siteName: "WEI Road Safety",
    title: "សុវត្ថិភាពចរាចរណ៍ | WEI",
    description: "សញ្ញាចរាចរណ៍ ២៤៧ ក្នុង ១៥ ក្រុម",
    url: siteUrl,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f1e9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="km">
      <body>
        <div className="site-shell">
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
