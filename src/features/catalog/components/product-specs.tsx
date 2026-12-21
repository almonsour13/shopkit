import type { Product } from "@/shared/types";
import Link from "next/link";

export default function ProductSpecs({ product }: { product: Product }) {
    const optionValues = new Map<string, string[]>();
    for (const variant of product.variants ?? []) {
        for (const [name, value] of Object.entries(variant.options ?? {})) {
            const values = optionValues.get(name) ?? [];
            if (!values.includes(value)) values.push(value);
            optionValues.set(name, values);
        }
    }

    const rows = [
        ...[...optionValues.entries()].map(([name, values]) => ({
            label: name,
            value: values.join(", "),
        })),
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
