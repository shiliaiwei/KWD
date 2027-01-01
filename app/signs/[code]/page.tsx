import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Copy } from "@keyline-icons/react/two-tone";
import { CopyButton } from "@/components/copy-button";
import { DownloadImageButton } from "@/components/download-image-button";
import { categoryLabels, getSign, getSignImageUrl, signs } from "@/lib/signs";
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
    openGraph: {
      title: data.name_km,
      description: data.description_km,
      images: [{ url: getSignImageUrl(sign), alt: data.name_km }],
    },
  };
}

export default async function SignPage({ params }: Props) {
  const { code } = await params;
  const sign = getSign(code);
  if (!sign) {
    return (
      <main className="document-page">
        <div className="document-card">
          <h1>រកមិនឃើញសញ្ញា</h1>
          <Link href="/">ទំព័រដើម</Link>
        </div>
      </main>
    );
  }

  const data = sign.sign_metadata;
  const imageUrl = getSignImageUrl(sign);
  const { instructor, child, supporting_children, animals } = sign.cast;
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
    image: imageUrl,
    url: `https://weikwd.pages.dev${signHref(data.topic_code)}`,
    inDefinedTermSet: "https://weikwd.pages.dev/",
  };

  return (
    <main className="detail-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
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
        <CopyButton text={JSON.stringify(sign, null, 2)} label="ចម្លង JSON" />
      </header>

      <nav className="breadcrumb" aria-label="ទីតាំងទំព័រ">
        <Link href="/">ទំព័រដើម</Link>
        <span>/</span>
        <span>{categoryLabels[data.sub_group]}</span>
        <span>/</span>
        <span className="khmer-number">{data.topic_code}</span>
      </nav>

      <div className="detail-layout">
        <div className="detail-visual">
          <img
            src={imageUrl}
            alt={data.name_km}
            draggable={false}
            width="300"
            height="300"
          />
          <span className="visual-code">{data.topic_code}</span>
        </div>

        <div className="detail-intro">
          <p className="eyebrow">
            {categoryLabels[data.sub_group]} / <span className="khmer-number">{khmerNumber(sign.index)}</span>
          </p>
          <h1>{data.name_km}</h1>
          <p className="detail-en">{data.name_en}</p>
          <div className="detail-description">
            <p>{data.description_km}</p>
            <p lang="en" className="english-description">
              {data.description_en}
            </p>
          </div>
          <div className="detail-actions">
            <CopyButton text={data.description_km} label="ចម្លងអត្ថន័យ" />
            <CopyButton text={sign.master_video_prompt} label="ចម្លង Prompt" />
            <DownloadImageButton
              code={data.topic_code}
              sourceUrl={imageUrl}
            />
          </div>
        </div>
      </div>

      <section className="detail-extra" aria-labelledby="resources-title">
        <div className="section-heading">
          <h2 id="resources-title">ទិន្នន័យ</h2>
        </div>

        <div className="resource-grid">
          <div className="resource-card">
            <h3>លេខកូដ</h3>
            <dl>
              <dt>រូបភាព</dt>
              <dd className="code-display">{data.media.primary_image_code}</dd>
              <dt>សំឡេងអង់គ្លេស</dt>
              <dd className="code-display">{data.media.audio_en_code}</dd>
              <dt>សំឡេងខ្មែរ</dt>
              <dd className="code-display">{data.media.audio_km_code}</dd>
            </dl>
          </div>

          <div className="resource-card">
            <h3>ព័ត៌មានផលិតកម្ម</h3>
            <dl>
              {instructor && (
                <>
                  <dt>អ្នកណែនាំ</dt>
                  <dd>{instructor.name}</dd>
                </>
              )}
              <dt>តួអង្គកុមារ</dt>
              <dd>{[child, ...supporting_children].map(({ name }) => name).join(", ")}</dd>
              {animals.length > 0 && (
                <>
                  <dt>តួអង្គសត្វ</dt>
                  <dd>{animals.map(({ name }) => name).join(", ")}</dd>
                </>
              )}
              <dt>ទីកន្លែង</dt>
              <dd>{sign.environment.name}</dd>
            </dl>
          </div>
        </div>

        <details className="data-disclosure">
          <summary>
            <span>Prompt</span>
            <Copy aria-hidden="true" />
          </summary>
          <div className="disclosure-content">
            <pre className="code-block">{sign.master_video_prompt}</pre>
            <ol>
              {sign.synchronized_dialogue_script.lines.map((line, index) => (
                <li key={`${line.timecode}-${index}`}>
                  <strong className="khmer-number">{line.timecode}</strong>{" "}
                  <span className="speaker-name">{line.speaker}</span>
                  <p lang="en" className="prompt-text">
                    {line.dialogue}
                  </p>
                  <small lang="en">{line.action}</small>
                </li>
              ))}
            </ol>
          </div>
        </details>

        <details className="data-disclosure">
          <summary>
            <span>JSON</span>
            <Copy aria-hidden="true" />
          </summary>
          <pre className="raw-json">{JSON.stringify(sign, null, 2)}</pre>
        </details>
      </section>

      <nav className="sign-pager" aria-label="សញ្ញាជិតខាង">
        {previous ? (
          <Link href={signHref(previous.sign_metadata.topic_code)}>
            <ArrowLeft />
            <span>{previous.sign_metadata.name_km}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={signHref(next.sign_metadata.topic_code)}>
            <span>{next.sign_metadata.name_km}</span>
            <ArrowRight />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
