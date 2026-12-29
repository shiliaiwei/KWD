import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@keyline-icons/react/two-tone";

export const metadata: Metadata = {
  title: "គោលការណ៍ឯកជនភាព",
  description: "ព័ត៌មានអំពីការប្រើប្រាស់ទិន្នន័យនៅលើគេហទំព័រ KWD Road Safety។",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <main className="document-page">
      <header className="detail-header">
        <Link href="/" className="icon-button" aria-label="ត្រឡប់ទៅទំព័រដើម" title="ត្រឡប់ទៅទំព័រដើម"><ArrowLeft /></Link>
        <Link href="/" className="wordmark">KWD<span className="brand-dot">.</span></Link>
      </header>
      <article className="document-card">
        <p className="eyebrow">KWD / PRIVACY</p>
        <h1>គោលការណ៍ឯកជនភាព</h1>
        <p>គេហទំព័រនេះបង្ហាញព័ត៌មានសញ្ញាចរាចរណ៍ និងមិនតម្រូវឱ្យបង្កើតគណនីឡើយ។</p>
        <h2>ទិន្នន័យនៅលើឧបករណ៍របស់អ្នក</h2>
        <p>សញ្ញាដែលអ្នករក្សាទុកត្រូវបានកត់ត្រាក្នុង localStorage របស់កម្មវិធីរុករករបស់អ្នក។ អ្នកអាចដកសញ្ញាចេញពីបញ្ជីបានគ្រប់ពេល។ ទិន្នន័យនេះមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេរបស់យើងទេ។</p>
        <h2>សេវាកម្មខាងក្រៅ</h2>
        <p>គេហទំព័រនេះផ្ទុកតាម Cloudflare ដែលអាចដំណើរការព័ត៌មានសំណើបច្ចេកទេស ដើម្បីបញ្ជូនទំព័រ និងការពារសេវា។ រូបភាពសញ្ញាត្រូវបានបង្ហាញពី Cloudinary។ ពុម្ពអក្សរ Google Sans Khmer Loopless មានប្រភពពី Google Fonts ហើយត្រូវបានរក្សាទុកជាមួយគេហទំព័រនេះ ដើម្បីឱ្យទំព័រផ្ទុកបានលឿន។ តំណភ្ជាប់ទៅគេហទំព័រអ្នកបង្កើតនឹងបើកនៅពេលអ្នកជ្រើសរើសវា។</p>
        <h2>ការវាស់វែង</h2>
        <p>គេហទំព័រនេះមិនប្រើ cookie សម្រាប់តាមដាន ឬឧបករណ៍វិភាគភ្ញៀវទេ។</p>
        <p className="privacy-updated">កែប្រែចុងក្រោយ៖ ២៩ ធ្នូ ២០២៦</p>
      </article>
    </main>
  );
}
