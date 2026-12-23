import type { z } from "zod/mini";

export function removeNullish(ob: object | undefined) {
    if (!ob) {
        return {};
    }

    return Object.fromEntries(
        Object.entries(ob).filter(
            ([, value]) => value !== null && value !== undefined,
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

function areAllPresent<T>(values: T[]): values is NonNullable<T>[] {
    return values.every((value) => !isNullish(value));
}

/** Execute the given callback and return value only if all values are non-nullish (not null or undefined). */
export function whenAll<T, R>(
    values: T[],
    cb: (...values: NonNullable<T>[]) => R,
): R | null {
    return areAllPresent(values) ? cb(...values) : null;
}

/**
 * The list elements that match the schema. One bad element does not spoil the
 * rest; skipped ones are logged with the description of the elements.
 */
export function parseElements<T>(
    elements: unknown[],
    schema: z.ZodMiniType<T>,
    description: string,
): T[] {
    const valid: T[] = [];
    const errors: z.core.$ZodError[] = [];

    for (const element of elements) {
        const result = schema.safeParse(element);
        if (result.success) {
            valid.push(result.data);
        } else {
            errors.push(result.error);
        }
    }

    // One message for the whole list, because the lists can be long.
    if (errors.length) {
        console.warn(`Skipped invalid ${description}`, {
            skipped: errors.length,
            total: elements.length,
            firstError: errors[0],
        });
    }

    return valid;
}
