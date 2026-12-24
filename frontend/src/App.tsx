import { useEffect, useState } from "react";

import ProductCard from "./components/ProductCard";
import ProductDetails from "./components/ProductDetails";

import {
    getProducts,
    getProductById,
} from "./services/productService";

import type { Product } from "./types/product";

import SimilarProducts from "./components/SimilarProducts";


/* ========================================================= */
/*                       URL NAVIGATION                      */
/* ========================================================= */

const productId = new URLSearchParams(
    window.location.search
).get("product");


function pageLink(id?: string) {

    const url = new URL(window.location.href);

    if (id) {
        url.searchParams.set("product", id);
    } else {
        url.searchParams.delete("product");
    }

    url.hash = id ? "" : "stock";

    return url.href;
}


/* ========================================================= */
/*                         PAGE STATE                        */
/* ========================================================= */

type View =
    | { kind: "loading" }
    | { kind: "error" }
    | { kind: "detail"; product: Product | null }
    | { kind: "list"; products: Product[] };


/* ========================================================= */
/*                        APPLICATION                        */
/* ========================================================= */

export default function App() {

    const [view, setView] = useState<View>({
        kind: "loading",
    });

    const [attempt, setAttempt] = useState(0);


    /* ================= FETCH DATA ================= */

    useEffect(() => {

        const controller = new AbortController();

        const timer = window.setTimeout(
            () => controller.abort(),
            12000
        );

        let active = true;


        async function load() {

            setView({ kind: "loading" });

            try {

                if (productId !== null) {

                    const product = await getProductById(
                        productId,
                        controller.signal
                    );

                    if (active) {
                        setView({
                            kind: "detail",
                            product,
                        });
                    }

                } else {

                    const items = await getProducts(
                        controller.signal
                    );

                    const products = items.filter(
                        product =>
                            product.status === "LIVE" &&
                            product.quantity > 0
                    );

                    if (active) {
                        setView({
                            kind: "list",
                            products,
                        });
                    }
                }

            } catch (error) {

                if (active) {

                    console.error(error);

                    setView({
                        kind: "error",
                    });
                }

            } finally {

                window.clearTimeout(timer);
            }
        }


        load();


        return () => {

            active = false;

            window.clearTimeout(timer);

            controller.abort();
        };

    }, [attempt]);


    /* ================= BROWSER TITLE ================= */

    useEffect(() => {

        document.title =
            view.kind === "detail"
                ? (view.product?.name ?? "Listing unavailable")
                    + " · LEEFTS"
                : "LEEFTS · Surplus marketplace";


        if (
            view.kind === "list" &&
            window.location.hash === "#stock"
        ) {
            document
                .getElementById("stock")
                ?.scrollIntoView();
        }

    }, [view]);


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

                <a href={pageLink()}>

                    {productId === null
                        ? "Explore listings ↗"
                        : "← Back to marketplace"}

                </a>

            </header>


            <main>

                {/* ================= HERO ================= */}

                {productId === null && (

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

                                <img
                                    className="icon"
                                    src="/assets/Arrow.svg"
                                    alt=""
                                />

                            </a>

                        </div>

                        <div className="scene" />

                    </section>

                )}


                {/* ================= CONTENT ================= */}

                <section id="stock">


                    {/* Loading */}

                    {view.kind === "loading" && (

                        <div
                            className="loading-state"
                            role="status"
                        >

                            <div className="spinner" />

                            Loading...

                        </div>

                    )}


                    {/* Error */}

                    {view.kind === "error" && (

                        <div
                            className="error-state"
                            role="alert"
                        >

                            <h2>Couldn't load this page</h2>

                            <button
                                className="retry-button"
                                onClick={() =>
                                    setAttempt(n => n + 1)
                                }
                            >
                                Try again
                            </button>

                        </div>

                    )}


                    {/* Product details */}

                    {view.kind === "detail" && (

                        view.product ? (

                                                    <>
                        <ProductDetails product={view.product} />

                        <SimilarProducts
                            key={view.product.id}
                            product={view.product}
                            pageLink={pageLink}
                        />
                    </>

                        ) : (

                            <div className="empty-state">

                                <h1>Listing unavailable</h1>

                                <a
                                    className="cta"
                                    href={pageLink()}
                                >
                                    Browse available stock
                                </a>

                            </div>

                        )

                    )}


                    {/* Marketplace */}

                    {view.kind === "list" && (

                        <>

                            <div className="heading">

                                <div>

                                    <small>
                                        The local marketplace
                                    </small>

                                    <h2>
                                        A look at what’s in stock
                                    </h2>

                                </div>

                                <span>

                                    {view.products.length}

                                    {" "}

                                    {view.products.length === 1
                                        ? "listing"
                                        : "listings"}

                                </span>

                            </div>


                            {view.products.length === 0 ? (

                                <div className="empty-state">

                                    <h3>
                                        No products available
                                    </h3>

                                </div>

                            ) : (

                                <div className="product-grid">

                                    {view.products.map(product => (

                                        <a
                                            key={product.id}
                                            className="product-link"
                                            href={pageLink(product.id)}
                                            aria-label={product.name}
                                        >

                                            <ProductCard
                                                product={product}
                                            />

                                        </a>

                                    ))}

                                </div>

                            )}

                        </>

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