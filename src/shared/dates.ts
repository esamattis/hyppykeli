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

export function humanDayText(date: Date) {
    const day = date.getDate();
    const today = new Date().getDate();

    if (day === today) {
        return t("common.today").toLocaleLowerCase(getIntlLocale());
    }

    if (day === today + 1) {
        return t("common.tomorrow").toLocaleLowerCase(getIntlLocale());
    }

    if (day === today + 2) {
        return t("common.dayAfterTomorrow");
    }

    return "";
}
