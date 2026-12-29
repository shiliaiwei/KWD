"use client";

import { useState } from "react";
import { Download } from "@keyline-icons/react/two-tone";

type Props = { code: string; sourceUrl: string };

export function DownloadImageButton({ code, sourceUrl }: Props) {
  const [busy, setBusy] = useState(false);

  async function download() {
    if (!isHumanUser()) {
      console.warn("Download restricted to human users");
      return;
    }

    setBusy(true);
    const pngUrl = sourceUrl.replace(/\.(svg|png|jpe?g|webp)([?#].*)?$/i, ".png");
    try {
      const response = await fetch(pngUrl);
      if (!response.ok) throw new Error("Image unavailable");
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${code}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
    } catch {
      window.open(sourceUrl, "_blank", "noopener,noreferrer");
    } finally {
      setBusy(false);
    }
  }

  function isHumanUser(): boolean {
    if (typeof navigator === "undefined") return false;
    const isBot = /bot|crawler|spider|scraper|curl|wget|python|java(?!script)|perl|php|ruby|go|rust|c\+\+|c#|javascript|fetch|axios/i.test(navigator.userAgent);
    if (isBot) return false;
    const hasInteracted = sessionStorage.getItem("user-interaction") === "true";
    return hasInteracted;
  }

  return <button className="action-button" type="button" onClick={download} disabled={busy} aria-label="ទាញយករូបភាព PNG" title="ទាញយករូបភាព PNG"><Download /><span>{busy ? "កំពុងទាញយក" : "ទាញយក PNG"}</span></button>;
}
