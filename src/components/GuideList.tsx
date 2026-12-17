import Link from "next/link";
import { GUIDES } from "@/lib/site";

export default function GuideList({ exclude }: { exclude?: string }) {
  const list = GUIDES.filter((g) => g.slug !== exclude);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {list.map((g) => (
        <Link
          key={g.slug}
          href={`/guides/${g.slug}`}
          className="block rounded-xl border border-line bg-white p-5 hover:border-accent"
        >
          <h3 className="font-semibold text-ink leading-snug">{g.title}</h3>
          <p className="mt-2 text-sm text-muted">{g.description}</p>
        </Link>
      ))}
    </div>
  );
}
