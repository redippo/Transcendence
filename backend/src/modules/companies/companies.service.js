import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { createSlug } from "../auth/slug.utils.js";

const PUBLIC_COMPANY_SELECT = {
    id: true,
    name: true,
    slug: true,
    description: true,
    location: true,
    createdAt: true,
};

const PRIVATE_COMPANY_SELECT = {
    ...PUBLIC_COMPANY_SELECT,
    email: true,
    updatedAt: true,
};

export async function listCompanies() {
    return prisma.company.findMany({
        select: PUBLIC_COMPANY_SELECT,
        orderBy: { createdAt: "desc" }, // Descending order
    });
}

export async function getCompanyBySlug(slug) {
    const company = await prisma.company.findUnique({
        where: { slug },
        select: PUBLIC_COMPANY_SELECT,
    });

    if (!company) {
        throw new AppError("Company not found", 404, "COMPANY_NOT_FOUND");
    }

    return company;
}

export async function updateMyCompany(companyId, { name, description, location }) {
    const data = {};

    if (name !== undefined) {
        const trimmedName = name.trim();
        data.name = trimmedName;

        const baseSlug = createSlug(trimmedName);
        let slug = baseSlug;
        const existing = await prisma.company.findFirst({
            where: { slug, NOT: { id: companyId } },
        });
        if (existing) {
            slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
        }
        data.slug = slug;
    }

    if (description !== undefined) {
        data.description = description ? description.trim() : null;
    }

    if (location !== undefined) {
        data.location = location ? location.trim() : null;
    }

    if (Object.keys(data).length === 0) {
        throw new AppError("No fields provided to update", 400, "EMPTY_UPDATE");
    }

    return prisma.company.update({
        where: { id: companyId },
        data,
        select: PRIVATE_COMPANY_SELECT,
    });
}

export async function deleteMyCompany(companyId) {
    await prisma.company.delete({
        where: { id: companyId },
    });
}