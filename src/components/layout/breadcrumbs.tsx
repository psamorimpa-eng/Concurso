import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const withHome = [{ label: "Início", href: "/" }, ...items];

  return (
    <nav aria-label="Trilha de navegação" className="text-sm text-muted-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: withHome.map((item, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: item.label,
              item: item.href ? `${APP_URL}${item.href}` : undefined,
            })),
          }),
        }}
      />
      <ol className="flex flex-wrap items-center gap-1">
        {withHome.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href && i < withHome.length - 1 ? (
              <Link href={item.href} className="hover:text-foreground hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
