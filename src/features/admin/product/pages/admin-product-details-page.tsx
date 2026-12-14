"use client";

import AdminPage from "@/layouts/admin/admin-page";
import AdminPageContent from "@/layouts/admin/admin-page-content";
import AdminPageHeader from "@/layouts/admin/admin-page-header";
import BackButton from "@/shared/components/back-button";
import { ProductGallery } from "@/shared/components/product-gallery";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import AddStockDialog from "../components/add-stock-dialog";
import DetailsCard from "../components/details/details-card";
import InventoryCard from "../components/details/inventory-card";
import PricingCard from "../components/details/pricing-card";
import ProductHero from "../components/details/product-hero";
import RevenueCard from "../components/details/revenue-card";
import StockHistoryCard from "../components/details/stock-history-card";
import { useAdminProductDetails } from "../hooks/use-admin-product-details";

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
                <BackButton />
                <div className="flex flex-1 items-center justify-between">
                    <h1>Product details</h1>
                    {product && (
                        <Link
                            href={`/admin/products/${product.slug}/edit`}
                            className={buttonVariants({ size: "xl" })}
                        >
                            <Pencil className="size-4" aria-hidden />
                            Edit Product
                        </Link>
                    )}
                </div>
            </AdminPageHeader>

            <AdminPageContent>
                {isPending ? (
                    <p className="text-muted-foreground">Loading product...</p>
                ) : isNotFound ? (
                    <p className="text-muted-foreground">Product not found.</p>
                ) : isError || !product ? (
                    <div className="flex items-center gap-3">
                        <p className="text-destructive">
                            Couldn&apos;t load this product.
                        </p>
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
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
