import { fetchElevation, fetchLocationName } from "#app/landing/api.ts";
import { useEffect, useRef } from "preact/hooks";
import type { LandingCoordinateSelection } from "#app/landing/api.ts";
import type { SetDropzoneFields } from "#app/landing/useDropzoneFields.ts";

type SuggestedField = "name" | "elevation";

/**
 * Look up the name and elevation of the selected location. A suggestion fills
 * an empty field or replaces an earlier suggestion, never what was typed.
 */
export function useLocationSuggestions(
    coordinates: LandingCoordinateSelection | null,
    setFields: SetDropzoneFields,
) {
    const suggestedRef = useRef({ name: "", elevation: "" });

    function suggest(field: SuggestedField, value: string) {
        setFields((current) => {
            const typed =
                current[field] &&
                current[field] !== suggestedRef.current[field];
            if (typed) {
                return current;
            }

            suggestedRef.current[field] = value;
            return { ...current, [field]: value };
        });
    }

    useEffect(() => {
        if (!coordinates) {
            return;
        }

        const controller = new AbortController();

        fetchLocationName(coordinates, controller.signal)
            .then((name) => {
                if (controller.signal.aborted || !name) {
                    return;
                }

                suggest("name", name);
            })
            .catch((error: unknown) => {
                // The selected coordinates remain usable without a name.
                if (!controller.signal.aborted) {
                    console.warn("Location name lookup failed", error);
                }
            });

        fetchElevation(coordinates, controller.signal)
            .then((elevation) => {
                if (controller.signal.aborted || !elevation) {
                    return;
                }

                suggest("elevation", elevation);
            })
            .catch((error: unknown) => {
                // Elevation can still be entered manually.
                if (!controller.signal.aborted) {
                    console.warn("Elevation lookup failed", error);
                }
            });

        return () => controller.abort();
    }, [coordinates]);

    /** Call when the visitor edits a field, so that it is no longer replaced. */
    function forgetSuggestion(field: string) {
        if (field === "name" || field === "elevation") {
            suggestedRef.current[field] = "";
        }
    }

    return { forgetSuggestion };
}
