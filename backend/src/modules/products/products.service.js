import prisma from "../../config/prisma.js"

export async function getAllProducts(filters)
{
    const where = {status : "LIVE"};
    if (filters.categoryId !== undefined)
        where.categoryId = filters.categoryId;
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined)
        where.price = {lte : filters.maxPrice, gte: filters.minPrice};
    return prisma.product.findMany({where: where});
};

export async function getProductById(id)
{
    return (prisma.product.findUnique({where : {id : id}, 
                                        include :  {category : true, images : true}}));
}

export async function createNewProduct(data)
{
    return (prisma.product.create({data : data}));
}

export async function checkCategory(categoryId)
{
    return (prisma.category.findUnique({ where: { id: categoryId } }));
}

export async function deleteProductById(id)
{
    return (prisma.product.delete({where : {id : id}}));
}

export async function updateOneProduct(id, data)
{
    return prisma.product.update({ where: { id: id }, data: data });
}

export async function createProductImage(data)
{
    return (prisma.productImage.create({data : data}));
}

export async function getAllCompanyProducts(CompanyId)
{
    return (prisma.product.findMany({where: {companyId : CompanyId}}))
}