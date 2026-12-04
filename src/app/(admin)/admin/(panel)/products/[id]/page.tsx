import ProductEditorPage from "@/features/admin/products/pages/product-editor-page";

type ProductPageProps = PageProps<"/admin/products/[id]">;

export default async function EditAdminProductRoute({ params }: ProductPageProps) {
    const { id } = await params;
    return <ProductEditorPage productId={id} />;
}
