import { success } from "zod";
import { registerCompany, loginCompany, getCurrentCompany } from "./auth.service.js";
import { changeCompanyPassword } from "./auth.service.js";

export async function register(req, res, next) {
    try {
        const { name, email, password, description, location } = req.body;

        const result = await registerCompany({
            name,
            email,
            password,
            description,
            location,
        });

        res.status(201).json({
            success: true,
            data: result,
        });

    } catch (err) {
        next(err);
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body;

        const result = await loginCompany({ email, password });

        res.status(200).json({
            success: true,
            data: result,
        });

    } catch (err) {
        next(err);
    }
}

export async function me(req, res, next) {
    try {
        const company = await getCurrentCompany(req.companyId);

        res.status(200).json({
            success: true,
            data: { company },
        });
    } catch (err) {
        next(err);
    }
}

export function logout(req, res) {
    res.status(200).json({
        success: true,
        data: { message: "Logged out successfully" },
    });
}


export async function changePassword(req, res, next){
    try {
        await changeCompanyPassword(req.companyId, {
            currentPassword: req.body.currentPassword,
            newPassword: req.body.newPassword,
        });

        res.status(200).json({
            success: true,
            data: { message: "Password updated successfully" },
        });
    } catch (err) {
        next(err);
    }
}