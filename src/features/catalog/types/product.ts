export interface PublicProduct {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    price: number;
    stocks: number;
    images: string[];
    category: {
        id: string;
        name: string;
        slug: string;
    } | null;
}