import { POPULAR_SEARCHES } from "@/lib/site";
import Link from "next/link";

export default function PopularSearches({ label = "Lo más buscado:" }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      {POPULAR_SEARCHES.map((term) => (
        <Link
          key={term}
          href={`/search?q=${encodeURIComponent(term)}`}
          className="rounded-full border px-3 py-1 text-sm transition hover:border-primary/60 hover:text-primary"
        >
          {term}
        </Link>
      ))}
    </div>
  );
}
