"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Download } from "@keyline-icons/react/two-tone";
import { initHumanInteractionGuard, isVerifiedHumanAction } from "@/lib/human-guard";

type Props = { code: string; sourceUrl: string };

export function DownloadImageButton({ code, sourceUrl }: Props) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    initHumanInteractionGuard();
  }, []);

  async function download(event: MouseEvent<HTMLButtonElement>) {
    if (!isVerifiedHumanAction(event)) {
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
      // Blocked or unavailable; do not bypass download restriction.
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className="action-button"
      type="button"
      onClick={download}
      disabled={busy}
      aria-label="ទាញយករូបភាព PNG"
      title="ទាញយករូបភាព PNG"
    >
      <Download />
      <span>{busy ? "កំពុងទាញយក" : "ទាញយក PNG"}</span>
    </button>
  );
}
