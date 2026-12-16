// admin-product-form-page.tsx
"use client";

import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import Link from "next/link";
import { buttonVariants } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm, type SubmitHandler } from "react-hook-form";
import BasicInfoSection from "@/features/admin/product/components/form/basic-info-card";
import FormFooter from "@/features/admin/product/components/form/form-footer";
import FormLoadError from "@/features/admin/product/components/form/form-load-error";
import FormSkeleton from "@/features/admin/product/components/form/form-skeleton";
import InventorySection from "@/features/admin/product/components/form/inventory-card";
import PricingSection from "@/features/admin/product/components/form/pricing-card";
import ProductImagesField from "@/features/admin/product/components/form/product-images-field";
import VisibilitySection from "@/features/admin/product/components/form/visibility-card";
import ProductChangePreview from "@/features/admin/product/components/form/product-change-preview";
import { useAdminProductDetails } from "@/features/admin/product/hooks/use-admin-product-details";
import { useAdminProductMutation } from "@/features/admin/product/hooks/use-admin-product-mutation";
import {
    productFormSchema,
    toFormValues,
    type ProductFormInput,
    type ProductFormValues,
} from "@/features/admin/product/schema";

const DEFAULT_VALUES: ProductFormInput = {
    name: "",
    description: "",
    price: "",
    costPrice: "",
    stocks: "",
    lowStockAt: "5",
    featured: false,
    status: "ACTIVE",
    categoryId: null,
    images: [],
};

export default function AdminProductFormPage() {
    const { id } = useParams<{ id?: string }>();
    const isEdit = Boolean(id);
    const router = useRouter();

    const { saveProduct, isMutating } = useAdminProductMutation();
    const [files, setFiles] = useState<File[]>([]);

    const {
        data: product,
        isPending,
        isError,
        isNotFound,
        refetch,
    } = useAdminProductDetails();

    const form = useForm<ProductFormInput, unknown, ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues: DEFAULT_VALUES,
    });
    const {
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting, isDirty },
    } = form;

    const isBusy = isSubmitting || isMutating || (isEdit && isPending);
    const hasChanges = isDirty || files.length > 0;

    useEffect(() => {
        if (isEdit && product && !isDirty) {
            reset(toFormValues(product));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isEdit, product, reset]);

    // warn before closing the tab with unsaved changes
    useEffect(() => {
        if (!hasChanges || isBusy) return;
        const handler = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", handler);
        return () => window.removeEventListener("beforeunload", handler);
    }, [hasChanges, isBusy]);

    const onSubmit: SubmitHandler<ProductFormValues> = async (values) => {
        try {
            await saveProduct({ id, data: values, files });
            router.push("/admin/products");
        } catch (e) {
            setError("root", { message: errorMessage(e) });
        }
    };

    return (
        <AdminPage>
            <AdminPageHeader title="Products" hideMenu>
                <Link
                    href="/admin/products"
                    className={buttonVariants({ variant: "outline" })}
                >
                    Back to products
                </Link>
                <h1 className="truncate font-semibold tracking-tight">
                    {isEdit
                        ? `Edit ${product?.name ?? "product"}`
                        : "Add product"}
                </h1>
            </AdminPageHeader>

            <AdminPageContent>
                {isEdit && isPending ? (
                    <FormSkeleton />
                ) : isEdit && (isError || !product) ? (
                    <FormLoadError
                        notFound={isNotFound}
                        onRetry={() => refetch()}
                    />
                ) : (
                    <FormProvider {...form}>
                        <form
                            className="relative flex w-full flex-1 flex-col gap-4"
                            onSubmit={handleSubmit(onSubmit)}
                            noValidate
                        >
                            {errors.root && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
                                >
                                    <AlertCircle
                                        className="mt-0.5 size-4 shrink-0"
                                        aria-hidden
                                    />
                                    <p className="font-medium">
                                        {errors.root.message}
                                    </p>
                                </div>
                            )}

                            <div className="flex flex-1 flex-col gap-4 pb-6 md:flex-row md:items-start md:gap-8">
                                <div className="flex flex-1 flex-col gap-4 md:sticky md:top-4">
                                    <ProductImagesField
                                        files={files}
                                        onFilesChange={setFiles}
                                        disabled={isBusy}
                                    />
                                </div>

                                <div className="flex flex-2 flex-col gap-4">
                                    <BasicInfoSection
                                        currentCategory={product?.category}
                                    />
                                    <PricingSection />
                                    <InventorySection
                                        isEdit={isEdit}
                                        productHref={
                                            product
                                                ? `/admin/products/${product.slug}`
                                                : undefined
                                        }
                                    />
                                    <VisibilitySection />
                                    <ProductChangePreview currentProduct={product} />
                                </div>
                            </div>

                            <FormFooter
                                isEdit={isEdit}
                                isBusy={isBusy}
                                hasChanges={hasChanges}
                                onCancel={() => router.push("/admin/products")}
                            />
                        </form>
                    </FormProvider>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
