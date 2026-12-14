import Link from "next/link";

/** The path to this page. The last item has no href: it is the page itself. */
export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="inline-flex max-w-full flex-wrap items-center gap-x-1 gap-y-0.5 rounded-xl border border-rule bg-sheet px-2 py-1.5">
        {items.map((item, i) => (
          <li key={item.label + i} className="flex min-w-0 items-center gap-1">
            {i ? (
              <span aria-hidden className="text-ink-soft/60">
                ›
              </span>
            ) : null}
            {item.href ? (
              <Link href={item.href} className="rounded-md px-1.5 py-0.5 text-ink-soft hover:bg-rule-soft hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="rounded-md bg-rule-soft px-1.5 py-0.5 font-bold break-words">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
