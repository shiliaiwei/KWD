import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link href="/" className="footer-brand" aria-label="KWD ទំព័រដើម">KWD<span className="brand-dot">.</span></Link>
      <div className="footer-links">
        <Link href="/privacy/">គោលការណ៍ឯកជនភាព</Link>
        <a href="https://kesararamwithdigital.vercel.app/" target="_blank" rel="noopener noreferrer">
          បង្កើតដោយ Kesara Ram With Digital ↗
        </a>
        <span className="footer-credit">WEI</span>
      </div>
    </footer>
  );
}
