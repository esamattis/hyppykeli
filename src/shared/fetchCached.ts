import { z } from "zod/mini";
import {
    RESPONSE_CACHE_PREFIX,
    readResponseCache,
    saveResponseCache,
    removeResponseCache,
} from "#app/shared/responseCache.ts";
import type { CachedResponseEntry } from "#app/shared/responseCache.ts";

export interface ResponseCachePolicy<T> {
    key?: string;
    maxFetchAgeMs?: number;
    measurementMaxAgeMs?: number;
    minFetchIntervalMs: number;
    measurementTime?: (data: T) => number;
    /**
     * Types and validates fresh and cached responses. The raw response is kept,
     * so the schema must not transform values.
     */
    schema: z.ZodMiniType<T>;
}

/** A policy before the caller has added the schema of its response. */
export type ResponseCacheTiming<T> = Omit<ResponseCachePolicy<T>, "schema">;

export interface CachedFetchOptions<T> {
    forceFetch?: boolean;
    onLoading?: (delta: number) => void;
    signal?: AbortSignal;
    format: "json" | "text";
    headers?: Record<string, string>;
    cache: ResponseCachePolicy<T>;
    cacheOnly?: boolean;
}

export interface CachedFetchResult<T> {
    data: T;
    fromCache: boolean;
    stale: boolean;
    error?: string;
}

// Zod requires even unknown keys to be present unless they are optional.
const anyValue = z.optional(z.unknown());

// Fields that never invalidated an entry are normalized instead of rejected.
const numberOrNull = z.pipe(
    anyValue,
    z.transform((value) => (typeof value === "number" ? value : null)),
);

const optionalMessage = z.pipe(
    anyValue,
    z.transform((value) => (typeof value === "string" ? value : undefined)),
);

const numberOrZero = z.pipe(
    anyValue,
    z.transform((value) => (typeof value === "number" ? value : 0)),
);

const sharedEntryFields = {
    lastAttemptAt: z.number(),
    measurementAt: numberOrNull,
    error: optionalMessage,
    failureCount: z.optional(z.int().check(z.nonnegative())),
};

const cacheEntrySchema = z.discriminatedUnion("hasData", [
    z.looseObject({
        ...sharedEntryFields,
        hasData: z.literal(true),
        data: anyValue,
        fetchedAt: z.number(),
    }),
    z.looseObject({
        ...sharedEntryFields,
        hasData: z.literal(false),
        data: anyValue,
        fetchedAt: numberOrZero,
    }),
]);

type StoredEntry = z.infer<typeof cacheEntrySchema>;

/** Only an entry with a response has data of the caller's type. */
type CacheEntry<T> =
    | (CachedResponseEntry<T> & { hasData: true })
    | (CachedResponseEntry<unknown> & { hasData: false });

const pending = new Map<string, Promise<CachedFetchResult<unknown>>>();

function reportFailure(url: string, error: string, cached: boolean) {
    document.dispatchEvent(
        new CustomEvent("apicacheerror", {
            detail: {
                provider: new URL(url, location.href).hostname,
                error,
                cached,
            },
        }),
    );
}

function isValidResponse<T>(
    data: unknown,
    options: CachedFetchOptions<T>,
): data is T {
    if (options.format === "text" && typeof data !== "string") {
        return false;
    }

    return options.cache.schema.safeParse(data).success;
}

function hasValidData<T>(
    entry: StoredEntry,
    options: CachedFetchOptions<T>,
): entry is StoredEntry & CacheEntry<T> {
    return !entry.hasData || isValidResponse(entry.data, options);
}

/** Throws if the stored value is not a usable entry for this request. */
function parseCacheEntry<T>(
    stored: unknown,
    options: CachedFetchOptions<T>,
): CacheEntry<T> {
    const parsed = cacheEntrySchema.safeParse(stored);
    if (!parsed.success) {
        throw new Error("Invalid cache entry");
    }

    const entry = parsed.data;
    const lacksData =
        entry.hasData && !(stored instanceof Object && "data" in stored);

    if (lacksData || !hasValidData(entry, options)) {
        throw new Error("Invalid cache entry");
    }

    return entry;
}

/** Read the stored entry, removing it if it is invalid. */
async function loadCacheEntry<T>(
    key: string,
    options: CachedFetchOptions<T>,
): Promise<CacheEntry<T> | undefined> {
    const stored: unknown = await readResponseCache(key);

    options.signal?.throwIfAborted();
    if (!stored) {
        return undefined;
    }

    try {
        return parseCacheEntry(stored, options);
    } catch (error) {
        console.warn("[API cache] Discarding invalid cached response", {
            key,
            error,
        });

        await removeResponseCache(key);
        return undefined;
    }
}

function isMeasurementExpired<T>(
    measurementAge: number | null,
    policy: ResponseCachePolicy<T>,
) {
    if (policy.measurementMaxAgeMs === undefined) {
        return false;
    }

    return (
        measurementAge === null ||
        measurementAge < 0 ||
        measurementAge >= policy.measurementMaxAgeMs
    );
}

function isFetchExpired<T>(
    fetchAge: number | null,
    policy: ResponseCachePolicy<T>,
) {
    if (fetchAge === null) {
        return false;
    }

    const tooOld =
        policy.maxFetchAgeMs !== undefined && fetchAge >= policy.maxFetchAgeMs;

    return fetchAge < 0 || tooOld;
}

/** Automatic retries slow down as consecutive failures accumulate. */
function retryIntervalMs(failureCount: number) {
    if (failureCount <= 5) {
        return 5_000;
    }

    if (failureCount <= 15) {
        return 10_000;
    }

    return 60_000;
}

function evaluateEntry<T>(
    entry: CacheEntry<T> | undefined,
    policy: ResponseCachePolicy<T>,
    now: number,
) {
    const fetchAge = entry?.hasData ? now - entry.fetchedAt : null;

    const measurementAge =
        entry?.measurementAt != null ? now - entry.measurementAt : null;

    const attemptAge = entry ? now - entry.lastAttemptAt : null;

    const fetchExpired = isFetchExpired(fetchAge, policy);
    const measurementExpired = isMeasurementExpired(measurementAge, policy);

    // Older cached failures did not store a count; treat them as one failure.
    const failureCount = entry?.error ? (entry.failureCount ?? 1) : 0;

    const attemptInterval = entry?.error
        ? retryIntervalMs(failureCount)
        : policy.minFetchIntervalMs;

    const stale = fetchExpired || measurementExpired || Boolean(entry?.error);

    return {
        fetchAge,
        measurementAge,
        attemptAge,
        fetchExpired,
        measurementExpired,
        failureCount,
        attemptInterval,
        stale,
    };
}

type Freshness = ReturnType<typeof evaluateEntry>;

function cachedResult<T>(
    entry: CacheEntry<T> & { hasData: true },
    stale: boolean,
): CachedFetchResult<T> {
    return {
        data: entry.data,
        fromCache: true,
        stale,
        error: entry.error,
    };
}

function isThrottled({ attemptAge, attemptInterval }: Freshness) {
    return (
        attemptAge !== null && attemptAge >= 0 && attemptAge < attemptInterval
    );
}

/** Answer without a request while the minimum or retry interval is running. */
function throttledResult<T>(
    url: string,
    entry: CacheEntry<T> | undefined,
    stale: boolean,
): CachedFetchResult<T> {
    if (entry?.error) {
        reportFailure(url, entry.error, entry.hasData);
    }

    if (entry?.hasData) {
        return cachedResult(entry, stale);
    }

    throw new Error(entry?.error ?? "Waiting for the minimum fetch interval");
}

function fetchReason<T>(
    entry: CacheEntry<T> | undefined,
    forceFetch: boolean | undefined,
    fetchExpired: boolean,
) {
    if (forceFetch) {
        return "Forced refresh";
    }

    if (!entry?.hasData) {
        return "No cached response";
    }

    if (entry.error) {
        return "Retrying a failed refresh";
    }

    if (fetchExpired) {
        return "Fetch age exceeded";
    }

    return "Measurement old or missing";
}

function logFetch<T>(
    url: string,
    key: string,
    options: CachedFetchOptions<T>,
    entry: CacheEntry<T> | undefined,
    freshness: Freshness,
) {
    const { attemptAge, attemptInterval } = freshness;

    const retryInMs =
        attemptAge === null ? 0 : Math.max(0, attemptInterval - attemptAge);

    console.info("[API cache] Fetching", {
        ...options.cache,
        url,
        key,
        fetchAgeMs: freshness.fetchAge,
        measurementAgeMs: freshness.measurementAge,
        attemptAgeMs: attemptAge,
        fetchExpired: freshness.fetchExpired,
        measurementExpired: freshness.measurementExpired,
        previousError: entry?.error,
        failureCount: freshness.failureCount,
        attemptIntervalMs: attemptInterval,
        retryInMs,
        measurementTime: undefined,
        schema: undefined,
        reason: fetchReason(entry, options.forceFetch, freshness.fetchExpired),
    });
}

interface Attempt<T> {
    url: string;
    key: string;
    options: CachedFetchOptions<T>;
    /** The entry to update; it keeps any previous response. */
    entry: CacheEntry<T>;
    startedAt: number;
    previousFailures: number;
}

async function requestData<T>(
    url: string,
    options: CachedFetchOptions<T>,
): Promise<T> {
    const response = await fetch(url, {
        headers: options.headers,
        cache: "no-store",
        signal: options.signal,
    });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const data: unknown =
        options.format === "text"
            ? await response.text()
            : await response.json();

    options.signal?.throwIfAborted();
    if (!isValidResponse(data, options)) {
        throw new Error("Invalid API response");
    }

    return data;
}

/** Fetch a response and replace the cache entry with it. */
async function refresh<T>({
    url,
    key,
    options,
    startedAt,
}: Attempt<T>): Promise<CachedFetchResult<T>> {
    const policy = options.cache;
    const data = await requestData(url, options);
    const timestamp = policy.measurementTime?.(data);

    const measurementAt =
        timestamp !== undefined && Number.isFinite(timestamp)
            ? timestamp
            : null;

    const fresh = {
        data,
        hasData: true,
        fetchedAt: Date.now(),
        lastAttemptAt: startedAt,
        measurementAt,
    };

    await saveResponseCache(key, fresh);
    options.signal?.throwIfAborted();

    console.info("[API cache] Fetch succeeded: response cached", {
        url,
        key,
        fetchedAt: fresh.fetchedAt,
        measurementAt,
    });

    const measurementAge =
        measurementAt === null ? null : fresh.fetchedAt - measurementAt;

    return {
        data,
        fromCache: false,
        stale: isMeasurementExpired(measurementAge, policy),
    };
}

/** Record a failed attempt and fall back to the previous response, if any. */
async function handleFailure<T>(
    error: unknown,
    { url, key, options, entry, previousFailures }: Attempt<T>,
): Promise<CachedFetchResult<T>> {
    if (options.signal?.aborted) {
        throw error;
    }

    const message = error instanceof Error ? error.message : String(error);
    const failureCount = previousFailures + 1;
    entry.error = message;
    entry.failureCount = failureCount;

    await saveResponseCache(key, entry);
    options.signal?.throwIfAborted();
    reportFailure(url, message, entry.hasData);

    console.warn("[API cache] Fetch failed", {
        url,
        key,
        error: message,
        failureCount,
        action: entry.hasData
            ? "Returning stale cached data"
            : "No cached data available",
    });
    if (!entry.hasData) {
        throw error;
    }

    return cachedResult(entry, true);
}

/** Run an attempt as the pending request that concurrent callers share. */
function startRequest<T>(
    attempt: Attempt<T>,
    previousEntry: CacheEntry<T> | undefined,
): Promise<CachedFetchResult<T>> {
    const { key, options } = attempt;

    const request: Promise<CachedFetchResult<T>> = Promise.resolve().then(
        async () => {
            options.onLoading?.(1);
            try {
                return await refresh(attempt);
            } catch (error) {
                return await handleFailure(error, attempt);
            } finally {
                options.onLoading?.(-1);
                if (pending.get(key) === request) {
                    pending.delete(key);
                }

                options.signal?.removeEventListener("abort", cancel);
            }
        },
    );

    // Cancellation is not a failed API attempt. Restore the previous entry so
    // a replacement refresh can retry immediately, including for the same key.
    function cancel() {
        if (pending.get(key) !== request) {
            return;
        }

        pending.delete(key);
        if (previousEntry) {
            void saveResponseCache(key, previousEntry);
        } else {
            void removeResponseCache(key);
        }
    }

    pending.set(key, request);
    options.signal?.addEventListener("abort", cancel, { once: true });
    return request;
}

function isResultFor<T>(
    result: CachedFetchResult<unknown>,
    options: CachedFetchOptions<T>,
): result is CachedFetchResult<T> {
    return isValidResponse(result.data, options);
}

/** Share another caller's request, checking that its data suits this one. */
async function joinRequest<T>(
    url: string,
    request: Promise<CachedFetchResult<unknown>>,
    options: CachedFetchOptions<T>,
): Promise<CachedFetchResult<T>> {
    const result = await request;
    if (!isResultFor(result, options)) {
        console.warn("[API cache] Shared response does not match the schema", {
            url,
        });

        throw new Error("Invalid API response");
    }

    return result;
}

/**
 * Cache JSON or text responses. cacheOnly hydrates the UI without network requests.
 * A successful refresh replaces the entry; a failure retains it within cache limits.
 */
export async function fetchCached<T>(
    url: string,
    options: CachedFetchOptions<T>,
): Promise<CachedFetchResult<T> | undefined> {
    options.signal?.throwIfAborted();

    const key =
        RESPONSE_CACHE_PREFIX +
        (options.cache.key ??
            JSON.stringify([url, options.format, options.headers ?? {}]));

    const entry = await loadCacheEntry(key, options);
    const now = Date.now();
    const freshness = evaluateEntry(entry, options.cache, now);
    const { stale } = freshness;

    if (options.cacheOnly) {
        return entry?.hasData ? cachedResult(entry, stale) : undefined;
    }

    const inFlight = pending.get(key);
    if (inFlight) {
        return joinRequest(url, inFlight, options);
    }

    if (!options.forceFetch && entry?.hasData && !stale) {
        return cachedResult(entry, stale);
    }

    if (isThrottled(freshness) && !options.forceFetch) {
        return throttledResult(url, entry, stale);
    }

    logFetch(url, key, options, entry, freshness);

    const previousEntry = entry ? { ...entry } : undefined;

    const attemptEntry: CacheEntry<T> = entry ?? {
        hasData: false,
        data: undefined,
        fetchedAt: 0,
        measurementAt: null,
        lastAttemptAt: now,
    };

    attemptEntry.lastAttemptAt = now;
    void saveResponseCache(key, attemptEntry);

    return startRequest<T>(
        {
            url,
            key,
            options,
            entry: attemptEntry,
            startedAt: now,
            previousFailures: freshness.failureCount,
        },
        previousEntry,
    );
}
