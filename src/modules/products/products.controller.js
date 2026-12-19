import { getAllProducts } from "./products.service.js";

export async function getProducts(req, res)
{
    const Products = await getAllProducts();
    res.json({success:true, data: Products});
};