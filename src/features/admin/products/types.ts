export interface AdminProduct {
    id: string;
    sku: string;
    slug: string;
    name: string;
    description: string | null;
    price: number;
    costPrice: number;
    stocks: number;
    images: string[];
    featured: boolean;
    lowStockAt: number;
    status: "ACTIVE" | "DRAFT" | "ARCHIVED";
    categoryId: string | null;
    category: { id: string; name: string } | null;
}

export interface AdminCategoryOption {
    id: string;
    name: string;
}
