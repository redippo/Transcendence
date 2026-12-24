import { useEffect, useState } from "react";
import type { Product } from "../types/product";
import { getProducts } from "../services/productService";
import ProductCard from "./ProductCard";

type Props = {
    product: Product;
    pageLink: (id?: string) => string;
};

export default function SimilarProducts({
    product,
    pageLink
}: Props) {
    const [result, setResult] = useState<
        Product[] | "loading" | "error"
    >("loading");

    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const signal = AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(12000),
        ]);

        async function load() {
            try {
                const products = await getProducts(signal);

                if (controller.signal.aborted)
                    return;

                const matches = products.filter(
                    (item) =>
                        item.id !== product.id &&
                        item.categoryId === product.categoryId &&
                        item.status === "LIVE" &&
                        item.quantity > 0
                );

                setResult(matches.slice(0, 4));
            }
            catch {
                if (!controller.signal.aborted)
                    setResult("error");
            }
        }

        void load();

        return () => controller.abort();

    }, [product.id, product.categoryId, attempt]);

    function retry() {
        setResult("loading");
        setAttempt((n) => n + 1);
    }

    if (result === "loading") {
        return (
            <p className="similar-status" role="status">
                Finding similar products…
            </p>
        );
    }

    if (result === "error") {
        return (
            <p className="similar-status" role="status">
                Couldn't load similar products.{" "}

                <button type="button" onClick={retry}>
                    Try again
                </button>
            </p>
        );
    }

    if (result.length === 0)
        return null;

    return (
        <section
            className="similar"
            aria-labelledby="similar-title"
        >
            <div className="similar-heading">

                <h2 id="similar-title">
                    Similar products
                </h2>

                <a href={pageLink()}>
                    View all listings →
                </a>

            </div>

            <div className="product-grid">

                {result.map((item) => (
                    <a
                        key={item.id}
                        className="product-link"
                        href={pageLink(item.id)}
                    >
                        <ProductCard product={item} />
                    </a>
                ))}

            </div>
        </section>
    );
}