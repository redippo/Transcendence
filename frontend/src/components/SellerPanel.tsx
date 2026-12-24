import { useRef, useState } from "react";
import type { Product } from "../types/product";

import "./SellerPanel.css";


type DraftProps = {
    label: string;
    text: string;
};


function DraftButton({ label, text }: DraftProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const field = useRef<HTMLTextAreaElement>(null);

    const [notice, setNotice] = useState("");

    async function copy() {
        const input = field.current;

        if (!input)
            return;

        if (!input.value.trim()) {
            input.focus();
            setNotice("Write a message first.");
            return;
        }

        try {
            await navigator.clipboard.writeText(
                input.value.trim()
            );

            setNotice(
                "Copied. Paste it into your messaging app."
            );
        }
        catch {
            input.focus();
            input.select();

            setNotice(
                "Copy the selected message manually."
            );
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={() => dialog.current?.showModal()}
            >
                {label}
            </button>

            <dialog
                ref={dialog}
                className="seller-dialog"
                aria-label={label}
                onClose={() => setNotice("")}
            >
                <form method="dialog">

                    <h3>{label}</h3>

                    <label>
                        Message draft

                        <textarea
                            ref={field}
                            rows={4}
                            defaultValue={text}
                            onChange={() => setNotice("")}
                        />
                    </label>

                    <p role="status">
                        {notice ||
                            "Copy this draft and send it outside LEEFTS."}
                    </p>

                    <div className="seller-buttons">

                        <button
                            type="button"
                            onClick={copy}
                        >
                            Copy message
                        </button>

                        <button type="submit">
                            Close
                        </button>

                    </div>

                </form>
            </dialog>
        </>
    );
}


export default function SellerPanel({
    product
}: {
    product: Product
}) {
    const seller = product.company;

    if (
        !seller?.name?.trim() ||
        seller.id !== product.companyId
    ) {
        return (
            <p className="seller-missing">
                Seller details unavailable.
            </p>
        );
    }

    return (
        <details className="seller-panel" open>

            <summary>

                <span>
                    <img
                        src="/assets/Store.svg"
                        alt=""
                    />
                </span>

                <strong>{seller.name}</strong>

                <img
                    src="/assets/Diagonal.svg"
                    alt=""
                />

            </summary>

            {seller.location?.trim() && (
                <p>{seller.location}</p>
            )}

            <div className="seller-box">

                <div className="seller-buttons">

                    <DraftButton
                        label="Contact seller"
                        text={`Hi ${seller.name}, is ${product.name} still available?`}
                    />

                    <DraftButton
                        label="Express interest"
                        text={`Hi ${seller.name}, I'm interested in ${product.name}. Can we discuss the price and collection time?`}
                    />

                </div>

                <p>
                    Agree on price and collection directly
                    with the seller. Drafts only.
                </p>

            </div>

        </details>
    );
}