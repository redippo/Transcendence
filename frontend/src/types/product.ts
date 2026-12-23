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


export interface ProductImage {
    id: string;
    url: string;
    position: number;
    productId: string;
}


/* Product received from the backend */

export interface ApiProduct {
    id: string;
    name: string;
    description: string;

    quantity: number;
    unit: string;
    price: string | number;

    status: ProductStatus;
    createdAt: string;

    categoryId: string;
    companyId: string;

    category?: Category;
    company?: Company;
    images?: ProductImage[];
}


/* Product used by our frontend */

export interface Product {
    id: string;
    name: string;
    description: string;

    quantity: number;
    unit: string;
    price: number;

    status: ProductStatus;

    categoryId: string;
    companyId: string;

    category?: Category;
    company?: Company;

    imageUrl?: string;
    imageClass?: string;
}


/* Generic API response */

export interface ApiResponse<T> {
    success: boolean;
    data: T;
}