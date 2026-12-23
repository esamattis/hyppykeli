import { parseMETAR } from "#app/weather/metar.ts";
import type { MetarData, MetarPhenomenon } from "#app/weather/types.ts";

const phenomena: { phenomenon: MetarPhenomenon; codes: string[] }[] = [
    { phenomenon: "thunderstorm", codes: ["TS"] },
    { phenomenon: "freezing", codes: ["FZ"] },
    { phenomenon: "rain", codes: ["RA", "DZ"] },
    { phenomenon: "snow", codes: ["SN", "SG"] },
    { phenomenon: "hail", codes: ["GR", "GS"] },
    { phenomenon: "icePellets", codes: ["PL"] },
    { phenomenon: "fog", codes: ["FG"] },
    { phenomenon: "mist", codes: ["BR"] },
];

type ParsedMetar = ReturnType<typeof parseMETAR>;

function getPhenomena({ weather }: ParsedMetar) {
    return phenomena
        .filter(({ codes }) =>
            weather?.some(({ abbreviation }) => codes.includes(abbreviation)),
        )
        .map(({ phenomenon }) => phenomenon);
}

function getCloudLayers({ clouds }: ParsedMetar) {
    if (!clouds) {
        return [];
    }

    return clouds.map((cloud) => ({
        metarCode: cloud.metarCode,
        cumulonimbus: cloud.cumulonimbus,
        amount: cloud.abbreviation,
        base: cloud.altitude ?? NaN,
        unit: "ft",
    }));
}

export function parseMetarMessages(metars: string[]) {
    return metars.map((metar) => {
        const parsed = parseMETAR(metar);

        const metarData: MetarData = {
            time: new Date(parsed.time),
            metar,
            cbWithoutLayer: parsed.cbWithoutLayer,
            phenomena: getPhenomena(parsed),
            wind: {
                gust: parsed.wind.gust ?? undefined,
                speed: parsed.wind.speed ?? NaN,
                direction: parsed.wind.direction ?? NaN,
                unit: parsed.wind.unit.toLowerCase(),
            },
            temperature: parsed.temperature ?? NaN,
            clouds: getCloudLayers(parsed),
        };

        return metarData;
    });
}
