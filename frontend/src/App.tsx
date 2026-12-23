import ProductCard from "./components/ProductCard";
import { products } from "./data/products";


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
                    </div>

                </section>


                {/* ============== MARKETPLACE ============== */}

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

                        <span>
                            {availableProducts.length}
                            {" "}
                            {availableProducts.length === 1
                                ? "listing"
                                : "listings"}
                        </span>

                    </div>


                    {/* Product grid */}

                    {availableProducts.length > 0 ? (

                        <div className="product-grid">

                            {availableProducts.map((product) => (

                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />

                            ))}

                        </div>

                    ) : (

                        <div className="empty-state">
                            <h3>No products available</h3>

                            <p>
                                Check back later for new listings.
                            </p>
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