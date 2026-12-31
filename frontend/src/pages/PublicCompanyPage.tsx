import { useCallback } from "react";
import { Link, useParams } from "react-router";
import Stock from "../components/Stock";
import { getPublicCompany } from "../services/companyService";
import "../styles/profile.css";

export default function PublicCompanyPage() {
    const { slug = "" } = useParams();
    const load = useCallback(
        (signal: AbortSignal) => getPublicCompany(slug, signal),
        [slug]
    );

    return (
        <Stock load={load}>
            {company => (
                <article className="public-company">
                    <h1>{company?.name ?? "Company unavailable"}</h1>
                    {company?.location && <strong>{company.location}</strong>}
                    {company?.description && <p>{company.description}</p>}
                    <Link to="/browse">Browse listings →</Link>
                </article>
            )}
        </Stock>
    );
}
