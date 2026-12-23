import "./PlaceSearch.css";
import { Button } from "#app/shared/Button.tsx";
import { searchPlaces } from "#app/landing/api.ts";
import { t } from "#app/i18n/index.ts";
import { LANGUAGE } from "#app/i18n/language.ts";
import { useEffect, useRef, useState } from "preact/hooks";
import type { PlaceSearchResult } from "#app/landing/api.ts";
import type { JSX } from "preact";

export function PlaceSearch({
    onSelect,
    disabled,
}: {
    onSelect: (result: PlaceSearchResult) => void;
    disabled: boolean;
}) {
    const [query, setQuery] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<
        "landing.searchEmpty" | "landing.searchError" | null
    >(null);
    const [results, setResults] = useState<PlaceSearchResult[]>([]);
    const requestRef = useRef<AbortController>(null);
    const cacheRef = useRef(new Map([] as [string, PlaceSearchResult[]][]));
    useEffect(() => () => requestRef.current?.abort(), []);

    async function search(event: JSX.TargetedSubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const text = query.trim();
        if (!text || busy || disabled) return;
        const controller = new AbortController();
        requestRef.current = controller;
        const started = Date.now();
        setBusy(true);
        setMessage(null);
        setResults([]);
        try {
            const key = `${LANGUAGE.value}:${text}`;
            const places =
                cacheRef.current.get(key) ??
                (await searchPlaces(text, controller.signal));
            if (controller.signal.aborted) return;
            cacheRef.current.set(key, places);
            setResults(places);
            if (places[0]) onSelect(places[0]);
            else setMessage("landing.searchEmpty");
        } catch {
            if (!controller.signal.aborted) setMessage("landing.searchError");
        } finally {
            // Keep submitted searches at least one second apart.
            await new Promise((resolve) =>
                setTimeout(resolve, Math.max(0, 1000 - (Date.now() - started))),
            );
            if (!controller.signal.aborted) setBusy(false);
        }
    }

    return (
        <div class="PlaceSearch mb-4">
            <form
                onSubmit={search}
                role="search"
                aria-label={t("landing.placeSearch")}
            >
                <label for="place-search">{t("landing.placeSearch")}</label>
                <div class="search-controls mt-3">
                    <input
                        id="place-search"
                        type="search"
                        value={query}
                        disabled={disabled}
                        onInput={(event: JSX.TargetedEvent<HTMLInputElement>) =>
                            setQuery(event.currentTarget.value)
                        }
                    />
                    <Button
                        type="submit"
                        disabled={disabled || busy || !query.trim()}
                    >
                        {t(busy ? "landing.searching" : "landing.search")}
                    </Button>
                </div>
            </form>
            <div role="status" aria-live="polite">
                {message && <p>{t(message)}</p>}
            </div>
            {results.length > 0 && (
                <ul
                    class="search-results p-0 my-4"
                    aria-label={t("landing.searchResults")}
                >
                    {results.map((result) => (
                        <li
                            key={`${result.lat},${result.lon},${result.display_name}`}
                        >
                            <Button
                                type="button"
                                onClick={() => onSelect(result)}
                            >
                                {result.display_name}
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
