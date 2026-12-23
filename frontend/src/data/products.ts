import type { Product } from "../types/product";

export const products: Product[] = [
    {
        id: "product-001",
        name: "Extra virgin olive oil",
        description: "Cold-pressed Moroccan olive oil.",

        quantity: 120,
        unit: "bottle",
        price: 42,

        status: "LIVE",

        categoryId: "category-001",
        category: {
            id: "category-001",
            name: "Groceries",
        },

        companyId: "company-001",
        company: {
            id: "company-001",
            name: "Saha Market",
            location: "Tétouan",
        },

        imageClass: "product-oil",
    },

    {
        id: "product-002",
        name: "Cotton bath towel set",
        description: "Soft premium cotton bath towels.",

        quantity: 24,
        unit: "set",
        price: 89,

        status: "LIVE",

        categoryId: "category-002",
        category: {
            id: "category-002",
            name: "Home goods",
        },

        companyId: "company-002",
        company: {
            id: "company-002",
            name: "Darna Home",
            location: "Martil",
        },

        imageClass: "product-towels",
    },

    {
        id: "product-003",
        name: "Amber hand wash",
        description: "Liquid hand wash with amber fragrance.",

        quantity: 96,
        unit: "bottle",
        price: 35,

        status: "LIVE",

        categoryId: "category-003",
        category: {
            id: "category-003",
            name: "Personal care",
        },

        companyId: "company-003",
        company: {
            id: "company-003",
            name: "Noria Care",
            location: "Tétouan",
        },

        imageClass: "product-soap",
    },

    {
        id: "product-004",
        name: "Wireless headphones",
        description: "Wireless over-ear headphones.",

        quantity: 36,
        unit: "unit",
        price: 229,

        status: "LIVE",

        categoryId: "category-004",
        category: {
            id: "category-004",
            name: "Electronics",
        },

        companyId: "company-004",
        company: {
            id: "company-004",
            name: "Northline Tech",
            location: "M’diq",
        },

        imageClass: "product-headphones",
    },
];