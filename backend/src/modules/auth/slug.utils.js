export function createSlug(name) {
    const base = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    
    return base || "company";
}

// Handle uniqueness company slug in company registration/service logic