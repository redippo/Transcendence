import { getAllProducts } from "./products.service.js";
import { getProductById } from "./products.service.js";
import { AppError } from "../../middlewares/errorHandler.js";

export async function getProducts(req, res)
{
    const Products = await getAllProducts();
    res.json({success:true, data: Products});
};

export async function getOneProduct(req, res)
{
    const id = Number(req.params.id);
    if (!Number.isInteger(id))
        throw new AppError("Invalid product id", 400, "BAD_REQUEST");
    const Product = await getProductById(id);
    if (!Product)
        throw new AppError("Product not found", 404, "NOT_FOUND");
    res.json({success:true, data:Product});
}