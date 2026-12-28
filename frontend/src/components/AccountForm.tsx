import { useState, type FormEvent } from "react";

import { authenticate } from "../services/api";

export default function AccountForm() {
    const [register, setRegister] = useState(false);

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    async function submit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        const form = new FormData(event.currentTarget);

        setBusy(true);
        setError("");

        try {
            await authenticate(form);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Please try again."
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <form
            className="account-form"
            onSubmit={submit}
        >
            <h2>
                {register
                    ? "Create a company account"
                    : "Sign in to browse"}
            </h2>

            {register && (
                <label>
                    Company name

                    <input
                        name="name"
                        autoComplete="organization"
                        required
                        minLength={2}
                        maxLength={100}
                    />
                </label>
            )}

            <label>
                Email

                <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                />
            </label>

            <label>
                Password

                <input
                    name="password"
                    type="password"
                    required
                    autoComplete={
                        register
                            ? "new-password"
                            : "current-password"
                    }
                    minLength={register ? 8 : undefined}
                    maxLength={72}
                />
            </label>

            {error && (
                <p role="alert">
                    {error}
                </p>
            )}

            <button
                className="retry-button"
                type="submit"
                disabled={busy}
            >
                {busy
                    ? "Please wait…"
                    : register
                        ? "Create account"
                        : "Sign in"}
            </button>

            <button
                type="button"
                disabled={busy}
                onClick={() => {
                    setError("");
                    setRegister(!register);
                }}
            >
                {register
                    ? "Already registered? Sign in"
                    : "Create a company account"}
            </button>
        </form>
    );
}