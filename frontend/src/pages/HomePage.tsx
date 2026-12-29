import {
    Link,
    Navigate,
    useLocation,
} from "react-router";

export default function HomePage() {
    const { search, hash } = useLocation();

    const params = new URLSearchParams(search);

    const id = params.get("product");

    // Support previous LEEFTS product links.

    if (
        id ||
        hash === "#stock" ||
        ["seller", "category", "city", "q"].some(
            key => params.has(key)
        )
    ) {
        params.delete("product");

        const path = id
            ? "/products/" + encodeURIComponent(id)
            : "/browse";

        return (
            <Navigate
                replace
                to={{
                    pathname: path,
                    search: params.toString(),
                }}
            />
        );
    }

    return (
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

                <Link className="cta" to="/browse">
                    Explore listings

                    <img
                        className="icon"
                        src="/assets/Arrow.svg"
                        alt=""
                    />
                </Link>
            </div>

            <div className="scene" />
        </section>
    );
}