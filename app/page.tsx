import type { Metadata } from "next";
import { SignBrowser } from "@/components/sign-browser";
import { categories, summaries } from "@/lib/signs";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <main>
      <SignBrowser signs={summaries} categories={categories} />
    </main>
  );
}
