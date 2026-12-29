"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Car, CircleSearch, Filter, Grid2x2 } from "@keyline-icons/react/two-tone";
import { CopyButton } from "@/components/copy-button";
import type { SignSummary } from "@/lib/signs";
import { signHref } from "@/lib/urls";
import { khmerNumber } from "@/lib/format";

type Category = { name: string; label: string; count: number };
type Props = { signs: SignSummary[]; categories: Category[] };
const PAGE_SIZE = 24;
const STORAGE_KEY = "kwd-saved-signs";

export function SignBrowser({ signs, categories }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(value)) setSaved(value.filter((item): item is string => typeof item === "string"));
    } catch { /* Invalid local data is ignored. */ }
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return signs.filter((sign) => {
      if (category !== "all" && sign.group !== category) return false;
      if (savedOnly && !saved.includes(sign.code)) return false;
      return !needle || [sign.code, sign.nameKm, sign.nameEn, sign.group].some((value) => value.toLocaleLowerCase().includes(needle));
    });
  }, [signs, query, category, savedOnly, saved]);

  function selectCategory(name: string) {
    setCategory(name);
    setVisibleCount(PAGE_SIZE);
  }

  function toggleSaved(code: string) {
    setSaved((current) => {
      const next = current.includes(code) ? current.filter((item) => item !== code) : [...current, code];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  return (
    <>
      <header className="topbar">
        <Link href="/" className="wordmark" aria-label="KWD ទំព័រដើម">KWD<span className="brand-dot">.</span></Link>
        <nav className="top-actions" aria-label="មុខងារសំខាន់">
          <a className="credit-top" href="https://kesararamwithdigital.vercel.app/" target="_blank" rel="noopener noreferrer">Kesara Ram With Digital ↗</a>
          <button className={`icon-button ${savedOnly ? "is-active" : ""}`} type="button" onClick={() => { setSavedOnly((value) => !value); setVisibleCount(PAGE_SIZE); }} aria-label={savedOnly ? "បង្ហាញសញ្ញាទាំងអស់" : "បង្ហាញសញ្ញាដែលបានរក្សាទុក"} aria-pressed={savedOnly} title="សញ្ញាដែលបានរក្សាទុក">
            <Bookmark />
          </button>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">KWD / ROAD SAFETY</p>
          <h1 id="hero-title">សុវត្ថិភាព<br />ចរាចរណ៍ <span>២៤៧</span></h1>
          <div className="hero-facts" aria-label="ព័ត៌មានសង្ខេប">
            <span><strong>២៤៧</strong> សញ្ញា</span>
            <span><strong>១៥</strong> ប្រភេទ</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="grain-orb" />
          <div className="grain-bands"><i /><i /><i /><i /><i /></div>
        </div>
      </section>

      <section className="catalog" aria-labelledby="catalog-title">
        <div className="catalog-controls">
          <div className="search-field">
            <CircleSearch aria-hidden="true" />
            <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE); }} placeholder="ស្វែងរកសញ្ញា ឬលេខកូដ" aria-label="ស្វែងរកសញ្ញាចរាចរណ៍" />
          </div>
          <div className="control-actions">
            <CopyButton sourceUrl="/road-signs.json" label="ចម្លងទិន្នន័យ" />
            <span className="result-count">{khmerNumber(filtered.length)} សញ្ញា</span>
          </div>
        </div>

        <div className="category-heading"><Filter aria-hidden="true" /><h2>ប្រភេទសញ្ញា</h2></div>
        <div className="category-list" role="group" aria-label="ចម្រោះតាមប្រភេទសញ្ញា">
          <button className={`category-chip ${category === "all" ? "selected" : ""}`} type="button" onClick={() => selectCategory("all")} aria-pressed={category === "all"}>ទាំងអស់ <span>{khmerNumber(signs.length)}</span></button>
          {categories.map((item) => (
            <button className={`category-chip ${category === item.name ? "selected" : ""}`} key={item.name} type="button" onClick={() => selectCategory(item.name)} aria-pressed={category === item.name} title={item.name}>
              {item.label} <span>{khmerNumber(item.count)}</span>
            </button>
          ))}
        </div>

        <div className="section-heading">
          <div><p className="eyebrow">EXPLORE THE COLLECTION</p><h2 id="catalog-title">បណ្ណាល័យសញ្ញា <span>({khmerNumber(filtered.length)})</span></h2></div>
          <Grid2x2 aria-hidden="true" className="section-icon" />
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state"><Car aria-hidden="true" /><p>មិនមានសញ្ញាត្រូវនឹងការស្វែងរកនេះទេ។</p><button type="button" onClick={() => { setQuery(""); setCategory("all"); setSavedOnly(false); }}>បង្ហាញទាំងអស់</button></div>
        ) : (
          <>
            <div className="sign-grid">
              {filtered.slice(0, visibleCount).map((sign) => {
                const isSaved = saved.includes(sign.code);
                return (
                  <article className="sign-card" key={sign.code}>
                    <Link className="sign-card-main" href={signHref(sign.code)} aria-label={`${sign.nameKm} — ${sign.nameEn}`}>
                      <span className="sign-visual"><img src={sign.imageUrl} alt={sign.nameKm} loading="lazy" decoding="async" width="176" height="176" /></span>
                      <span className="sign-content"><span className="sign-code">{sign.code}</span><strong>{sign.nameKm}</strong><small>{sign.nameEn}</small></span>
                    </Link>
                    <div className="card-bottom"><span>{categories.find((item) => item.name === sign.group)?.label}</span><button className={`save-button ${isSaved ? "is-saved" : ""}`} type="button" onClick={() => toggleSaved(sign.code)} aria-label={isSaved ? `ដក ${sign.nameKm} ចេញពីបញ្ជីរក្សាទុក` : `រក្សាទុក ${sign.nameKm}`} aria-pressed={isSaved} title={isSaved ? "ដកចេញ" : "រក្សាទុក"}><Bookmark /></button><Link href={signHref(sign.code)} className="card-arrow" aria-label={`មើលព័ត៌មាន ${sign.nameKm}`} title="មើលព័ត៌មាន"><ArrowRight /></Link></div>
                  </article>
                );
              })}
            </div>
            {visibleCount < filtered.length && <button className="load-more" type="button" onClick={() => setVisibleCount((value) => value + PAGE_SIZE)}>បង្ហាញបន្ថែម <ArrowRight aria-hidden="true" /></button>}
          </>
        )}
      </section>
    </>
  );
}
