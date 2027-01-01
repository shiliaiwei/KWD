import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "GPTBot",
          "ChatGPT-User",
          "OAI-SearchBot",
          "ClaudeBot",
          "Claude-Web",
          "anthropic-ai",
          "CCBot",
          "Bytespider",
          "Google-Extended",
          "PerplexityBot",
          "Amazonbot",
          "Meta-ExternalAgent",
          "Scrapy",
        ],
        disallow: "/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/road-signs.json"],
      },
    ],
    sitemap: "https://weikwd.pages.dev/sitemap.xml",
  };
}
