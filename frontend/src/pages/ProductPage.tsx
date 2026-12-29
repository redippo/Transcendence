import { useCallback } from "react";

import {
    Link,
    useLocation,
    useParams,
} from "react-router";

import ProductDetails from "../components/ProductDetails";
import SimilarProducts from "../components/SimilarProducts";
import Stock from "../components/Stock";

import {
    getProductById,
} from "../services/productService";

export default function ProductPage() {
    const { id = "" } = useParams();

    const { search } = useLocation();

    const load = useCallback(
        (signal: AbortSignal) =>
            getProductById(id, signal),
        [id]
    );

    return (
        <Stock key={id} load={load}>
            {product =>
                product ? (
                    <>
                        <ProductDetails product={product} />

                        <SimilarProducts product={product} />
                    </>
                ) : (
                    <div className="empty-state">
                        <h1>Listing unavailable</h1>

                        <Link
                            className="cta"
                            to={"/browse" + search}
                        >
                            Browse available stock
                        </Link>
                    </div>
                )
            }
        </Stock>
    );
}