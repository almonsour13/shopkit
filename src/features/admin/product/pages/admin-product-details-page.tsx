"use client";

import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import { ProductGallery } from "@/shared/components/product-gallery";
import { buttonVariants } from "@/shared/components/ui/button";
import { ErrorState } from "@/shared/components/error-state";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import AddStockDialog from "@/features/admin/product/components/add-stock-dialog";
import DetailsCard from "@/features/admin/product/components/details/details-card";
import InventoryCard from "@/features/admin/product/components/details/inventory-card";
import PricingCard from "@/features/admin/product/components/details/pricing-card";
import ProductHero from "@/features/admin/product/components/details/product-hero";
import RevenueCard from "@/features/admin/product/components/details/revenue-card";
import StockHistoryCard from "@/features/admin/product/components/details/stock-history-card";
import { useAdminProductDetails } from "@/features/admin/product/hooks/use-admin-product-details";

export default function AdminProductDetailsPage() {
    const [stockOpen, setStockOpen] = useState(false);

    const {
        data: product,
        isPending,
        isError,
        isNotFound,
        refetch,
    } = useAdminProductDetails();

    return (
        <AdminPage>
            <AdminPageHeader
                title="Product details"
                hideMenu
                className="bg-sidebar"
            >
                <Link
                    href="/admin/products"
                    className={buttonVariants({ variant: "outline" })}
                >
                    Back to products
                </Link>
                <div className="flex flex-1 items-center justify-between">
                    <h1>Product details</h1>
                    {product && (
                        <Link
                            href={`/admin/products/${product.slug}/edit`}
                            className={buttonVariants({ size: "xl" })}
                        >
                            <Pencil className="size-4" aria-hidden />
                            Edit product
                        </Link>
                    )}
                </div>
            </AdminPageHeader>

            <AdminPageContent>
                {isPending ? (
                    <p className="text-muted-foreground">Loading product...</p>
                ) : isNotFound ? (
                    <div className="flex flex-col items-start gap-3">
                        <p className="text-muted-foreground">
                            We couldn&apos;t find this product.
                        </p>
                        <Link
                            href="/admin/products"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Back to products
                        </Link>
                    </div>
                ) : isError || !product ? (
                    <ErrorState
                        message="Couldn&apos;t load this product."
                        onRetry={() => refetch()}
                        className="flex-row items-center"
                    />
                ) : (
                    <>
                        <div className="flex flex-col gap-8 md:flex-row md:items-start">
                            <ProductGallery
                                key={product.id}
                                images={product.images?.map((i) => i.url) ?? []}
                                alt={product.name}
                                className="min-w-0 flex-1"
                            />

                            <div className="flex min-w-0 flex-2 flex-col gap-4">
                                <ProductHero product={product} />
                                <PricingCard
                                    price={product.price}
                                    costPrice={product.costPrice}
                                />
                                <RevenueCard />
                                <InventoryCard
                                    stocks={product.stocks}
                                    lowStockAt={product.lowStockAt}
                                    onAddStock={() => setStockOpen(true)}
                                />
                                <DetailsCard product={product} />
                                <StockHistoryCard />
                            </div>
                        </div>

                        <AddStockDialog
                            product={product}
                            open={stockOpen}
                            onOpenChange={setStockOpen}
                        />
                    </>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
