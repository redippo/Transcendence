import prisma from "../../config/prisma.js"

export async function getAllProducts()
{
    return prisma.product.findMany();
};

export async function getProductById(id)
{
    return (prisma.product.findUnique({where : {id : id}, 
                                        include :  {category : true, images : true}}));
}