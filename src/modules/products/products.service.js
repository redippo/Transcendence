import prisma from "../../config/prisma.js"

export async function getAllProducts()
{
    return prisma.product.findMany();
};