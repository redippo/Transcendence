import { useEffect, useState } from "react";

import ProductCard from "./components/ProductCard";
import { getProducts } from "./services/productService";

import type { Product } from "./types/product";


interface IconProps {
    name: string;
}


function Icon({ name }: IconProps) {
    return (
        <img
            className="icon"
            src={`/assets/${name}.svg`}
            alt=""
        />
    );
}


export default function App() {

    /* ================= STATE ================= */

    const [products, setProducts] = useState<Product[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const [retryCount, setRetryCount] = useState(0);


    /* ================= FETCH DATA ================= */

    useEffect(() => {

        const controller = new AbortController();

        let active = true;

        const timeout = window.setTimeout(() => {
            controller.abort();
        }, 12000);

        async function loadProducts() {

            try {

                setLoading(true);
                setError(null);

                const data = await getProducts(
                    controller.signal
                );

                if (active) {
                    setProducts(data);
                }

            } catch (err) {

                if (!active) return;

                console.error("Products request failed:", err);

                if (controller.signal.aborted) {
                    setError("The server took too long to respond.");
                } else {
                    setError(
                        "Unable to load products. Please try again."
                    );
                }

            } finally {

                window.clearTimeout(timeout);

                if (active) {
                    setLoading(false);
                }
            }
        }

        loadProducts();

        return () => {
            active = false;
            window.clearTimeout(timeout);
            controller.abort();
        };

    }, [retryCount]);


    /* ================= FILTER PRODUCTS ================= */

    const availableProducts = products.filter(
        (product) =>
            product.status === "LIVE" &&
            product.quantity > 0
    );


    return (
        <>
            {/* ================= HEADER ================= */}

            <header>

                <a
                    className="brand"
                    href="/"
                    aria-label="LEEFTS home"
                >
                    <img src="/assets/Group.svg" alt="" />
                    <img src="/assets/Group1.svg" alt="" />
                </a>

                <a href="#stock">
                    Explore listings ↗
                </a>

            </header>


            <main>

                {/* ================= HERO ================= */}

                <section className="hero">

                    <div>

                        <small>
                            • The surplus stock marketplace
                        </small>

                        <h1>
                            Good stock.
                            <br />
                            <em>Better together.</em>
                        </h1>

                        <p>
                            Find surplus stock from local companies,
                            or give your own inventory a second life.
                            Connect directly and work out the details
                            together.
                        </p>

                        <a className="cta" href="#stock">

                            Explore listings

                            <Icon name="Arrow" />

                        </a>

                    </div>

                    <div className="scene">

                        <span>

                            <Icon name="Pin" />

                            Tétouan · Martil · M’diq

                        </span>

                    </div>

                </section>


                {/* ================= MARKETPLACE ================= */}

                <section id="stock">

                    <div className="heading">

                        <div>

                            <small>
                                The local marketplace
                            </small>

                            <h2>
                                A look at what’s in stock
                            </h2>

                        </div>

                        {!loading && !error && (

                            <span aria-live="polite">

                                {availableProducts.length}
                                {" "}
                                {availableProducts.length === 1
                                    ? "listing"
                                    : "listings"}

                            </span>

                        )}

                    </div>


                    {/* ================= LOADING ================= */}

                    {loading ? (

                        <div
                            className="loading-state"
                            role="status"
                        >

                            <div className="spinner" />

                            <p>Loading products...</p>

                        </div>


                    ) : error ? (

                        /* ================= ERROR ================= */

                        <div
                            className="error-state"
                            role="alert"
                        >

                            <h3>Something went wrong</h3>

                            <p>{error}</p>

                            <button
                                className="retry-button"
                                onClick={() =>
                                    setRetryCount(
                                        (previous) => previous + 1
                                    )
                                }
                            >
                                Try again
                            </button>

                        </div>


                    ) : availableProducts.length === 0 ? (

                        /* ================= EMPTY ================= */

                        <div className="empty-state">

                            <h3>No products available</h3>

                            <p>
                                Check back later for new listings.
                            </p>

                        </div>


                    ) : (

                        /* ================= PRODUCTS ================= */

                        <div className="product-grid">

                            {availableProducts.map((product) => (

                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />

                            ))}

                        </div>

                    )}

                </section>

            </main>


            {/* ================= FOOTER ================= */}

            <footer>
                LEEFTS · Giving surplus stock a second life.
            </footer>

        </>
    );
}