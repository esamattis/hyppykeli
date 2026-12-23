import { z } from "zod/mini";
import { CACHE_POLICIES } from "#app/weather/providers/cachePolicies.ts";
import { fetchJSON } from "#app/shared/fetchJSON.ts";
import { parseElements } from "#app/shared/values.ts";

const metarFeatureSchema = z.object({
    properties: z.object({
        text: z.string(),
    }),
});

// Features are checked one by one so that a bad one does not reject the list.
const flykMetarSchema = z.looseObject({
    features: z.array(z.unknown()),
});

/**
 * Fetches METAR data from the Flyk API for a given ICAO code.
 * @param icaocode The ICAO code of the airport.
 */
export async function fetchFlykMetar(
    icaocode: string,
    cacheOnly: boolean = false,
    signal?: AbortSignal,
    forceFetch: boolean = false,
) {
    const data = await fetchJSON("https://flyk.com/api/metars.geojson", {
        cacheOnly,
        signal,
        forceFetch,
        cache: { ...CACHE_POLICIES.metar, schema: flykMetarSchema },
    });
    if (!data) {
        return;
    }

    const re = new RegExp(`^(METAR|SPECI) ${icaocode} `);

    const features = parseElements(
        data.features,
        metarFeatureSchema,
        "METAR features",
    );

    const feature = features.find((candidate) => {
        return re.test(candidate.properties.text);
    });

    return feature?.properties.text;
}
