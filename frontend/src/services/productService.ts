import type {
    Product,
    ApiProduct,
    ApiResponse,
} from "../types/product";


const API_URL =
    import.meta.env.VITE_API_URL || "/api/v1";


/* ========================================================= */
/*                      FORMAT PRODUCT                       */
/* ========================================================= */

function formatProduct(product: ApiProduct): Product {

    const price = Number(product.price);

    if (
        typeof product.id !== "string" ||
        typeof product.name !== "string" ||
        !product.name.trim() ||
        !Number.isInteger(product.quantity) ||
        product.quantity < 0 ||
        (
            typeof product.price !== "string" &&
            typeof product.price !== "number"
        ) ||
        String(product.price).trim() === "" ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        throw new Error("Invalid product data");
    }

    const images = (product.images ?? [])
        .filter(image => image.url?.trim())
        .sort((a, b) => a.position - b.position);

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

        images,
        imageUrl: images[0]?.url,
    };
}


/* ========================================================= */
/*                     GET ALL PRODUCTS                      */
/* ========================================================= */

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


/* ========================================================= */
/*                    GET PRODUCT BY ID                      */
/* ========================================================= */

export async function getProductById(
    id: string,
    signal?: AbortSignal
): Promise<Product | null> {

    const uuid =
        /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

    if (!uuid.test(id)) {
        return null;
    }

    const response = await fetch(
        `${API_URL}/Products/${id}`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            signal,
        }
    );

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error(
            `Product request failed (${response.status})`
        );
    }

    const result: ApiResponse<ApiProduct> =
        await response.json();

    if (!result.success || result.data?.id !== id) {
        throw new Error("Unexpected product response");
    }

    const product = formatProduct(result.data);

    if (
        product.status !== "LIVE" ||
        product.quantity <= 0
    ) {
        return null;
    }

    return product;
}