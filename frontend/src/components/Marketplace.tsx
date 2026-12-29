import { useRef, useState, useSyncExternalStore } from "react";
import type { Product } from "../types/product";
import ProductCard from "./ProductCard";
import "./Marketplace.css";
import {
    Link,
    useSearchParams,
} from "react-router";

type Props = {
    products: Product[];
};

const narrow = window.matchMedia("(max-width: 560px)");

function subscribe(refresh: () => void) {
  narrow.addEventListener("change", refresh);
  return () => narrow.removeEventListener("change", refresh);
}

const empty = { q: "", category: "", city: "", seller: "" };
type Filters = typeof empty;

function readFilters(
    params: URLSearchParams
): Filters {
    return {
        q: params.get("q") ?? "",
        category: params.get("category") ?? "",
        city: clean(params.get("city") ?? ""),
        seller: params.get("seller") ?? "",
    };
}

function clean(value = "") {
  return value.normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/['’]/g, "").toLowerCase().trim();
}

function search(products: Product[], f: Filters) {
  const query = clean(f.q);
  const words = query.split(/\s+/);
  const city = clean(f.city);
  return products.filter(p => {
    if (f.seller && p.companyId !== f.seller) return false;
    if (f.category && p.categoryId !== f.category) return false;
    if (city && clean(p.company?.location ?? "") !== city) return false;
    if (!query) return true;

    const text = clean([
      p.name, p.description, p.category?.name,
      p.company?.name, p.company?.location,
    ].join(" "));

    return words.every(word => text.includes(word));
  });
}

function count(n: number) {
  return n + (n === 1 ? " listing" : " listings");
}

export default function Marketplace({
    products,
}: Props) {
    const compact = useSyncExternalStore(
        subscribe,
        () => narrow.matches
    );

    const [params, setParams] = useSearchParams();

    const filters = readFilters(params);

    const [draft, setDraft] =
        useState<Filters | null>(null);

    const drawer = useRef<HTMLDialogElement>(null);

    function apply(next: Filters) {
        const updated = new URLSearchParams(params);

        for (const [key, value] of Object.entries(next)) {
            if (value) {
                updated.set(key, value);
            } else {
                updated.delete(key);
            }
        }

        setParams(updated, {
            replace: true,
        });
    }
  const categories = new Map<string, string>();
  const cities = new Map<string, string>();

  for (const p of products) {
    const name = p.category?.name.trim();
    const city = p.company?.location?.trim();
    if (name) categories.set(p.categoryId, name);
    if (city && !cities.has(clean(city))) cities.set(clean(city), city);
  }

  const hasOptions = categories.size > 0 || cities.size > 0;
  const results = search(products, filters);
  const seller = products.find(p => p.companyId === filters.seller)?.company;

  function select(
    key: "category" | "city",
    values: Filters,
    change: (next: Filters) => void
  ) {
    const options = key === "category" ? categories : cities;
    const sorted = [...options].sort((a, b) => a[1].localeCompare(b[1]));

    return (
      <label>
        {key === "category" ? "Category" : "City"}
        <select
          disabled={!options.size && !values[key]}
          value={values[key]}
          onChange={e => change({ ...values, [key]: e.target.value })}
        >
          <option value="">
            {key === "category" ? "All categories" : "All cities"}
          </option>
          {values[key] && !options.has(values[key]) && (
            <option value={values[key]}>Unavailable</option>
          )}
          {sorted.map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </label>
    );
  }

  const tags: [keyof Filters, string][] = [
    ["seller", seller?.name ?? "Selected seller"],
    ["category", categories.get(filters.category) ?? "Category"],
    ["city", cities.get(filters.city) ?? filters.city],
    ["q", filters.q],
  ];

  if (!products.length) {
    return <div className="empty-state"><h3>No products available</h3></div>;
  }

  return (
    <>
      <div className="heading">
        <div>
          <small>{filters.seller ? "Seller listings" : "The local marketplace"}</small>
          <h2>{filters.seller ? seller?.name || "This seller’s stock" : "A look at what’s in stock"}</h2>
        </div>
        <span role="status">{count(results.length)}</span>
      </div>

      <div className="market-tools" role="search">
        <div className="market-bar">
          <input
            type="search"
            aria-label="Search listings"
            placeholder={compact ? "Search" : "Search products, companies, or keywords"}
            value={filters.q}
            onChange={e => apply({ ...filters, q: e.target.value })}
          />
          {select("category", filters, apply)}
          {select("city", filters, apply)}

          <button type="button" className="filter-open" disabled={!hasOptions} onClick={() => {
            setDraft(filters);
            drawer.current?.showModal();
          }}>
            <img src="/assets/Filter.svg" alt="" /> Filters
          </button>
        </div>

        <dialog ref={drawer} aria-label="Filters" className="filter-drawer" onClose={() => setDraft(null)}>
          <form method="dialog" onSubmit={() => apply(draft ?? filters)}>
            <div>
              <h3>Filters</h3>
              <button type="button" aria-label="Close filters"
                onClick={() => drawer.current?.close()}>
                <img src="/assets/Close.svg" alt="" />
              </button>
            </div>
            {select("category", draft ?? filters, setDraft)}
            {select("city", draft ?? filters, setDraft)}
            <div className="filter-actions">
              <button type="button" onClick={() => setDraft(empty)}>
                Clear filters
              </button>
              <button type="submit">Show {count(draft ? search(products, draft).length : results.length)}</button>
            </div>
          </form>
        </dialog>

        <div className="filter-tags">
          {tags.map(([key, text]) => filters[key] && (
            <button key={key} type="button" aria-label={`Remove ${text}`}
              onClick={() => apply({ ...filters, [key]: "" })}>
              <span>{text}</span><img src="/assets/Close.svg" alt="" />
            </button>
          ))}
        </div>
      </div>

      {results.length ? (
      <div className="product-grid">
          {results.map(p => (
              <Link
                  className="product-link"
                  key={p.id}
                  to={{
                      pathname:
                          "/products/" + encodeURIComponent(p.id),

                      search: params.toString(),
                  }}
              >
                  <ProductCard product={p} />
              </Link>
          ))}
      </div>
      ) : (
        <div className="empty-state">
          <h3>No matching listings</h3>
          <button className="retry-button" onClick={() => apply(empty)}>
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}

