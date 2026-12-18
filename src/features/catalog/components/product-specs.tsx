import type { Product } from "@/shared/types";
import Link from "next/link";

// New: the SKU and category as a small details list. Customers quote the SKU
// when they message the shop, and until now it wasn't shown anywhere on the
// storefront.
export default function ProductSpecs({ product }: { product: Product }) {
    const rows = [
        product.sku ? { label: "SKU", value: <span className="font-mono">{product.sku}</span> } : null,
        product.category
            ? {
                  label: "Category",
                  value: (
                      <Link
                          href={`/products?category=${encodeURIComponent(product.category.slug)}`}
                          className="hover:underline"
                      >
                          {product.category.name}
                      </Link>
                  ),
              }
            : null,
    ].filter((row) => row !== null);

    if (rows.length === 0) return null;

    return (
        <div className="flex flex-col gap-2">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Product details
            </h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
                {rows.map(({ label, value }) => (
                    <div key={label} className="contents">
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="min-w-0 truncate">{value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
