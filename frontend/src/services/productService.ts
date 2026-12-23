import type {
    Product,
    ApiProduct,
    ApiResponse,
} from "../types/product";


const API_URL =
    import.meta.env.VITE_API_URL || "/api/v1";


/* Convert backend data into frontend data */

function formatProduct(product: ApiProduct): Product {

    const price = Number(product.price);

    if (
        typeof product.id !== "string" ||
        typeof product.name !== "string" ||
        !product.name.trim() ||
        !Number.isInteger(product.quantity) ||
        product.quantity < 0 ||
        (typeof product.price !== "string" &&
            typeof product.price !== "number") ||
        String(product.price).trim() === "" ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        throw new Error("Invalid product data");
    }

    const firstImage = product.images
        ?.slice()
        .sort((a, b) => a.position - b.position)[0];

    return {
        id: product.id,
        name: product.name,
        description: product.description,

        quantity: product.quantity,
        unit: product.unit,
        price: price,

        status: product.status,

        categoryId: product.categoryId,
        companyId: product.companyId,

        category: product.category,
        company: product.company,

        imageUrl: firstImage?.url,
    };
}


/* GET all products */

export async function getProducts(
    signal?: AbortSignal
): Promise<Product[]> {

    const response = await fetch(
        `${API_URL}/Products`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            signal,
        }
    );

    if (!response.ok) {
        throw new Error(
            `Failed to load products (${response.status})`
        );
    }

    const result: ApiResponse<ApiProduct[]> =
        await response.json();

    if (!result.success || !Array.isArray(result.data)) {
        throw new Error("Invalid products response");
    }

    return result.data.map(formatProduct);
}


/* GET a single product */

export async function getProductById(
    id: string,
    signal?: AbortSignal
): Promise<Product> {

    const response = await fetch(
        `${API_URL}/Products/${encodeURIComponent(id)}`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            signal,
        }
    );

    if (response.status === 404) {
        throw new Error("Product not found");
    }

    if (!response.ok) {
        throw new Error(
            `Failed to load product (${response.status})`
        );
    }

    const result: ApiResponse<ApiProduct> =
        await response.json();

    if (
        !result.success ||
        !result.data ||
        result.data.id !== id
    ) {
        throw new Error("Invalid product response");
    }

    return formatProduct(result.data);
}