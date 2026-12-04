import AdminOrderDetailPage from "@/features/admin/orders/pages/order-detail-page";

type OrderPageProps = PageProps<"/admin/orders/[id]">;

export default async function AdminOrderRoute({ params }: OrderPageProps) {
    const { id } = await params;
    return <AdminOrderDetailPage orderId={id} />;
}
