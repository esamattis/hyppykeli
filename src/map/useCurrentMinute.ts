import { useEffect, useState } from "preact/hooks";

/** The current time, updated once a minute. */
export function useCurrentMinute() {
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60_000);
        return () => clearInterval(timer);
    }, []);

    return now;
}
