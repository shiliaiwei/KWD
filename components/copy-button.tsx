"use client";

import { useState } from "react";
import { Check, Copy } from "@keyline-icons/react/two-tone";

type Props = { text?: string; sourceUrl?: string; label: string };

export function CopyButton({ text, sourceUrl, label }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      const value = sourceUrl ? await (await fetch(sourceUrl)).text() : text ?? "";
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button className="action-button" type="button" onClick={handleCopy} aria-label={copied ? "បានចម្លង" : label} title={copied ? "បានចម្លង" : label}>
      {copied ? <Check /> : <Copy />}
      <span>{copied ? "បានចម្លង" : label}</span>
    </button>
  );
}
