import Link from "next/link";
import ConverterCta from "./ConverterCta";
import GuideList from "./GuideList";
import { generateArticleSchema } from "@/lib/schema";

interface Section {
  heading?: string;
  paragraphs?: string[];
}

export default function ArticleLayout({
  slug,
  title,
  description,
  date,
  readTime,
  category,
  sections,
  showTaxNote,
}: {
  slug: string;
  title: string;
  description: string;
  date: string;
  readTime: string;
  category?: string;
  sections: Section[];
  showTaxNote?: boolean;
}) {
  const formattedDate = new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const schema = generateArticleSchema({
    title,
    description,
    url: `https://roasintheblack.com/blog/${slug}`,
    date,
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <article>
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Link href="/blog" className="hover:text-ink">Articles</Link>
            {category ? (<><span>·</span><span>{category}</span></>) : null}
            <span>·</span>
            <time dateTime={date}>{formattedDate}</time>
            <span>·</span>
            <span>{readTime}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{title}</h1>
          <p className="text-lg text-muted">{description}</p>
        </header>

        <div className="prose-guide mt-8 border-t border-line pt-6">
          {sections.map((section, i) => (
            <div key={i}>
              {section.heading ? <h2>{section.heading}</h2> : null}
              {section.paragraphs?.map((p, j) => (
                <p key={j} className="mt-3">{p}</p>
              ))}
            </div>
          ))}
          {showTaxNote ? (
            <p className="note">
              This article is general information, not tax or legal advice. Tax rules depend on where you live
              and your own situation, so check with a tax professional before you file.
            </p>
          ) : null}
        </div>

        <ConverterCta />

        <section className="no-print mt-12">
          <h2 className="mb-4 text-xl font-semibold">Guides for hosts</h2>
          <GuideList />
        </section>

        <div className="no-print mt-8 flex gap-6 border-t border-line pt-6 text-sm">
          <Link href="/blog" className="font-medium text-accent">All articles</Link>
          <Link href="/" className="font-medium text-accent">Open the converter</Link>
        </div>
      </article>
    </div>
  );
}
