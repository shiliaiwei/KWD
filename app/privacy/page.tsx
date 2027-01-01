import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@keyline-icons/react/two-tone";

export const metadata: Metadata = {
  title: "គោលការណ៍ឯកជនភាព",
  description: "ព័ត៌មានអំពីការប្រើប្រាស់ទិន្នន័យនៅលើគេហទំព័រ WEI Road Safety។",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <main className="document-page">
      <header className="detail-header">
        <Link
          href="/"
          className="icon-button"
          aria-label="ត្រឡប់ទៅទំព័រដើម"
          title="ត្រឡប់ទៅទំព័រដើម"
        >
          <ArrowLeft />
        </Link>
        <Link href="/" className="wordmark" aria-label="WEI ទំព័រដើម">
          WEI<span className="brand-dot">.</span>
        </Link>
      </header>
      <article className="document-card">
        <p className="eyebrow">WEI / PRIVACY</p>
        <h1>គោលការណ៍ឯកជនភាព</h1>
        <p>គេហទំព័រនេះបង្ហាញព័ត៌មានសញ្ញាចរាចរណ៍ និងមិនតម្រូវឱ្យបង្កើតគណនីឡើយ។</p>
        <h2>ទិន្នន័យនៅលើឧបករណ៍</h2>
        <p>
          សញ្ញាដែលអ្នករក្សាទុកត្រូវបានកត់ត្រាក្នុង localStorage របស់កម្មវិធីរុករក
          និងមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេទេ។
        </p>
        <h2>ការវាស់វែង</h2>
        <p>គេហទំព័រនេះមិនប្រើ cookie សម្រាប់តាមដាន ឬឧបករណ៍វិភាគភ្ញៀវទេ។</p>
        <p className="privacy-updated">2026-12-29</p>
      </article>
    </main>
  );
}
