import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Car, Copy, Grid2x2 } from "@keyline-icons/react/two-tone";
import { CopyButton } from "@/components/copy-button";
import { DownloadImageButton } from "@/components/download-image-button";
import { categoryLabels, getSign, signs } from "@/lib/signs";
import { signHref } from "@/lib/urls";
import { khmerNumber } from "@/lib/format";

type Props = { params: Promise<{ code: string }> };

export function generateStaticParams() {
  return signs.map((sign) => ({ code: sign.sign_metadata.topic_code.toLowerCase() }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const sign = getSign(code);
  if (!sign) return { title: "រកមិនឃើញសញ្ញា" };
  const data = sign.sign_metadata;
  return {
    title: `${data.name_km} (${data.topic_code})`,
    description: data.description_km,
    alternates: { canonical: signHref(data.topic_code) },
    openGraph: { title: data.name_km, description: data.description_km, images: [{ url: data.media.primary_image_url, alt: data.name_km }] },
  };
}

export default async function SignPage({ params }: Props) {
  const { code } = await params;
  const sign = getSign(code);
  if (!sign) return <main className="document-page"><h1>រកមិនឃើញសញ្ញា</h1><Link href="/">ទៅទំព័រដើម</Link></main>;
  const data = sign.sign_metadata;
  const position = signs.indexOf(sign);
  const previous = signs[position - 1];
  const next = signs[position + 1];
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: data.name_km,
    alternateName: data.name_en,
    description: data.description_km,
    identifier: data.topic_code,
    image: data.media.primary_image_url,
    url: `https://weikwd.pages.dev${signHref(data.topic_code)}`,
    inDefinedTermSet: "https://weikwd.pages.dev/",
  };

  return (
    <main className="detail-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <header className="detail-header">
        <Link href="/" className="icon-button" aria-label="ត្រឡប់ទៅទំព័រដើម" title="ត្រឡប់ទៅទំព័រដើម"><ArrowLeft /></Link>
        <Link href="/" className="wordmark">KWD<span className="brand-dot">.</span></Link>
        <CopyButton text={JSON.stringify(sign, null, 2)} label="ចម្លង JSON" />
      </header>
      <nav className="breadcrumb" aria-label="ទីតាំងទំព័រ"><Link href="/">ទំព័រដើម</Link><span>/</span><span>{categoryLabels[data.sub_group]}</span><span>/</span><span>{data.topic_code}</span></nav>
      <div className="detail-layout">
        <div className="detail-visual"><img src={data.media.primary_image_url} alt={data.name_km} width="360" height="360" /><span className="visual-code">{data.topic_code}</span></div>
        <div className="detail-intro">
          <p className="eyebrow">{categoryLabels[data.sub_group]} / {data.sub_group} / #{khmerNumber(sign.index)}</p>
          <h1>{data.name_km}</h1>
          <p className="detail-en">{data.name_en}</p>
          <div className="detail-description"><h2>អត្ថន័យសញ្ញា</h2><p>{data.description_km}</p><p lang="en" className="english-description">{data.description_en}</p></div>
          <div className="detail-actions"><CopyButton text={data.description_km} label="ចម្លងអត្ថន័យ" /><CopyButton text={sign.master_video_prompt} label="ចម្លង Prompt" /><DownloadImageButton code={data.topic_code} sourceUrl={data.media.primary_image_url} /><Link href="/" className="action-button"><Grid2x2 /> <span>ចូលក្រុម</span></Link></div>
        </div>
      </div>
      <section className="detail-extra" aria-labelledby="resources-title">
        <div className="section-heading"><div><p className="eyebrow">SOURCE DATA</p><h2 id="resources-title">ព័ត៌មានលម្អិត</h2></div><Car className="section-icon" aria-hidden="true" /></div>
        <div className="resource-grid">
          <div className="resource-card"><h3>លេខកូដ</h3><dl><dt>រូបភាព</dt><dd className="code-display">{data.media.primary_image_code}</dd><dt>សំឡេងអង់គ្លេស</dt><dd className="code-display">{data.media.audio_en_code}</dd><dt>សំឡេងខ្មែរ</dt><dd className="code-display">{data.media.audio_km_code}</dd></dl></div>
          <div className="resource-card"><h3>ព័ត៌មានផលិតកម្ម</h3><dl><dt>អ្នកណែនាំ</dt><dd>{sign.cast.instructor.name} — {sign.cast.instructor.role}</dd><dt>តួលេងកុមារ</dt><dd>{sign.cast.child.name} — {sign.cast.child.role}</dd><dt>ទីកន្លែង</dt><dd>{sign.environment.name}</dd></dl></div>
        </div>
        <details className="data-disclosure"><summary><span>ស្គ្រីប និងសន្ទនា</span><Copy aria-hidden="true" /></summary><div className="disclosure-content"><h3>Video Prompt</h3><pre className="code-block">{sign.master_video_prompt}</pre><h3>Dialogue ({sign.synchronized_dialogue_script.language})</h3><ol>{sign.synchronized_dialogue_script.lines.map((line, index) => <li key={`${line.timecode}-${index}`}><strong className="khmer-number">{line.timecode}</strong> <span className="speaker-name">{line.speaker}</span><p lang="en">{line.dialogue}</p><small lang="en">{line.action}</small></li>)}</ol><h3>Character and setting prompts</h3><p lang="en">{sign.cast.instructor.prompt}</p><p lang="en">{sign.cast.child.prompt}</p><p lang="en">{sign.environment.description}</p></div></details>
        <details className="data-disclosure"><summary><span>ទិន្នន័យ JSON</span><Copy aria-hidden="true" /></summary><pre className="raw-json">{JSON.stringify(sign, null, 2)}</pre></details>
      </section>
      <nav className="sign-pager" aria-label="សញ្ញាជិតខាង">{previous ? <Link href={signHref(previous.sign_metadata.topic_code)}><ArrowLeft /><span>{previous.sign_metadata.name_km}</span></Link> : <span />}{next ? <Link href={signHref(next.sign_metadata.topic_code)}><span>{next.sign_metadata.name_km}</span><ArrowRight /></Link> : <span />}</nav>
    </main>
  );
}
