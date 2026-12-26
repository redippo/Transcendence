import { AppError } from "./errorHandler.js";

export function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            const message = result.error.issues
                .map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`)
                .join(", ");

            return next(new AppError(message, 400, "VALIDATION_ERROR"));
        }

        req.body = result.data;
        next();
    };
}