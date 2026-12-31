const isProduction = process.env.NODE_ENV === "production";

export const cookieOptions = {
    httpOnly: true,
    secure: isProduction, // false on http://localhost, true over HTTPS
    sameSite: "lax",
    path: "/",
};

export function setAuthCookie(res, token) {
    res.cookie("access_token", token, {
        ...cookieOptions,
        maxAge: 24 * 60 * 60 * 1000,
    });
};

export function clearAuthCookie(res) {
    res.clearCookie("access_token", cookieOptions);
};