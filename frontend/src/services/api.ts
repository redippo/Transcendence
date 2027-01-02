export const API_URL = (
    import.meta.env.VITE_API_URL || "/api/v1"
).replace(/\/+$/, "");

export const AUTH_API_URL = (
    import.meta.env.VITE_AUTH_API_URL || API_URL
).replace(/\/+$/, "");

export const session = new EventTarget();

let token = "";

export function isSignedIn(): boolean {
    return Boolean(token);
}

function setToken(value: string) {
    token = value;

    session.dispatchEvent(new Event("change"));
}

export async function authenticate(form: FormData) {
    const action = form.has("name")
        ? "register"
        : "login";

    const response = await fetch(
        `${AUTH_API_URL}/auth/${action}`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify(
                Object.fromEntries(form)
            ),

            signal: AbortSignal.timeout(10000),
        }
    );

    if (response.status === 401) {
        throw new Error("Check your email and password.");
    }

    if (response.status === 409) {
        throw new Error(
            "Email already registered. Sign in instead."
        );
    }

    if (!response.ok) {
        throw new Error(
            `Account request failed (${response.status}).`
        );
    }

    const result = await response.json();

    const next = result.data?.token;

    if (
        !result.success ||
        typeof next !== "string" ||
        !next.trim()
    ) {
        throw new Error("The server did not return a token.");
    }

    setToken(next);
}

export function signOut() {
    const previous = token;

    setToken("");

    void fetch(`${AUTH_API_URL}/auth/logout`, {
        method: "POST",

        headers: {
            Authorization: `Bearer ${previous}`,
        },
    }).catch(() => {});
}

export async function productRequest(
    signal?: AbortSignal,
    id?: string,
    method = "GET",
    payload?: object
) {
    const current = token;

    const path = id
        ? `/Products/${encodeURIComponent(id)}`
        : "/Products";

    const response = await fetch(API_URL + path, {
        method,
        body: payload ? JSON.stringify(payload) : undefined,
        headers: {
            ...(payload ? { "Content-Type": "application/json" } : {}),
            Accept: "application/json",
            Authorization: `Bearer ${current}`,
        },

        signal,
    });

    if (
        response.status === 401 &&
        current &&
        current === token
    ) {
        setToken("");
    }

    return response;
}

export async function profileRequest(
    path: "/auth/me" | "/companies/me",
    options: RequestInit
) {
    const current = token;
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${current}`);
    const response = await fetch(AUTH_API_URL + path, {
        ...options, headers, cache: "no-store",
    });
    if (response.status === 401 && token === current) setToken("");
    return response;
}
