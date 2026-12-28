
import Marketplace from "./components/Marketplace";
import ProductDetails from "./components/ProductDetails";

import {
    getProducts,
    getProductById,
} from "./services/productService";

import type { Product } from "./types/product";

import SimilarProducts from "./components/SimilarProducts";

import {
    useEffect,
    useState,
    useReducer,
} from "react";

import AccountForm from "./components/AccountForm";

import {
    session,
    isSignedIn,
    signOut,
} from "./services/api";


/* ========================================================= */
/*                       URL NAVIGATION                      */
/* ========================================================= */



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
    const [page, refresh] = useReducer(
        (n: number) => n + 1,
        0
    );

    useEffect(() => {
        function follow(event: MouseEvent) {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            const link =
                event.target instanceof Element
                    ? event.target.closest("a")
                    : null;

            if (
                !link ||
                link.target ||
                link.hasAttribute("download") ||
                link.origin !== location.origin ||
                link.pathname !== location.pathname ||
                link.getAttribute("href")?.startsWith("#")
            ) {
                return;
            }

            event.preventDefault();

            history.pushState(null, "", link.href);

            window.scrollTo(0, 0);

            refresh();
        }

        session.addEventListener("change", refresh);

        window.addEventListener("popstate", refresh);

        document.addEventListener("click", follow);

        return () => {
            session.removeEventListener("change", refresh);

            window.removeEventListener("popstate", refresh);

            document.removeEventListener("click", follow);
        };
    }, []);

    return <Page key={page} />;
}

function Page() {
    const productId = new URLSearchParams(
        window.location.search
    ).get("product");

    const signedIn = isSignedIn();

    const [view, setView] = useState<View>({
        kind: "loading",
    });

    const [attempt, setAttempt] = useState(0);


    /* ================= FETCH DATA ================= */

        useEffect(() => {
        if (!signedIn) {
            return;
        }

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

}, [attempt, signedIn, productId]);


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

                <a href={productId === null ? "#stock" : pageLink()}>

                    {productId === null
                        ? "Explore listings ↗"
                        : "← Back to marketplace"}

                </a>

                {signedIn && (
                <button
                    type="button"
                    className="sign-out"
                    onClick={signOut}
                >
                    Sign out
                </button>
                )}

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


                    {!signedIn && <AccountForm />}

                    {signedIn && view.kind === "loading" && (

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
                        <Marketplace
                            products={view.products}
                            pageLink={pageLink}
                        />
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