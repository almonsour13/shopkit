export interface Category {
    id: string;
    name: string;
    slug: string;
    imageUrl: string | null;
    /** visible (ACTIVE, non-deleted) products only; returned by the public list route */
    productCount?: number;
}

export interface AdminCategory extends Omit<Category, "productCount"> {
    /** every non-deleted product in the category, including drafts and archived */
    productCount: number;
    /** ISO 8601 strings (Dates become strings in JSON) */
    createdAt: string;
    updatedAt: string;
}
