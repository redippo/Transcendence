import { useEffect, useLayoutEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import "../styles/theme.css";

const key = "leefts.theme";

export default function ThemeButton() {
    const [dark, setDark] = useState(() => {
        try {
            return localStorage.getItem(key) === "dark";
        } catch {
            return false;
        }
    });

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = dark ? "dark" : "light";
    }, [dark]);

    useEffect(() => {
        function sync(event: StorageEvent) {
            if (event.key === key || event.key === null)
                setDark(event.newValue === "dark");
        }
        window.addEventListener("storage", sync);
        return () => window.removeEventListener("storage", sync);
    }, []);

    function toggle() {
        setDark(!dark);
        try {
            localStorage.setItem(key, dark ? "light" : "dark");
        } catch {
            // The toggle still works when browser storage is unavailable.
        }
    }

    return (
        <button type="button" className="nav-icon" aria-label="Dark mode"
            aria-pressed={dark} onClick={toggle}>
            {dark ? <Sun /> : <Moon />}
        </button>
    );
}
