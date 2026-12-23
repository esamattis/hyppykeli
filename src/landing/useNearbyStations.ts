import { findNearbyStations } from "#app/landing/api.ts";
import { parseCoordinates } from "#app/shared/coordinates.ts";
import { useEffect, useState } from "preact/hooks";
import type { NearbyStations } from "#app/landing/api.ts";
import type { SetDropzoneFields } from "#app/landing/useDropzoneFields.ts";

export type StationSource = keyof NearbyStations;

function noStations(): NearbyStations {
    return { fmi: null, fintraffic: null };
}

/** Fintraffic only when it is the sole or the strictly closer station. */
function closestSource({ fmi, fintraffic }: NearbyStations): StationSource {
    if (fintraffic && (!fmi || fintraffic.distance < fmi.distance)) {
        return "fintraffic";
    }

    return "fmi";
}

/** Look up the weather stations near the typed coordinates and fill their ids. */
export function useNearbyStations(
    lat: string,
    lon: string,
    setFields: SetDropzoneFields,
) {
    const [stations, setStations] = useState(noStations);
    const [stationSource, setStationSource] = useState<StationSource>("fmi");

    useEffect(() => {
        const position = parseCoordinates(lat, lon);
        setStations(noStations());
        if (!position) {
            return;
        }

        const controller = new AbortController();
        setFields((current) => ({ ...current, fmisid: "", roadsid: "" }));

        findNearbyStations([position.lat, position.lng]).then((found) => {
            if (controller.signal.aborted) {
                return;
            }

            setStations(found);

            setFields((current) => ({
                ...current,
                fmisid: found.fmi?.id ?? "",
                roadsid: found.fintraffic?.id ?? "",
            }));

            setStationSource(closestSource(found));
        });

        return () => controller.abort();
    }, [lat, lon]);

    return { stations, stationSource, setStationSource };
}
