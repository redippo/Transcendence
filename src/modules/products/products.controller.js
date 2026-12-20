import { getAllProducts } from "./products.service.js";
import { getProductById } from "./products.service.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { createNewProduct , checkCategory} from "./products.service.js";
import { deleteProductById } from "./products.service.js";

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

export async function createProduct(req, res)
{
     if (!req.body)
        throw new AppError("Request body is required", 400, "BAD_REQUEST");
    const {name , quantity, unit , price, categoryId, description} = req.body;
    if (typeof name !== "string" || name.trim() === "")
        throw new AppError("name is required", 400, "BAD_REQUEST");
    if (!Number.isInteger(quantity) || quantity <= 0)
        throw new AppError("quantity must be a number above 0", 400, "BAD_REQUEST");
    if (typeof unit !== "string" || unit.trim() === "")
        throw new AppError("unit is required", 400, "BAD_REQUEST");
    if (typeof price !== "number" || price < 0)
        throw new AppError("price must be a number 0 ,or more",400 , "BAD_REQUEST");
    if (!Number.isInteger(categoryId))
        throw new AppError("categoryId must be a number",400 , "BAD_REQUEST");
    if (typeof description !== "string" || description.trim() === "")
        throw new AppError("description is required", 400 , "BAD_REQUEST");
    const category = await checkCategory(categoryId);
    if (!category)
        throw new AppError("Category not found", 404, "NOT_FOUND");
    const product = await createNewProduct({
        name : name,
        quantity : quantity,
        unit : unit,
        price: price,
        categoryId : categoryId,
        description : description,
        sellerOrgId: 1
     });
    res.status(201).json({success : true, data : product});
}

export async function deleteProduct(req, res)
{
    const id = Number(req.params.id);
    if (!Number.isInteger(id))
        throw new AppError("Invalid product id", 400, "BAD_REQUEST");
    const Product = await getProductById(id);
    if (!Product)
        throw new AppError("Product not found", 404, "NOT_FOUND");
    const deleted = await deleteProductById(id);
    res.status(200).json({success:true, data: deleted});
}