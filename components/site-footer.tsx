import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link href="/" className="footer-brand" aria-label="WEI ទំព័រដើម">
        WEI<span className="brand-dot">.</span>
      </Link>
      <div className="footer-links">
        <Link href="/privacy/">គោលការណ៍ឯកជនភាព</Link>
        <a
          href="https://www.kesararamwithdigital.tech/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Kesara Ram With Digital
        </a>
        <span className="footer-credit">WEI</span>
      </div>
    </footer>
  );
}
