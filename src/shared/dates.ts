import { t } from "#app/i18n/index.ts";
import { getIntlLocale } from "#app/i18n/language.ts";

export function formatClock(date: Date) {
    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
}

export function formatDate(date: Date) {
    return date.toLocaleDateString(getIntlLocale());
}

/** Whether the date is the given number of calendar days after today. */
function isDaysFromToday(date: Date, days: number) {
    // Let Date carry over to the next month or year, and skip clock changes.
    const day = new Date();
    day.setDate(day.getDate() + days);

    return date.toDateString() === day.toDateString();
}

export function humanDayText(date: Date) {
    if (isDaysFromToday(date, 0)) {
        return t("common.today").toLocaleLowerCase(getIntlLocale());
    }

    if (isDaysFromToday(date, 1)) {
        return t("common.tomorrow").toLocaleLowerCase(getIntlLocale());
    }

    if (isDaysFromToday(date, 2)) {
        return t("common.dayAfterTomorrow");
    }

    return "";
}
