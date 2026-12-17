import Link from "next/link";
import ConverterCta from "./ConverterCta";
import GuideList from "./GuideList";
import { generateArticleSchema } from "@/lib/schema";
import { GUIDES, SITE_URL } from "@/lib/site";

export default function GuideLayout({
  slug,
  updated,
  children,
}: {
  slug: string;
  updated: string;
  children: React.ReactNode;
}) {
  const guide = GUIDES.find((g) => g.slug === slug)!;
  const schema = generateArticleSchema({
    title: guide.title,
    description: guide.description,
    url: `${SITE_URL}/guides/${slug}`,
    date: updated,
  });
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <article>
        <header className="space-y-3">
          <div className="text-xs text-muted">
            <Link href="/guides" className="hover:text-ink">Guides</Link> · Updated{" "}
            {new Date(updated + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{guide.title}</h1>
          <p className="text-lg text-muted">{guide.description}</p>
        </header>
        <div className="prose-guide mt-8 border-t border-line pt-6">{children}</div>
        <ConverterCta />
        <section className="no-print mt-12">
          <h2 className="mb-4 text-xl font-semibold">More guides</h2>
          <GuideList exclude={slug} />
        </section>
      </article>
    </div>
  );
}
