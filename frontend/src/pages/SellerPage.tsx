import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowUpRight, Package, Store } from "lucide-react";

import ListingEditor from "../components/ListingEditor";
import Stock from "../components/Stock";

import { getCompany } from "../services/companyService";
import { getProducts } from "../services/productService";

import type { Product } from "../types/product";

import "../styles/seller.css";


async function loadSeller(signal: AbortSignal) {
    const [company, products] = await Promise.all([
        getCompany(signal),
        getProducts(signal, true),
    ]);

    const listings = products.filter(
        p => p.companyId === company.id
    );

    return { company, listings };
}


export default function SellerPage() {
    const [notice, setNotice] = useState("");
    const [revision, refresh] = useState(0);
    const [editor, setEditor] = useState<{ product?: Product; deleting?: boolean }>();
    const navigate = useNavigate();
    return (
      <>
        {notice && <p role="status">{notice}</p>}
        {editor && <ListingEditor {...editor} close={() => setEditor(undefined)}
            done={message => {
                setEditor(undefined);
                setNotice(message);
                navigate("/seller", { replace: true });
                refresh(n => n + 1);
            }} />}
        <Stock key={revision} load={loadSeller}>
            {({ company, listings }) => (

                <div className="seller-dashboard">

                    <div className="seller-heading">
                        <div>
                            <p>
                                <Store size={15} aria-hidden />
                                {company.name}
                            </p>

                            <h1>Seller dashboard</h1>
                        </div>

                        <Link
                            to={
                                "/companies/" +
                                encodeURIComponent(company.slug)
                            }
                        >
                            View public profile
                            <ArrowUpRight size={16} aria-hidden />
                        </Link>
                    </div>

                    <div className="listing-tools">
                        <button onClick={() => setEditor({})}>+ Add product</button>
                    </div>
                    <Listings products={listings} edit={(product, deleting) => setEditor({product, deleting})} />

                </div>

            )}
        </Stock>
      </>
    );
}


function stockLevel(quantity: number) {
    if (quantity === 0)
        return "out";

    return quantity <= 5 ? "low" : "in";
}


type Edit = (product: Product, deleting?: boolean) => void;

function Listings({ products, edit }: { products: Product[]; edit: Edit }) {
    const { search, state } = useLocation();

    const navigate = useNavigate();

    const filters = [
        {
            id: "all",
            label: "All listings",
            items: products,
        },
        {
            id: "low",
            label: "1–5 left",
            items: products.filter(
                p => stockLevel(p.quantity) === "low"
            ),
        },
        {
            id: "out",
            label: "Out of stock",
            items: products.filter(
                p => stockLevel(p.quantity) === "out"
            ),
        },
    ];

    const active =
        filters.find(f => f.id === state?.sellerFilter)
        ?? filters[0];

    return (
        <>
            <div
                className="seller-metrics"
                role="group"
                aria-label="Filter listings"
            >
                {filters.map(f => (

                    <button
                        key={f.id}
                        type="button"
                        aria-pressed={active === f}
                        onClick={() => navigate(
                            { search },
                            {
                                replace: true,
                                state: {
                                    sellerFilter: f.id,
                                },
                            }
                        )}
                    >
                        <span data-level={f.id}>
                            {f.label}
                        </span>

                        <strong>
                            {f.items.length}
                        </strong>
                    </button>

                ))}
            </div>

            <h2 aria-live="polite">
                Your listings ({active.items.length})
            </h2>

            {active.items.length === 0 ? (

                <p className="seller-empty">
                    {products.length === 0
                        ? "Your company has no listings yet."
                        : "No listings match this filter. Select All listings to see everything."}
                </p>

            ) : (

                <ul className="seller-listings">
                    {active.items.map(p => (
                        <Listing
                            key={p.id}
                            product={p}
                            filter={active.id} edit={edit}
                        />
                    ))}
                </ul>

            )}
        </>
    );
}


function Listing({
    product: p,
    filter, edit,
}: {
    product: Product;
    filter: string;
    edit: Edit;
}) {
    const { search } = useLocation();

    const [broken, setBroken] = useState(false);

    const level = stockLevel(p.quantity);

    const labels = {
        in: "In stock",
        low: "Low stock",
        out: "Out of stock",
    };

    return (
        <li className="seller-row">

            <div className="seller-photo">
                {p.imageUrl && !broken ? (

                    <img
                        src={p.imageUrl}
                        alt=""
                        loading="lazy"
                        onError={() => setBroken(true)}
                    />

                ) : (

                    <Package aria-hidden />

                )}
            </div>

            <div>
                <h3>{p.name}</h3>
                <p>{p.status} · {p.quantity} {p.unit}</p>
            </div>

            <div className="seller-price">
                <strong>{p.price} MAD</strong>
                <p>per {p.unit}</p>
            </div>

            <span
                className="seller-badge"
                data-level={level}
            >
                {labels[level]}
            </span>

            <div className="listing-tools">
            <button onClick={() => edit(p)}>Edit</button>
            <button className="danger" onClick={() => edit(p, true)}>Delete</button>
            {p.status === "LIVE" && p.quantity > 0 && (
                <Link
                    to={
                        "/products/" +
                        encodeURIComponent(p.id) +
                        search
                    }
                    state={{ sellerFilter: filter }}
                    aria-label={"View listing for " + p.name}
                >
                    View listing
                    <ArrowUpRight size={15} aria-hidden />
                </Link>
            )}
            </div>
        </li>
    );
}