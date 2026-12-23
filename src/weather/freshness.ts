/** Classes that fade out a forecast while a newer one is loading. */
export function freshness(stale: boolean) {
    return stale
        ? "stale opacity-20"
        : "fresh opacity-100 transition-opacity duration-300";
}
