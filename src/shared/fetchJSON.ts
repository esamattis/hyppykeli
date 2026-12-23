import { fetchCached } from "#app/shared/fetchCached.ts";
import type { ResponseCachePolicy } from "#app/shared/fetchCached.ts";

interface FetchJSONOptions<T> {
    forceFetch?: boolean;
    signal?: AbortSignal;
    headers?: Record<string, string>;
    cache: ResponseCachePolicy<T>;
    cacheOnly?: boolean;
}

/** Resolve to undefined when the request fails. */
export async function fetchJSON<T>(
    url: string,
    options: FetchJSONOptions<T>,
): Promise<T | undefined> {
    try {
        const result = await fetchCached(url, {
            format: "json",
            signal: options.signal,
            headers: options.headers,
            cacheOnly: options.cacheOnly,
            forceFetch: options.forceFetch,
            cache: options.cache,
        });

        return result?.data;
    } catch {
        // fetchCached has already logged the failure, unless it was aborted.
        return undefined;
    }
}
