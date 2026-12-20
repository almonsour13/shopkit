import { createRouteMetadata } from "@/config/route-metadata";
import ProductDetailPage from "@/features/catalog/pages/product-detail-page";
import { getProductSeo } from "@/features/catalog/server";
import { formatMoney, STORE_CURRENCY } from "@/shared/lib/format";
import type { Metadata } from "next";
import { Suspense } from "react";

export const instant = false;

const MAX_DESCRIPTION = 160;

const summarize = (text: string | null, fallback: string) => {
    const clean = text?.replace(/\s+/g, " ").trim();
    if (!clean) return fallback;
    return clean.length > MAX_DESCRIPTION
        ? `${clean.slice(0, MAX_DESCRIPTION - 1).trimEnd()}…`
        : clean;
};

export async function generateMetadata({
    params,
}: PageProps<"/products/[id]">): Promise<Metadata> {
    const { id } = await params;
    const product = await getProductSeo(id);

    // The page shell is sent before the product is looked up, so a missing
    // product cannot return a 404 status. Marking it as not indexable stops
    // search engines from listing it as a real page.
    if (!product) {
        return {
            ...createRouteMetadata(
                "Product not found",
                "This product may have been removed or is no longer available.",
            ),
            robots: { index: false, follow: false },
        };
    }

    const description = summarize(
        product.description,
        `${product.name} for ${formatMoney(product.price)}. ${
            product.inStock ? "In stock." : "Currently out of stock."
        }`,
    );

    return {
        ...createRouteMetadata(product.name, description),
        alternates: { canonical: `/products/${product.slug}` },
        openGraph: {
            title: product.name,
            description,
            ...(product.image ? { images: [{ url: product.image }] } : {}),
        },
        twitter: { card: product.image ? "summary_large_image" : "summary" },
    };
}

// Structured data lets search engines show the price and availability.
async function ProductJsonLd({
    params,
}: Pick<PageProps<"/products/[id]">, "params">) {
    const { id } = await params;
    const product = await getProductSeo(id);
    if (!product) return null;

    const data = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        ...(product.description ? { description: product.description } : {}),
        ...(product.image ? { image: product.image } : {}),
        ...(product.category ? { category: product.category } : {}),
        offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: STORE_CURRENCY,
            availability: product.inStock
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
        },
    };

    return (
        <script
            type="application/ld+json"
            // "<" is escaped so product text can never close the script tag.
            dangerouslySetInnerHTML={{
                __html: JSON.stringify(data).replace(/</g, "\\u003c"),
            }}
        />
    );
}

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
    return (
        <>
            <ProductDetailPage />
            <Suspense fallback={null}>
                <ProductJsonLd params={params} />
            </Suspense>
        </>
    );
}
