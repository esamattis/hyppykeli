import { Button } from "#app/shared/Button.tsx";
import { usePlaceSearch } from "#app/landing/usePlaceSearch.ts";
import { t } from "#app/i18n/index.ts";
import type { PlaceSearchResult } from "#app/landing/api.ts";
import type { TargetedEvent } from "preact";

function SearchResults({
    results,
    onSelect,
}: {
    results: PlaceSearchResult[];
    onSelect: (result: PlaceSearchResult) => void;
}) {
    return (
        <ul
            class="search-results my-4 grid list-none gap-3 p-0"
            aria-label={t("landing.searchResults")}
        >
            {results.map((result) => (
                <li key={`${result.lat},${result.lon},${result.display_name}`}>
                    <Button
                        class="w-full text-start whitespace-normal"
                        type="button"
                        onClick={() => onSelect(result)}
                    >
                        {result.display_name}
                    </Button>
                </li>
            ))}
        </ul>
    );
}

export function PlaceSearch({
    onSelect,
    disabled,
}: {
    onSelect: (result: PlaceSearchResult) => void;
    disabled: boolean;
}) {
    const { query, setQuery, busy, message, results, search } = usePlaceSearch(
        onSelect,
        disabled,
    );

    return (
        <div class="PlaceSearch mb-4">
            <form
                onSubmit={search}
                role="search"
                aria-label={t("landing.placeSearch")}
            >
                <label for="place-search">{t("landing.placeSearch")}</label>
                <div class="search-controls mt-3 flex gap-3">
                    <input
                        id="place-search"
                        class="min-w-0 flex-1"
                        type="search"
                        value={query}
                        disabled={disabled}
                        onInput={(event: TargetedEvent<HTMLInputElement>) =>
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
                <SearchResults results={results} onSelect={onSelect} />
            )}
        </div>
    );
}
