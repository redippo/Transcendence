import { useEffect, useState } from "react";
import type { Product } from "../types/product";
import SellerPanel from "./SellerPanel";

interface ProductDetailsProps {
    product: Product;
}


export default function ProductDetails({
    product,
}: ProductDetailsProps) {

    useEffect(() => {
    document.title = product.name + " · LEEFTS";
    }, [product.name]);

    const photos = product.images ?? [];

    const [index, setIndex] = useState(0);

    const [failed, setFailed] = useState(false);

    const photo = photos[index];


    function move(step: number) {

        setIndex(
            current =>
                (current + step + photos.length)
                % photos.length
        );

        setFailed(false);
    }


    return (
        <article className="details">

            {/* ================= GALLERY ================= */}

            <div>

                <div className="details-photo">

                    {photo && !failed ? (

                        <img
                            src={photo.url}
                            alt={product.name}
                            onError={() => setFailed(true)}
                        />

                    ) : (

                        <span>
                            No image available
                        </span>

                    )}

                </div>


                {/* Gallery navigation */}

                {photos.length > 1 && (

                    <div className="details-controls">

                        <button
                            type="button"
                            onClick={() => move(-1)}
                        >
                            ← Previous
                        </button>

                        <span aria-live="polite">
                            {index + 1} / {photos.length}
                        </span>

                        <button
                            type="button"
                            onClick={() => move(1)}
                        >
                            Next →
                        </button>

                    </div>

                )}

            </div>


            {/* ============== PRODUCT INFORMATION ============== */}

            <div className="details-info">

                {product.category && (

                    <small>
                        {product.category.name}
                    </small>

                )}

                <h1>
                    {product.name}
                </h1>


                {/* Price */}

                <div className="product-price">

                    {product.price} MAD

                    <span>
                        / {product.unit}
                    </span>

                </div>


                {/* Availability */}

                <div className="product-availability">

                    <span className="availability-dot" />

                    {product.quantity} available

                </div>


                {/* Description */}

                <h2>About this product</h2>

                <p>
                    {product.description}
                </p>
                
                <SellerPanel
                    key={product.id}
                    product={product}
                />


                {/* Company information */}

                {product.company && (

                    <>
                        <h2>Sold by</h2>

                        <strong>
                            {product.company.name}
                        </strong>

                        {product.company.location && (

                            <p>
                                {product.company.location}
                            </p>

                        )}

                    </>

                )}

            </div>

        </article>
    );
}