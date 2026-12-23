import { useState } from "react";
import type { Product } from "../types/product";


interface ProductCardProps {
    product: Product;
}


export default function ProductCard({
    product,
}: ProductCardProps) {

    const [imageError, setImageError] = useState(false);

    return (
        <article className="product-card">

            {/* Product image */}

            <div className="product-image">

                {product.imageUrl && !imageError ? (

                    <img
                        className="product-real-image"
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        onError={() => setImageError(true)}
                    />

                ) : product.imageClass ? (

                    <div
                        className={`product-photo ${product.imageClass}`}
                        role="img"
                        aria-label={product.name}
                    />

                ) : (

                    <div className="product-placeholder">

                        <svg
                            width="42"
                            height="42"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect
                                x="3"
                                y="3"
                                width="18"
                                height="18"
                                rx="2"
                            />

                            <circle
                                cx="8.5"
                                cy="8.5"
                                r="1.5"
                            />

                            <path d="M21 15l-5-5L5 21" />
                        </svg>

                        <span>No image available</span>

                    </div>

                )}

            </div>


            {/* Product information */}

            <div className="product-content">

                {product.category && (

                    <small className="product-category">
                        {product.category.name}
                    </small>

                )}

                <h3 className="product-name">
                    {product.name}
                </h3>

                {product.company ? (

                    <p className="product-company">

                        {product.company.name}

                        {product.company.location && (
                            <> · {product.company.location}</>
                        )}

                    </p>

                ) : (

                    <p className="product-company">
                        {product.description}
                    </p>

                )}


                {/* Price and availability */}

                <div className="product-bottom">

                    <div className="product-price">

                        {product.price} MAD

                        <span>
                            / {product.unit}
                        </span>

                    </div>

                    <div className="product-availability">

                        <span className="availability-dot" />

                        {product.quantity} available

                    </div>

                </div>

            </div>

        </article>
    );
}