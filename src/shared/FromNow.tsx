import { t } from "#app/i18n/index.ts";
import { formatClock } from "#app/shared/dates.ts";
import { useCallback, useEffect, useState } from "preact/hooks";

/** Set value returned by the setter function to the state every second. */
function useInterval<T extends any>(setter: () => T): T {
    const [state, setState] = useState(setter() as T);
    useEffect(() => {
        setState(setter());
        const interval = setInterval(() => {
            setState(setter());
        }, 1000);

        return () => {
            clearInterval(interval);
        };
    }, [setter]);

    return state;
}

export function FromNow(props: { date?: Date; showClock?: boolean }) {
    const createFromNow = useCallback(() => {
        if (!props.date) {
            return "";
        }

        const diffInMinutes = Math.round(
            -(Date.now() - props.date.getTime()) / 1000 / 60,
        );

        if (Math.abs(diffInMinutes) > 120) {
            const diffInHours = Math.round(diffInMinutes / 60);
            return t("fromNow.hours", diffInHours);
        }

        return t("fromNow.minutes", diffInMinutes);
    }, [props.date]);

    const fromNow = useInterval(createFromNow);

    if (!props.date) {
        return null;
    }

    return (
        <>
            <span class="from-now">{fromNow}</span>
            {props.showClock !== false && (
                <>
                    {" "}
                    <small>({t("time.clock", formatClock(props.date))})</small>
                </>
            )}
        </>
    );
}
