export type ProductStatus =
    | "DRAFT"
    | "PENDING_REVIEW"
    | "LIVE"
    | "PAUSED"
    | "SOLD";

export interface Category {
    id: string;
    name: string;
}

export interface Company {
    id: string;
    name: string;
    location: string | null;
}

export interface Product {
    id: string;
    name: string;
    description: string;

    quantity: number;
    unit: string;
    price: number;

    status: ProductStatus;

    categoryId: string;
    category: Category;

    companyId: string;
    company: Company;

    imageClass: string;
}