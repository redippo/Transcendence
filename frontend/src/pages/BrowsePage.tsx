import Marketplace from "../components/Marketplace";

import Stock from "../components/Stock";

import { getProducts } from "../services/productService";

export default function BrowsePage() {
    return (
        <Stock load={getProducts}>
            {items => (
                <Marketplace
                    products={items.filter(
                        product =>
                            product.status === "LIVE" &&
                            product.quantity > 0
                    )}
                />
            )}
        </Stock>
    );
}