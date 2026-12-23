import type { Product } from "../types/product";

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({
    product,
}: ProductCardProps) {
    return (
        <article className="product-card">

            {/* Product image */}
            <div
                className="product-image"
                role="img"
                aria-label={product.name}
            >
                <div
                    className={`product-photo ${product.imageClass}`}
                />
            </div>

            {/* Product information */}
            <div className="product-content">

                <small className="product-category">
                    {product.category.name}
                </small>

                <h3 className="product-name">
                    {product.name}
                </h3>

                <p className="product-company">
                    {product.company.name}

                    {product.company.location && (
                        <> · {product.company.location}</>
                    )}
                </p>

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