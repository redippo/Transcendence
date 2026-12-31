import { AUTH_API_URL, profileRequest } from "./api";

export type Company = {
    id: string;
    name: string;
    slug: string;
    location: string | null;
    description: string | null;
};

export type Changes = Partial<Pick<Company, "name" | "location" | "description">>;

async function readCompany(response: Response): Promise<Company> {
    const result = await response.json();
    const company = result.data?.company;
    if (!response.ok || !result.success || typeof company?.id !== "string") {
        throw new Error(result.error?.message || "Could not load company details.");
    }
    return company;
}

export function getCompany(signal: AbortSignal) {
    return profileRequest("/auth/me", { signal }).then(readCompany);
}

export function updateCompany(changes: Changes) {
    return profileRequest("/companies/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
        signal: AbortSignal.timeout(10000),
    }).then(readCompany);
}

type PublicCompany = Pick<Company, "name" | "location" | "description">;

export async function getPublicCompany(slug: string, signal: AbortSignal): Promise<PublicCompany | null> {
    const url = AUTH_API_URL + "/companies/" + encodeURIComponent(slug);
    const response = await fetch(url, { signal });
    if (response.status === 404) return null;
    return readCompany(response);
}
