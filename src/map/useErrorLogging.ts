import { useEffect, useRef } from "preact/hooks";

/** Log each map error when it appears, without repeating it on every drag frame. */
export function useErrorLogging(
    driftError: string,
    jumpRunError: string,
    shareError: string,
    automaticRunMissing: boolean,
) {
    const previousErrorsRef = useRef<string[]>([]);

    useEffect(() => {
        const errors = [
            driftError,
            automaticRunMissing ? "" : jumpRunError,
            shareError,
        ].filter((error) => error !== "");

        for (const error of errors) {
            if (!previousErrorsRef.current.includes(error)) {
                console.error(error);
            }
        }

        previousErrorsRef.current = errors;
    }, [driftError, jumpRunError, shareError, automaticRunMissing]);
}
