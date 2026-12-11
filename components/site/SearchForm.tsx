"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

interface Props {
  size?: "lg" | "md";
  autoFocus?: boolean;
  className?: string;
}

export default function SearchForm(props: Props) {
  // Remount when the URL's query changes: the header's form outlives pages.
  const q = useSearchParams().get("q") ?? "";
  return <SearchFormInner key={q} initialQuery={q} {...props} />;
}

function SearchFormInner({
  size = "md",
  autoFocus,
  className,
  initialQuery,
}: Props & { initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const isLarge = size === "lg";

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    if (term) router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn(
        "group flex w-full items-center rounded-full border bg-card transition focus-within:border-primary/70 focus-within:ring-4 focus-within:ring-primary/15",
        isLarge ? "h-14 pl-5 pr-1.5 sm:h-16" : "h-11 pl-4 pr-1",
        className
      )}
    >
      <Search
        className={cn(
          "shrink-0 text-muted-foreground",
          isLarge ? "h-5 w-5" : "h-4 w-4"
        )}
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={
          isLarge ? "Fletes, masajes, electricista, clases…" : "Buscar servicios"
        }
        aria-label="Buscar servicios"
        autoFocus={autoFocus}
        className={cn(
          "min-w-0 flex-1 bg-transparent px-3 placeholder:text-muted-foreground/70 focus:outline-none [&::-webkit-search-cancel-button]:hidden",
          isLarge ? "text-base sm:text-lg" : "text-sm"
        )}
      />
      <button
        type="submit"
        aria-label="Buscar"
        className={cn(
          "inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground transition hover:brightness-110",
          isLarge ? "h-11 px-5 sm:h-12 sm:px-6" : "h-9 w-9"
        )}
      >
        {isLarge && <span className="hidden sm:inline">Buscar</span>}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
