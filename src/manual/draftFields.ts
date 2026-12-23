/**
 * Editor inputs that are left at their default are shown empty, with the live
 * value as a placeholder, and saved as empty cells.
 */

export function draftFieldName(prefix: string, index: number, key: string) {
    return `${prefix}_${index}_${key}`;
}

export function draftInputValues(
    defaults: Set<string>,
    name: string,
    value: string,
    decimals: number = 0,
) {
    if (!defaults.has(name)) {
        return { value };
    }

    return {
        value: "",
        placeholder: value ? Number(value).toFixed(decimals) : undefined,
    };
}

/** An emptied input returns to its default. */
export function updateDefaults(
    defaults: Set<string>,
    name: string,
    value: string,
) {
    const updated = new Set(defaults);
    if (value) {
        updated.delete(name);
    } else {
        updated.add(name);
    }

    return updated;
}

export function blankDefaultFields<Row extends object>(
    rows: Row[],
    keys: readonly (keyof Row & string)[],
    defaults: Set<string>,
    prefix: string,
) {
    return rows.map((row, index) => ({
        ...row,
        ...Object.fromEntries(
            keys.map((key) => [
                key,
                defaults.has(draftFieldName(prefix, index, key))
                    ? ""
                    : row[key],
            ]),
        ),
    }));
}
