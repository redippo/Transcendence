import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { ArrowLeft, ArrowUpRight, Bell, Check, ChevronDown, ImageIcon, Moon, Sun } from "lucide-react";
import Stock from "../components/Stock";
import { signOut } from "../services/api";
import { getCompany, updateCompany, type Changes, type Company } from "../services/companyService";
import "../styles/profile.css";

const cities = ["Agadir", "Casablanca", "Fès", "Marrakech", "Martil",
    "Meknès", "M’diq", "Oujda", "Rabat", "Tanger", "Tétouan"];

export default function ProfilePage() {
    return <Stock load={getCompany}>{company => <Settings initial={company} />}</Stock>;
}

function Settings({ initial }: { initial: Company }) {
    const { search } = useLocation();
    const [saved, setSaved] = useState(initial);
    const [draft, setDraft] = useState(initial);
    const [dark, setDark] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const [avatar, setAvatar] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => () => {
        if (avatar) URL.revokeObjectURL(avatar);
    }, [avatar]);

    function clearAvatar() {
        setAvatar("");
        if (fileInput.current) fileInput.current.value = "";
    }

    function preview(input: HTMLInputElement) {
        const file = input.files?.[0];
        if (!file) return;
        setNotice("");
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)
            || file.size > 8 * 1024 * 1024) {
            clearAvatar();
            setError("Choose a JPG, PNG or WebP image up to 8 MB.");
            return;
        }
        setError("");
        setAvatar(URL.createObjectURL(file));
    }

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setNotice("");
        setError("");
        const changes: Changes = {};
        const name = draft.name.trim();
        if (name.length < 2) return setError("Enter at least two characters.");
        if (name !== saved.name) changes.name = name;
        for (const key of ["location", "description"] as const) {
            const value = draft[key]?.trim() || null;
            if (value !== saved[key]) changes[key] = value;
        }
        if (!Object.keys(changes).length) return setNotice("No changes to the name, city or description.");
        setBusy(true);
        try {
            const company = await updateCompany(changes);
            setSaved(company);
            setDraft(company);
            setNotice("Company profile saved.");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not save changes.");
        } finally {
            setBusy(false);
        }
    }

    const browse = "/browse" + search;
    const store = <img src="/assets/Store.svg" alt="" />;
    const badge = avatar ? (
        <img src={avatar} alt="Avatar preview" onError={() => {
            clearAvatar();
            setError("This image could not be opened.");
        }} />
    ) : store;

    return (
        <div className={dark ? "settings dark" : "settings"}>
            <header className="settings-nav">
                <Link to="/" className="brand" aria-label="LEEFTS home">
                    <img src="/assets/Group.svg" alt="" />
                    <img src="/assets/Group1.svg" alt="" />
                </Link>
                <nav aria-label="Marketplace">
                    <Link to={browse}>Browse</Link>
                    <button disabled title="Coming soon">Seller dashboard</button>
                    <button disabled title="Coming soon">Messages</button>
                </nav>
                <div className="settings-tools">
                    <button type="button" aria-label="Dark mode" aria-pressed={dark}
                        onClick={() => setDark(!dark)}>
                        {dark ? <Sun /> : <Moon />}
                    </button>
                    <button disabled aria-label="Notifications unavailable"><Bell /></button>
                    <details>
                        <summary aria-label={saved.name + " account menu"}>
                            <i>{badge}</i><span>{saved.name}</span><ChevronDown />
                        </summary>
                        <button type="button" onClick={signOut}>Sign out</button>
                    </details>
                </div>
            </header>

            <div className="settings-wrap">
                <Link to={browse}><ArrowLeft /> Back</Link>
                <div className="settings-panel">
                    <form onSubmit={save} onInput={() => { setError(""); setNotice(""); }}>
                        <i className="store-tile">{store}</i>
                        <h1>Company settings</h1>
                        <p>Edit what other companies see on your public profile.</p>

                        <label>Company name
                            <input required minLength={2} maxLength={100} disabled={busy}
                                value={draft.name}
                                onChange={e => setDraft({ ...draft, name: e.target.value })} />
                        </label>
                        <label>City
                            <span className="city-field">
                                <input list="cities" maxLength={100} disabled={busy}
                                    value={draft.location ?? ""}
                                    onChange={e => setDraft({ ...draft, location: e.target.value })} />
                                <ChevronDown />
                            </span>
                            <datalist id="cities">
                                {cities.map(city => <option key={city} value={city} />)}
                            </datalist>
                        </label>
                        <label>
                            <span>Company address <em>Preview only</em></span>
                            <input placeholder="Street and number" autoComplete="off" />
                        </label>
                        <label>About the company
                            <textarea maxLength={500} rows={3} disabled={busy}
                                value={draft.description ?? ""}
                                onChange={e => setDraft({ ...draft, description: e.target.value })} />
                        </label>
                        <div className="avatar-line">
                            <i>{badge}</i>
                            {avatar ? "Preview only" : "Using the default avatar"}
                            {avatar && <button type="button" onClick={clearAvatar}>Remove</button>}
                        </div>
                        <label>
                            <span>Company avatar <em>Optional · Preview only</em></span>
                            <span className="avatar-picker">
                                <i><ImageIcon /></i>
                                <span>
                                    <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp"
                                        onChange={e => preview(e.currentTarget)} />
                                    <em>JPG, PNG or WebP · up to 8 MB</em>
                                </span>
                            </span>
                        </label>
                        {error && <p role="alert">{error}</p>}
                        {notice && <p role="status">{notice}</p>}
                        <button className="settings-save" disabled={busy}>
                            {busy ? "Saving…" : "Save company changes"} <Check />
                        </button>
                        <Link to={"/companies/" + encodeURIComponent(saved.slug)}
                            target="_blank" rel="noopener">
                            View public profile <ArrowUpRight />
                        </Link>
                    </form>
                    <aside className="settings-photo">
                        <span>Make more of what’s left</span>
                        <strong>Local stock.<br />Direct connections.</strong>
                    </aside>
                </div>
            </div>
        </div>
    );
}
