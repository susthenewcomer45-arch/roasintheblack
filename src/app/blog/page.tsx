import type { Metadata } from "next";
import Link from "next/link";
import generatedPostsRaw from "@/lib/generated-posts.json";
import GuideList from "@/components/GuideList";
import ConverterCta from "@/components/ConverterCta";

interface Post {
  slug: string;
  title: string;
  description: string;
  readTime: string;
  date?: string;
  category?: string;
}

const posts = generatedPostsRaw as Post[];

export const metadata: Metadata = {
  title: "Articles for Airbnb Hosts: Payouts, Owner Statements, Bookkeeping and Taxes",
  description:
    "Articles for Airbnb and short-term rental hosts on payout reports, owner statements, bookkeeping and getting ready for tax time.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl sm:text-4xl font-bold">Articles for hosts</h1>
      <p className="mt-3 text-lg text-muted">
        Payout reports, owner statements, bookkeeping and tax prep for Airbnb and short-term rental hosts.
      </p>

      {posts.length > 0 ? (
        <div className="mt-8 grid gap-4">
          {posts.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="block rounded-xl border border-line bg-white p-5 hover:border-accent"
            >
              <div className="text-xs text-muted">
                {[p.category, p.date, p.readTime].filter(Boolean).join(" · ")}
              </div>
              <h2 className="mt-1 text-lg font-semibold leading-snug">{p.title}</h2>
              <p className="mt-2 text-sm text-muted">{p.description}</p>
            </Link>
          ))}
        </div>
      ) : null}

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-semibold">Start with these guides</h2>
        <GuideList />
      </section>
      <ConverterCta />
    </div>
  );
}
