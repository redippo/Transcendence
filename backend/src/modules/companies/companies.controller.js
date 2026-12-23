import {
    listCompanies,
    getCompanyBySlug,
    updateMyCompany,
    deleteMyCompany,
} from "./companies.service.js";

export async function getAllCompanies(req, res, next) {
    try {
        const companies = await listCompanies();
        res.status(200).json({
            success: true,
            data: { companies },
        });
    } catch (err) {
        next(err);
    }
}

export async function getOneCompany(req, res, next) {
    try {
        const company = await getCompanyBySlug(req.params.slug);
        res.status(200).json({
            success: true,
            data: { company },
        });
    } catch (err) {
        next(err);
    }
}

export async function updateMe(req, res, next) {
    try {
        const { name, description, location } = req.body;
        const company = await updateMyCompany(req.companyId, {
            name,
            description,
            location,
        });

        res.status(200).json({
            success: true,
            data: { company },
        });
    } catch (err) {
        next(err);
    }
}

export async function deleteMe(req, res, next) {
    try {
        await deleteMyCompany(req.companyId);
        res.status(200).json({
            success: true,
            data: { message: "Company account deleted successfully" },
        });
    } catch (err) {
        next(err);
    }
}