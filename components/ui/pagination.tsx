import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

/** Previous/next links. Renders nothing when everything fits on one page. */
export function Pagination({
  page,
  pageCount,
  hrefFor,
}: {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between text-sm text-zinc-500"
    >
      <PageLink
        label="Previous"
        href={page > 1 ? hrefFor(page - 1) : undefined}
      />
      <span>
        Page {page} of {pageCount}
      </span>
      <PageLink
        label="Next"
        href={page < pageCount ? hrefFor(page + 1) : undefined}
      />
    </nav>
  );
}

function PageLink({ label, href }: { label: string; href?: string }) {
  if (!href) {
    return (
      <span
        aria-disabled="true"
        className={buttonClasses(
          "secondary",
          "sm",
          "pointer-events-none opacity-50",
        )}
      >
        {label}
      </span>
    );
  }

  return (
    <Link href={href} className={buttonClasses("secondary", "sm")}>
      {label}
    </Link>
  );
}
