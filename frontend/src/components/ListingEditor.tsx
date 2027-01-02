import { useEffect, useRef, useState, type FormEvent } from "react";
import { API_URL, productRequest } from "../services/api";
import type { Category, Product } from "../types/product";

type Props = {
    product?: Product;
    deleting?: boolean;
    close: () => void;
    done: (message: string) => void;
};

export default function ListingEditor({ product, deleting, close, done }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [retry, reload] = useState(0);

    useEffect(() => {
        dialog.current?.showModal();
        if (deleting) return;
        const controller = new AbortController();
        setError("");
        async function load() {
            const response = await fetch(API_URL + "/categories", { signal: controller.signal });
            if (!response.ok) throw Error();
            const result = await response.json();
            if (!result.success || !Array.isArray(result.data)) throw Error();
            if (!result.data.length) {
                setError("No categories available. Add a category in the database first.");
                return;
            }
            setCategories(result.data);
        }
        load().catch(() => {
            if (!controller.signal.aborted) setError("Could not load categories.");
        });
        return () => controller.abort();
    }, [deleting, retry]);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const form = new FormData(event.currentTarget);
        const value = (key: string) => String(form.get(key) ?? "").trim();
        const payload = deleting ? undefined : {
            name: value("name"), quantity: Number(value("quantity")),
            unit: value("unit"), price: Number(value("price")),
            categoryId: value("categoryId"), description: value("description"),
            ...(product && { status: value("status") }),
        };
        if (payload && (!payload.name || !payload.description || !payload.unit)) {
            setError("Enter a name, unit and description without blank fields.");
            return;
        }
        setBusy(true);
        setError("");
        try {
            const method = deleting ? "DELETE" : product ? "PUT" : "POST";
            const response = await productRequest(AbortSignal.timeout(15000), product?.id, method, payload);
            const result = await response.json();
            if (!response.ok || !result.success) {
                setError(result.error?.message || "Request failed. Check the listing and try again.");
                return;
            }
            done(deleting ? "Listing deleted." : product ? "Changes saved." : "Listing published.");
        } catch {
            setError("Could not confirm the change. Check your dashboard before retrying.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <dialog className="listing-editor" ref={dialog} aria-labelledby="listing-title"
            onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
            <form onSubmit={submit}>
                <h2 id="listing-title">{deleting ? "Delete listing?" : product ? "Edit listing" : "Add product"}</h2>
                {deleting ? <p>Delete “{product?.name}” permanently? This cannot be undone.</p> :
                    <fieldset disabled={busy}>
                        <label>Product name<input required name="name" defaultValue={product?.name} /></label>
                        <label>Category
                            <select key={categories.length} required name="categoryId" defaultValue={product?.categoryId || ""}>
                                <option value="">{categories.length ? "Choose a category" : "Waiting for categories"}</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </label>
                        <label>Quantity<input required name="quantity" type="number" min="1" max="2147483647" defaultValue={product?.quantity} /></label>
                        <label>Unit<input required name="unit" placeholder="kg, box, litre" defaultValue={product?.unit} /></label>
                        <label>Price per unit (MAD)<input required name="price" type="number" min="0" max="9999999999.99" step="0.01" defaultValue={product?.price} /></label>
                        {product && <label>Visibility<select name="status" defaultValue={product.status}>
                            <option value="LIVE">Live</option><option value="PRIVATE">Private</option><option value="SOLD">Sold</option>
                        </select></label>}
                        <label>Description<textarea required name="description" rows={3} defaultValue={product?.description} /></label>
                    </fieldset>}
                {error && <p role="alert">{error}</p>}
                <div className="listing-tools">
                    <button disabled={busy} type="button" onClick={close}>Cancel</button>
                    {error && !categories.length && !deleting ?
                        <button type="button" onClick={() => reload(n => n + 1)}>Retry</button> :
                        <button className={deleting ? "danger" : ""} disabled={busy || (!deleting && !categories.length)}>
                            {busy ? "Working…" : deleting ? "Confirm delete" : product ? "Save changes" : "Publish listing"}
                        </button>}
                </div>
            </form>
        </dialog>
    );
}
