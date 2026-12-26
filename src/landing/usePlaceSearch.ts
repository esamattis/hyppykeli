import { searchPlaces } from "#app/landing/api.ts";
import { LANGUAGE } from "#app/i18n/language.ts";
import { useEffect, useRef, useState } from "preact/hooks";
import type { PlaceSearchResult } from "#app/landing/api.ts";
import type { TargetedSubmitEvent } from "preact";

type SearchMessage = "landing.searchEmpty" | "landing.searchError";

const MIN_SEARCH_INTERVAL_MS = 1000;

function waitForNextSearch(started: number) {
    const remaining = MIN_SEARCH_INTERVAL_MS - (Date.now() - started);

    return new Promise((resolve) =>
        setTimeout(resolve, Math.max(0, remaining)),
    );
}

/**
 * Search places by name. The first hit is selected right away.
 */
export function usePlaceSearch(
    onSelect: (result: PlaceSearchResult) => void,
    disabled: boolean,
) {
    const [query, setQuery] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<SearchMessage | null>(null);
    const [results, setResults] = useState<PlaceSearchResult[]>([]);
    const requestRef = useRef<AbortController>(null);
    const cacheRef = useRef(new Map<string, PlaceSearchResult[]>());

    useEffect(() => () => requestRef.current?.abort(), []);

    async function findPlaces(text: string, signal: AbortSignal) {
        const key = `${LANGUAGE.value}:${text}`;

        const places =
            cacheRef.current.get(key) ?? (await searchPlaces(text, signal));
        if (!signal.aborted) {
            cacheRef.current.set(key, places);
        }

        return places;
    }

    async function search(event: TargetedSubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const text = query.trim();
        if (!text || busy || disabled) {
            return;
        }

        const controller = new AbortController();
        requestRef.current = controller;
        const started = Date.now();
        setBusy(true);
        setMessage(null);
        setResults([]);

        try {
            const places = await findPlaces(text, controller.signal);
            if (controller.signal.aborted) {
                return;
            }

            setResults(places);
            if (places[0]) {
                onSelect(places[0]);
            } else {
                setMessage("landing.searchEmpty");
            }
        } catch (error) {
            if (!controller.signal.aborted) {
                console.warn("Place search failed", error);
                setMessage("landing.searchError");
            }
        } finally {
            // Keep submitted searches at least one second apart.
            await waitForNextSearch(started);
            if (!controller.signal.aborted) {
                setBusy(false);
            }
        }
    }

    return { query, setQuery, busy, message, results, search };
}
