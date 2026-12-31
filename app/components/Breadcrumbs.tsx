import Link from "next/link";
import { siteUrl } from "../lib/metadata";
import { JsonLd } from "./JsonLd";

type BreadcrumbItem = {
  name: string;
  href: string;
};

export function Breadcrumbs({
  items,
  showNavigation = true,
}: {
  items: BreadcrumbItem[];
  showNavigation?: boolean;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.href, siteUrl).toString(),
    })),
  };

  return (
    <>
      <JsonLd data={structuredData} />
      {showNavigation ? (
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol className="wrap">
          {items.map((item, index) => (
            <li
              aria-current={index === items.length - 1 ? "page" : undefined}
              key={item.href}
            >
              {index === items.length - 1 ? (
                item.name
              ) : (
                <Link href={item.href}>{item.name}</Link>
              )}
            </li>
          ))}
          </ol>
        </nav>
      ) : null}
    </>
  );
}
