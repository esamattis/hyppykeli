import { english } from "#app/i18n/en.ts";
import { finnish } from "#app/i18n/fi.ts";
import { LANGUAGE, type Language } from "#app/i18n/language.ts";

type Catalog = typeof english;
export type TranslationKey = keyof Catalog;

/** The shape every other language must match: same keys, same arguments. */
export type TranslationCatalog = {
    [K in TranslationKey]: Catalog[K] extends (...args: infer A) => string
        ? (...args: A) => string
        : string;
};

type TranslationArgs<T> = T extends (...args: infer A) => string ? A : [];

/** A translation is either plain text or a function of its arguments. */
type Translations = {
    [K in TranslationKey]:
        | string
        | ((...args: TranslationArgs<Catalog[K]>) => string);
};

const catalogs: Record<Language, Translations> = { en: english, fi: finnish };

export function t<K extends TranslationKey>(
    key: K,
    ...args: TranslationArgs<Catalog[K]>
): string {
    const value: Translations[K] = catalogs[LANGUAGE.value][key];

    return typeof value === "function" ? value(...args) : value;
}
