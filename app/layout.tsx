import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import "./fonts.css";
import "./globals.css";

const siteUrl = "https://weikwd.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "សុវត្ថិភាពចរាចរណ៍ | KWD", template: "%s | KWD" },
  description: "ស្វែងយល់អំពីសញ្ញាចរាចរណ៍ ២៤៧ សញ្ញា ក្នុង ១៥ ប្រភេទ ជាភាសាខ្មែរ។",
  applicationName: "KWD Road Safety",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "km_KH",
    siteName: "KWD Road Safety",
    title: "សុវត្ថិភាពចរាចរណ៍ | KWD",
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
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
              document.addEventListener('click', function() {
                sessionStorage.setItem('user-interaction', 'true');
              }, { once: true });
              document.addEventListener('keydown', function() {
                sessionStorage.setItem('user-interaction', 'true');
              }, { once: true });
            }
          })();
        ` }} />
        <div className="site-shell">{children}<SiteFooter /></div>
      </body>
    </html>
  );
}
