import crypto from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma  from "../../config/prisma.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { createSlug } from "./slug.utils.js";

const SALT_ROUNDS = 12;

function signCompanyToken(companyId) {
    const secret = process.env.JWT_SECRET;
    if (!secret)
        throw new AppError("JWT secret is not configured", 500, "CONFIG_ERROR");

    const jti = crypto.randomUUID();
    const token = jwt.sign(
        { companyId, jti },
        secret,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d"},
    );

    return { token, jti };
}

export async function registerCompany({ name, email, password, description, location }) {
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.company.findUnique({
        where: { email: normalizedEmail },
    });

    if (existing) {
        throw new AppError("A company with this email already exists", 409, "EMAIL_TAKEN");
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const baseSlug = createSlug(name);
    let slug = baseSlug;
    let counter = 1;

    while (await prisma.company.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }

    const company = await prisma.company.create({
        data: {
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
            slug,
            description: description?.trim() || null,
            location: location?.trim() || null,
        },
        select: { // which fields Prisma will return after the insertion off Data.
            id: true,
            name: true,
            email: true,
            slug: true,
            description: true,
            location: true,
            createdAt: true,
        },
    });

    const { token } = signCompanyToken(company.id);

    return { company, token };
}

export async function loginCompany({ email, password }) {
    const normalizedEmail = email.toLowerCase().trim();

    const company = await prisma.company.findUnique({
        where: { email: normalizedEmail },
    });

    if (!company) {
        throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }

    const passwordMatch = await bcrypt.compare(password, company.passwordHash);
    if (!passwordMatch) {
        throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }

    const { token } = signCompanyToken(company.id);

    const { passwordHash, ...safeCompany } = company; // remove passwordHash from company object 

    return { company: safeCompany, token };
}

export async function getCurrentCompany(companyId) {
    const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: {
            id: true,
            name: true,
            email: true,
            slug: true,
            description: true,
            location: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    if (!company) {
        throw new AppError("Company not found", 404, "COMPANY_NOT_FOUND");
    }

    return company;
}

export async function changeCompanyPassword(companyId, { currentPassword, newPassword }) {
    const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: { id: true, passwordHash: true },
    });

    if (!company) {
        throw new AppError("Company not found", 404, "COMPANY_NOT_FOUND");
    }

    const isMatch = await bcrypt.compare(currentPassword, company.passwordHash);
    if (!isMatch) {
        throw new AppError("Current password is incorrect", 401, "INVALID_PASSWORD");
    }

    const newPasswordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

    await prisma.company.update({
        where: { id: companyId},
        data: { passwordHash: newPasswordHash},
    });
}