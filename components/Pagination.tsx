import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

interface Props {
  basePath: string;
  currentPage: number;
  totalPages: number;
  params: Record<string, string | undefined>;
}

const WINDOW = 2;

function visiblePages(current: number, total: number) {
  const pages = new Set([1, total]);
  for (let page = current - WINDOW; page <= current + WINDOW; page++) {
    if (page >= 1 && page <= total) pages.add(page);
  }
  return [...pages].sort((a, b) => a - b);
}

export default function Pagination({
  basePath,
  currentPage,
  totalPages,
  params,
}: Props) {
  if (totalPages <= 1) return null;

  const hrefFor = (page: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value && key !== "page") query.set(key, value);
    }
    if (page > 1) query.set("page", String(page));
    const qs = query.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const pages = visiblePages(currentPage, totalPages);

  return (
    <nav
      aria-label="Paginación"
      className="mt-8 flex flex-wrap justify-center items-center gap-2"
    >
      <PageLink
        href={hrefFor(currentPage - 1)}
        disabled={currentPage <= 1}
        label="Página anterior"
      >
        <ChevronLeft className="h-4 w-4" />
      </PageLink>

      {pages.map((page, index) => (
        <span key={page} className="flex items-center gap-2">
          {index > 0 && page - pages[index - 1] > 1 && (
            <span className="text-gray-500">…</span>
          )}
          <Button
            asChild
            variant={page === currentPage ? "default" : "outline"}
            aria-current={page === currentPage ? "page" : undefined}
          >
            <Link href={hrefFor(page)}>{page}</Link>
          </Button>
        </span>
      ))}

      <PageLink
        href={hrefFor(currentPage + 1)}
        disabled={currentPage >= totalPages}
        label="Página siguiente"
      >
        <ChevronRight className="h-4 w-4" />
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  disabled,
  label,
  children,
}: {
  href: string;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <Button variant="outline" size="icon" disabled aria-label={label}>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="outline" size="icon">
      <Link href={href} aria-label={label}>
        {children}
      </Link>
    </Button>
  );
}
