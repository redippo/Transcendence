import {
    useEffect,
    useState,
    type ReactNode,
} from "react";

type Props<T> = {
    load: (signal: AbortSignal) => Promise<T>;
    children: (value: T) => ReactNode;
};

export default function Stock<T>({
    load,
    children,
}: Props<T>) {
    const [result, setResult] = useState<
        { data: T } | "loading" | "error"
    >("loading");

    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const signal = AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(12000),
        ]);

        setResult("loading");

        load(signal)
            .then(data => {
                if (!controller.signal.aborted) {
                    setResult({ data });
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setResult("error");
                }
            });

        return () => controller.abort();

    }, [load, attempt]);

    return (
        <section id="stock">

            {result === "loading" ? (

                <div
                    className="loading-state"
                    role="status"
                >
                    <div className="spinner" />

                    Loading…
                </div>

            ) : result === "error" ? (

                <div
                    className="error-state"
                    role="alert"
                >
                    <h2>Couldn't load this page</h2>

                    <button
                        className="retry-button"
                        onClick={() =>
                            setAttempt(n => n + 1)
                        }
                    >
                        Try again
                    </button>
                </div>

            ) : (

                children(result.data)

            )}

        </section>
    );
}