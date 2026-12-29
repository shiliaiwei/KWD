import type { MetadataRoute } from "next";
import { signs } from "@/lib/signs";
import { signHref } from "@/lib/urls";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://weikwd.pages.dev";
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/privacy/`, changeFrequency: "yearly", priority: 0.2 },
    ...signs.map((sign) => ({
      url: `${base}${signHref(sign.sign_metadata.topic_code)}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
