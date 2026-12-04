export interface AdminCategory {
    id: string;
    name: string;
    slug: string;
    imageUrl: string | null;
    _count: { products: number };
}
