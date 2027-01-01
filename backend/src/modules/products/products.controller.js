import { getAllProducts } from "./products.service.js";
import { getProductById } from "./products.service.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { createNewProduct , checkCategory} from "./products.service.js";
import { deleteProductById , updateOneProduct} from "./products.service.js";
import { createProductImage } from "./products.service.js";
import { getAllCompanyProducts } from "./products.service.js";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getProducts(req, res)
{
    const categoryId = req.query.category;
    if (categoryId !== undefined && !uuidPattern.test(categoryId))
        throw new AppError("Invalid category id", 400, "BAD_REQUEST");
    let minPrice;
    let maxPrice;
    if (req.query.minPrice !== undefined)
    {
        minPrice = Number(req.query.minPrice);
        if (req.query.minPrice === "" || !Number.isFinite(minPrice) || minPrice < 0)
            throw new AppError("minPrice must be a number, 0 or more", 400, "BAD_REQUEST");
    }
    if (req.query.maxPrice !== undefined)
    {
        maxPrice = Number(req.query.maxPrice);
        if (req.query.maxPrice === "" || !Number.isFinite(maxPrice) || maxPrice < 0)
            throw new AppError("maxPrice must be a number, 0 or more", 400, "BAD_REQUEST");
    }
    const Products = await getAllProducts({
        categoryId : categoryId ,
        minPrice : minPrice ,
        maxPrice : maxPrice
    });
    res.json({success:true, data: Products});
};

export async function getOneProduct(req, res)
{
    const id = req.params.id;
    const CompanyId = req.companyId;
    if (!uuidPattern.test(id))
        throw new AppError("Invalid product id", 400, "BAD_REQUEST");
    const Product = await getProductById(id);
    if (!Product || (CompanyId !== Product.companyId && Product.status != "LIVE"))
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
    if (typeof categoryId !== "string" || !uuidPattern.test(categoryId))
        throw new AppError("categoryId must be a valid id",400 , "BAD_REQUEST");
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
        companyId : req.companyId
     });
    res.status(201).json({success : true, data : product});
}

export async function deleteProduct(req, res)
{
    const id = req.params.id;
    if (!uuidPattern.test(id))
        throw new AppError("Invalid product id", 400, "BAD_REQUEST");
    const Product = await getProductById(id);
    if (!Product)
        throw new AppError("Product not found", 404, "NOT_FOUND");
    if (Product.companyId !== req.companyId)
        throw new AppError("You do not own this product", 403, "FORBIDDEN");
    const deleted = await deleteProductById(id);
    res.status(200).json({success:true, data: deleted});
}

export async function updateProduct(req, res)
{
    const id = req.params.id;
    if (!uuidPattern.test(id))
        throw new AppError("Invalid product id", 400, "BAD_REQUEST");
    if (!req.body)
        throw new AppError("Request body is required", 400, "BAD_REQUEST");

    const product = await getProductById(id);
    if (!product)
        throw new AppError("Product not found", 404, "NOT_FOUND");
    if (product.companyId !== req.companyId)
        throw new AppError("You do not own this product", 403, "FORBIDDEN");
    const { name, description, quantity, unit, price, categoryId , status } = req.body;
    const data = {};

    if (name !== undefined) {
        if (typeof name !== "string" || name.trim() === "")
            throw new AppError("name must be a non-empty text", 400, "BAD_REQUEST");
        data.name = name;
    }
    if (description !== undefined) {
        if (typeof description !== "string" || description.trim() === "")
            throw new AppError("description must be a non-empty text", 400, "BAD_REQUEST");
        data.description = description;
    }
    if (unit !== undefined) {
        if (typeof unit !== "string" || unit.trim() === "")
            throw new AppError("unit must be a non-empty text", 400, "BAD_REQUEST");
        data.unit = unit;
    }
    if (quantity !== undefined) {
        if (!Number.isInteger(quantity) || quantity <= 0)
            throw new AppError("quantity must be a whole number above 0", 400, "BAD_REQUEST");
        data.quantity = quantity;
    }
    if (price !== undefined) {
        if (typeof price !== "number" || price < 0)
            throw new AppError("price must be a number, 0 or more", 400, "BAD_REQUEST");
        data.price = price;
    }
    if (categoryId !== undefined) {
        if (typeof categoryId !== "string" || !uuidPattern.test(categoryId))
            throw new AppError("categoryId must be a valid id", 400, "BAD_REQUEST");
        const category = await checkCategory(categoryId);
        if (!category)
            throw new AppError("Category not found", 404, "NOT_FOUND");
        data.categoryId = categoryId;
    }
    const allowedStatuses = ["LIVE", "PRIVATE", "SOLD"];
    if (status !== undefined)
    {
        if (!allowedStatuses.includes(status))
                throw new AppError("status must be LIVE, PRIVATE or SOLD", 400, "BAD_REQUEST");
        data.status = status;
    }

    if (Object.keys(data).length === 0)
        throw new AppError("Nothing to update", 400, "BAD_REQUEST");

    const updated = await updateOneProduct(id, data);
    res.status(200).json({ success: true, data: updated });
}

export async function addProductImage(req, res)
{
    const id = req.params.id;
    if (!uuidPattern.test(id))
        throw new AppError("Invalid product id", 400, "BAD_REQUEST");
    if (!req.body)
        throw new AppError("Request body is required", 400, "BAD_REQUEST");
    const product = await getProductById(id);
    if (!product)
        throw new AppError("Product not found", 404, "NOT_FOUND");
    if (product.companyId !== req.companyId)
        throw new AppError("You do not own this product", 403, "FORBIDDEN");
    const {url} = req.body;
    if (typeof url !== "string" || !/^https?:\/\//i.test(url))
        throw new AppError("url must be a link starting with http:// or https://", 400, "BAD_REQUEST");
    const image = await createProductImage({ url: url, productId: id });
    res.status(201).json({success: true, data: image});
}

export async function getCompanyProducts(req, res)
{
    const CompanyId = req.companyId;
    const Products = await getAllCompanyProducts(CompanyId);
    res.json({success:true, data: Products});
}