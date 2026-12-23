export interface CachedResponseEntry<T> {
    hasData: boolean;
    data: T;
    fetchedAt: number;
    lastAttemptAt: number;
    measurementAt: number | null;
    error?: string;
    failureCount?: number;
}

interface StoredResponseCacheEntry {
    key: string;
    entry: CachedResponseEntry<unknown>;
    accessedAt: number;
    bytes: number;
}

export const RESPONSE_CACHE_PREFIX = "hyppykeli:response:v1:";
const DATABASE = "hyppykeli-api-cache";
const STORE = "responses";
const MAX_ENTRIES = 100;
// Estimate UTF-16 JSON size; browser storage overhead varies.
const MAX_BYTES = 32 * 1024 * 1024;
const MAX_IDLE_MS = 7 * 24 * 60 * 60_000;
const memory = new Map<string, StoredResponseCacheEntry>();
let database: Promise<IDBDatabase> | undefined;
let queue = Promise.resolve();
let warned = false;

function openDatabase() {
    return (database ??= new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE, 1);

        request.onupgradeneeded = () => {
            request.result.createObjectStore(STORE, { keyPath: "key" });
        };

        request.onerror = () => reject(request.error);

        request.onblocked = () =>
            reject(new Error("API cache database blocked"));

        request.onsuccess = () => {
            const db = request.result;

            db.onversionchange = () => {
                db.close();
                database = undefined;
            };

            resolve(db);
        };
    }));
}

function completed(transaction: IDBTransaction) {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve(undefined);

        transaction.onabort = () =>
            reject(transaction.error ?? new Error("Cache transaction aborted"));

        transaction.onerror = () => reject(transaction.error);
    });
}

/**
 * Serialize reads and writes, including cancellation restoration. Storage
 * failures must never turn a successful API response into a failed request.
 */
function enqueue<T>(
    operation: () => Promise<T>,
    fallback: () => T,
): Promise<T> {
    const result = queue.then(operation).catch((error) => {
        if (!warned) {
            warned = true;

            console.warn(
                "[API cache] Storage unavailable; keeping an in-memory cache",
                { error },
            );
        }

        return fallback();
    });

    queue = result.then(() => {});
    return result;
}

function evictions(
    records: StoredResponseCacheEntry[],
    now: number,
    newestKey: string,
) {
    records.sort(
        (a, b) =>
            b.accessedAt - a.accessedAt ||
            Number(b.key === newestKey) - Number(a.key === newestKey),
    );

    let bytes = 0;
    let count = 0;
    return records.filter((record) => {
        if (
            now - record.accessedAt >= MAX_IDLE_MS ||
            record.bytes > MAX_BYTES
        ) {
            return true;
        }

        bytes += record.bytes;
        return ++count > MAX_ENTRIES || bytes > MAX_BYTES;
    });
}

export function readResponseCache(
    key: string,
): Promise<CachedResponseEntry<unknown> | undefined> {
    return enqueue(
        async () => {
            if (memory.has(key)) {
                return readMemory(key);
            }

            const db = await openDatabase();
            const transaction = db.transaction(STORE, "readwrite");
            const done = completed(transaction);
            const store = transaction.objectStore(STORE);
            const request = store.get(key);
            let entry: CachedResponseEntry<unknown> | undefined;

            request.onsuccess = () => {
                const record: StoredResponseCacheEntry | undefined =
                    request.result;

                if (!record) {
                    return;
                }

                const now = Date.now();
                if (now - record.accessedAt >= MAX_IDLE_MS) {
                    store.delete(key);
                } else {
                    entry = record.entry;
                    store.put({ ...record, accessedAt: now });
                }
            };

            await done;
            return entry;
        },
        () => readMemory(key),
    );
}

function readMemory(key: string) {
    const record = memory.get(key);
    if (!record) {
        return;
    }

    if (Date.now() - record.accessedAt >= MAX_IDLE_MS) {
        memory.delete(key);
        return;
    }

    record.accessedAt = Date.now();
    return structuredClone(record.entry);
}

export function saveResponseCache(
    key: string,
    entry: CachedResponseEntry<unknown>,
) {
    // Snapshot now: callers may mutate an attempt before the write runs.
    const record = {
        key,
        entry: structuredClone(entry),
        accessedAt: Date.now(),
        bytes: JSON.stringify(entry).length * 2,
    };

    return enqueue(
        async () => {
            const db = await openDatabase();
            const transaction = db.transaction(STORE, "readwrite");
            const done = completed(transaction);
            const store = transaction.objectStore(STORE);
            store.put(record);
            const request = store.getAll();

            request.onsuccess = () => {
                for (const old of evictions(request.result, Date.now(), key)) {
                    store.delete(old.key);
                }
            };

            await done;
            memory.delete(key);
        },
        () => {
            memory.set(key, record);
            for (const old of evictions(
                [...memory.values()],
                Date.now(),
                key,
            )) {
                memory.delete(old.key);
            }
        },
    );
}

export function removeResponseCache(key: string) {
    return enqueue(
        async () => {
            memory.delete(key);
            const db = await openDatabase();
            const transaction = db.transaction(STORE, "readwrite");
            const done = completed(transaction);
            transaction.objectStore(STORE).delete(key);
            await done;
        },
        () => {
            memory.delete(key);
        },
    );
}

export function clearResponseCache() {
    return enqueue(
        async () => {
            memory.clear();
            const db = await openDatabase();
            const transaction = db.transaction(STORE, "readwrite");
            const done = completed(transaction);
            transaction.objectStore(STORE).clear();
            await done;
        },
        () => {
            memory.clear();
        },
    );
}
