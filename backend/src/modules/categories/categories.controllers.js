import { getAllCategories } from "./categories.service";

export async function getCategories(req, res)
{
    const categories = await getAllCategories();
    res.json({success:true, data: categories});
}