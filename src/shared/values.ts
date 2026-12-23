export function removeNullish(ob: object | undefined) {
    if (!ob) {
        return {};
    }

    return Object.fromEntries(
        Object.entries(ob).filter(
            ([_, value]) => value !== null && value !== undefined,
        ),
    );
}

/**
 * Zero is falsy in JavaScript, so when checking for undefined or null,
 * we need to check explicitly for them instead of just using `if (!value)`.
 */
export function isNullish(value: unknown): value is null | undefined {
    return value === null || value === undefined;
}

/** Execute the given callback and return value only if all values are non-nullish (not null or undefined). */
export function whenAll<T, R>(
    values: T[],
    cb: (...values: NonNullable<T>[]) => R,
): R | null {
    return values.every((value) => !isNullish(value))
        ? cb(...(values as NonNullable<T>[]))
        : null;
}
