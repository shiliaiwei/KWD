"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bookmark, Car, CircleSearch } from "@keyline-icons/react/two-tone";
import type { SignSummary } from "@/lib/signs";
import { signHref } from "@/lib/urls";
import { khmerNumber } from "@/lib/format";

type Category = { name: string; label: string; count: number };
type Props = { signs: SignSummary[]; categories: Category[] };
const PAGE_SIZE = 24;
const STORAGE_KEY = "kwd-saved-signs";

function buildPageNumbers(current: number, total: number): number[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  return Array.from(pages)
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
}

export function SignBrowser({ signs, categories }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const catalogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(value)) setSaved(value.filter((item): item is string => typeof item === "string"));
    } catch {
      /* Invalid local data is ignored. */
    }
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return signs.filter((sign) => {
      if (category !== "all" && sign.group !== category) return false;
      if (savedOnly && !saved.includes(sign.code)) return false;
      return (
        !needle ||
        [sign.code, sign.nameKm, sign.nameEn, sign.group].some((value) =>
          value.toLocaleLowerCase().includes(needle)
        )
      );
    });
  }, [signs, query, category, savedOnly, saved]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const pageNumbers = useMemo(
    () => buildPageNumbers(safePage, totalPages),
    [safePage, totalPages]
  );

  function selectCategory(name: string) {
    setCategory(name);
    setPage(1);
  }

  function goToPage(nextPage: number) {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setPage(clamped);
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toggleSaved(code: string) {
    setSaved((current) => {
      const next = current.includes(code)
        ? current.filter((item) => item !== code)
        : [...current, code];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  return (
    <>
      <header className="topbar">
        <Link href="/" className="wordmark" aria-label="WEI ទំព័រដើម">
          WEI<span className="brand-dot">.</span>
        </Link>
        <nav className="top-actions" aria-label="មុខងារសំខាន់">
          <button
            className={`icon-button ${savedOnly ? "is-active" : ""}`}
            type="button"
            onClick={() => {
              setSavedOnly((value) => !value);
              setPage(1);
            }}
            aria-label={savedOnly ? "បង្ហាញសញ្ញាទាំងអស់" : "បង្ហាញសញ្ញាដែលបានរក្សាទុក"}
            aria-pressed={savedOnly}
            title="សញ្ញាដែលបានរក្សាទុក"
          >
            <Bookmark />
          </button>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">WEI</p>
          <h1 id="hero-title">
            សុវត្ថិភាពចរាចរណ៍ <span>២៤៧</span>
          </h1>
          <div className="hero-facts" aria-label="ទិន្នន័យសង្ខេប">
            <span>
              <strong>២៤៧</strong> សញ្ញា
            </span>
            <span>
              <strong>១៥</strong> ប្រភេទ
            </span>
          </div>
        </div>
      </section>

      <section className="catalog" ref={catalogRef} aria-labelledby="catalog-title">
        <div className="catalog-controls">
          <div className="search-field">
            <CircleSearch aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="ស្វែងរកសញ្ញា ឬលេខកូដ"
              aria-label="ស្វែងរកសញ្ញាចរាចរណ៍"
            />
          </div>
          <div className="control-actions">
            <span className="result-count">{khmerNumber(filtered.length)} សញ្ញា</span>
          </div>
        </div>

        <div className="category-list" role="group" aria-label="ចម្រោះតាមប្រភេទសញ្ញា">
          <button
            className={`category-chip ${category === "all" ? "selected" : ""}`}
            type="button"
            onClick={() => selectCategory("all")}
            aria-pressed={category === "all"}
          >
            ទាំងអស់ <span>{khmerNumber(signs.length)}</span>
          </button>
          {categories.map((item) => (
            <button
              className={`category-chip ${category === item.name ? "selected" : ""}`}
              key={item.name}
              type="button"
              onClick={() => selectCategory(item.name)}
              aria-pressed={category === item.name}
              title={item.name}
            >
              {item.label} <span>{khmerNumber(item.count)}</span>
            </button>
          ))}
        </div>

        <div className="section-heading">
          <h2 id="catalog-title">
            បណ្ណាល័យសញ្ញា <span>{khmerNumber(filtered.length)}</span>
          </h2>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <Car aria-hidden="true" />
            <p>មិនមានសញ្ញាត្រូវនឹងការស្វែងរកនេះទេ។</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setSavedOnly(false);
                setPage(1);
              }}
            >
              បង្ហាញទាំងអស់
            </button>
          </div>
        ) : (
          <>
            <div className="sign-grid">
              {pageItems.map((sign) => {
                const isSaved = saved.includes(sign.code);
                return (
                  <article className="sign-card" key={sign.code}>
                    <Link
                      className="sign-card-main"
                      href={signHref(sign.code)}
                      aria-label={`${sign.nameKm} ${sign.nameEn}`}
                    >
                      <span className="sign-visual">
                        <img
                          src={sign.imageUrl}
                          alt={sign.nameKm}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          width="152"
                          height="152"
                        />
                      </span>
                      <span className="sign-content">
                        <span className="sign-code">{sign.code}</span>
                        <strong>{sign.nameKm}</strong>
                        <small>{sign.nameEn}</small>
                      </span>
                    </Link>
                    <div className="card-bottom">
                      <span>{categories.find((item) => item.name === sign.group)?.label}</span>
                      <button
                        className={`save-button ${isSaved ? "is-saved" : ""}`}
                        type="button"
                        onClick={() => toggleSaved(sign.code)}
                        aria-label={
                          isSaved
                            ? `ដក ${sign.nameKm} ចេញពីបញ្ជីរក្សាទុក`
                            : `រក្សាទុក ${sign.nameKm}`
                        }
                        aria-pressed={isSaved}
                        title={isSaved ? "ដកចេញ" : "រក្សាទុក"}
                      >
                        <Bookmark />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav className="pagination" aria-label="ទំព័រ">
                <button
                  className="pagination-button"
                  type="button"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage <= 1}
                  aria-label="ទំព័រមុន"
                >
                  <ArrowLeft aria-hidden="true" />
                </button>
                {pageNumbers.map((pageNumber) => (
                  <button
                    key={pageNumber}
                    className={`pagination-button ${pageNumber === safePage ? "is-current" : ""}`}
                    type="button"
                    onClick={() => goToPage(pageNumber)}
                    aria-current={pageNumber === safePage ? "page" : undefined}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  className="pagination-button"
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage >= totalPages}
                  aria-label="ទំព័របន្ទាប់"
                >
                  <ArrowRight aria-hidden="true" />
                </button>
                <div className="pagination-meta">
                  {safePage} / {totalPages}
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
}
