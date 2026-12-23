import { Help } from "#app/shared/Help.tsx";
import { t } from "#app/i18n/index.ts";

const weatherKeys = {
    VC: "metar.weatherVC",
    MI: "metar.weatherMI",
    PR: "metar.weatherPR",
    BC: "metar.weatherBC",
    DR: "metar.weatherDR",
    BL: "metar.weatherBL",
    SH: "metar.weatherSH",
    TS: "metar.weatherTS",
    FZ: "metar.weatherFZ",
    RA: "metar.weatherRA",
    DZ: "metar.weatherDZ",
    SN: "metar.weatherSN",
    SG: "metar.weatherSG",
    IC: "metar.weatherIC",
    PL: "metar.weatherPL",
    GR: "metar.weatherGR",
    GS: "metar.weatherGS",
    UP: "metar.weatherUP",
    FG: "metar.weatherFG",
    VA: "metar.weatherVA",
    BR: "metar.weatherBR",
    HZ: "metar.weatherHZ",
    DU: "metar.weatherDU",
    FU: "metar.weatherFU",
    SA: "metar.weatherSA",
    PY: "metar.weatherPY",
    SQ: "metar.weatherSQ",
    PO: "metar.weatherPO",
    DS: "metar.weatherDS",
    SS: "metar.weatherSS",
    FC: "metar.weatherFC",
} as const;

const cloudKeys = {
    FEW: "cloud.fewDescription",
    SCT: "cloud.scatteredDescription",
    BKN: "cloud.brokenDescription",
    OVC: "cloud.overcastDescription",
    VV: "cloud.verticalVisibilityDescription",
    NCD: "cloud.noneDescription",
    NSC: "cloud.noSignificantDescription",
    SKC: "metar.skc",
    CLR: "metar.clr",
} as const;

const fixedKeys = {
    METAR: "metar.report",
    SPECI: "metar.special",
    AUTO: "metar.auto",
    COR: "metar.correction",
    CAVOK: "metar.cavok",
    NOSIG: "metar.nosig",
    BECMG: "metar.becmg",
    TEMPO: "metar.tempo",
    NSW: "metar.nsw",
    NIL: "metar.nil",
    "=": "metar.end",
} as const;

function isKeyOf<Table extends object>(
    table: Table,
    key: string,
): key is string & keyof Table {
    return Object.hasOwn(table, key);
}

function joinParts(parts: string[]) {
    return parts.filter(Boolean).join(" ");
}

function describeFixed(code: string) {
    if (isKeyOf(fixedKeys, code)) {
        return t(fixedKeys[code]);
    }
}

function describeCorrection(code: string) {
    if (/^CC[A-Z]$/.test(code)) {
        return t("metar.correction");
    }
}

function describeTime(code: string) {
    const match = /^(\d{2})(\d{2})(\d{2})Z$/.exec(code);
    if (!match) {
        return;
    }

    const day = t("metar.day", String(Number(match[1])));
    const time = t("metar.utc", `${match[2]}:${match[3]}`);
    return `${day} ${time}`;
}

function windUnit(unit: string | undefined) {
    switch (unit) {
        case "KT":
            return t("metar.knots");
        case "MPS":
            return "m/s";
        default:
            return "km/h";
    }
}

/** A `P` prefix means that the speed exceeds the reported value. */
function windSpeed(value: string, unit: string) {
    const prefix = value.startsWith("P") ? ">" : "";
    return `${prefix}${Number(value.replace(/^P/, ""))} ${unit}`;
}

function windDirection(code: string, direction: string, unit: string) {
    if (code === "00000" + unit) {
        return t("metar.calm");
    }

    if (direction === "VRB") {
        return t("metar.variable");
    }

    return t("metar.direction", String(Number(direction)));
}

function describeWind(code: string) {
    const match = /^(\d{3}|VRB)(P?\d{2,3})(?:G(P?\d{2,3}))?(KT|MPS|KPH)$/.exec(
        code,
    );
    if (!match) {
        return;
    }

    const [, direction = "", speed = "", gust, unitCode = ""] = match;
    const unit = windUnit(unitCode);

    return joinParts([
        windDirection(code, direction, unitCode),
        t("metar.speed", windSpeed(speed, unit)),
        gust ? t("metar.gust", windSpeed(gust, unit)) : "",
        t("metar.windFormat"),
    ]);
}

function describeVariation(code: string) {
    const match = /^(\d{3})V(\d{3})$/.exec(code);
    if (match) {
        return t("metar.variation", `${Number(match[1])}–${Number(match[2])}`);
    }
}

function visibilityDistance(meters: string, direction: string | undefined) {
    if (meters === "9999") {
        return t("metar.visibility10");
    }

    if (meters === "0000") {
        return t("metar.visibility50");
    }

    const suffix = direction ? ` (${direction})` : "";
    return t("metar.visibility", `${Number(meters)}${suffix}`);
}

function describeVisibility(code: string) {
    const match = /^(\d{4})(NDV|NE|SE|SW|NW|N|E|S|W)?$/.exec(code);
    if (!match) {
        return;
    }

    const [, meters = "", direction] = match;

    return joinParts([
        visibilityDistance(meters, direction),
        direction === "NDV" ? t("metar.ndv") : "",
    ]);
}

function describeMiles(code: string) {
    if (/^(?:\d+ )?[PM]?\d+(?:\/\d+)?SM$/.test(code)) {
        return t("metar.miles", code.replace(/SM$/, ""));
    }
}

function describeRunwayRange(code: string) {
    if (/^R\d{2}[LCR]?\//.test(code)) {
        return t("metar.rvr");
    }
}

function cloudCover(cover: string) {
    return isKeyOf(cloudKeys, cover)
        ? t(cloudKeys[cover])
        : t("metar.unknownCover");
}

function cloudHeight(cover: string, height: string | undefined) {
    if (cover === "///") {
        return "";
    }

    if (height === "///") {
        return t("metar.unknownHeight");
    }

    return height ? t("metar.height", String(Number(height) * 100)) : "";
}

function cloudType(type: string | undefined) {
    switch (type) {
        case "CB":
            return t("cloud.cumulonimbusDescription");
        case "TCU":
            return t("metar.tcu");
        case "///":
            return t("metar.unknownType");
        default:
            return "";
    }
}

function describeClouds(code: string) {
    const match =
        /^(FEW|SCT|BKN|OVC|VV|NCD|NSC|SKC|CLR|\/{3})(\d{3}|\/{3})?(CB|TCU|\/{3})?$/.exec(
            code,
        );
    if (!match) {
        return;
    }

    const [, cover = "", height, type] = match;

    return joinParts([
        cloudCover(cover),
        cloudHeight(cover, height),
        cloudType(type),
    ]);
}

function temperatureReading(value: string | undefined) {
    if (!value || value === "//") {
        return "?";
    }

    return String(Number(value.replace("M", "-")));
}

function describeTemperature(code: string) {
    const match = /^(M?\d{2}|\/{2})\/(M?\d{2}|\/{2})?$/.exec(code);
    if (!match) {
        return;
    }

    const temperature = temperatureReading(match[1]);
    const dewPoint = temperatureReading(match[2]);
    return t("metar.temperature", `${temperature} / ${dewPoint}`);
}

function describePressure(code: string) {
    if (/^Q\d{4}$/.test(code)) {
        return t("metar.pressure", String(Number(code.slice(1))));
    }
}

function describeInches(code: string) {
    if (/^A\d{4}$/.test(code)) {
        return t("metar.inches", (Number(code.slice(1)) / 100).toFixed(2));
    }
}

function describeTrendTime(code: string) {
    if (/^(FM|TL|AT)\d{4}$/.test(code)) {
        return t("metar.trendTime");
    }
}

function weatherPrefix(recent: boolean, intensity: string, body: string) {
    if (recent) {
        return t("metar.recent");
    }

    if (intensity === "-") {
        return t("metar.light");
    }

    if (intensity === "+") {
        return t("metar.heavy");
    }

    const isPrecipitation = /RA|DZ|SN|SG|PL|GR|GS|UP/.test(body);
    return isPrecipitation && !body.startsWith("VC") ? t("metar.moderate") : "";
}

/** Weather groups are an optional prefix followed by two-letter codes. */
function describeWeather(code: string) {
    const recent = code.startsWith("RE");
    const intensity = /^[+-]/.test(code) ? code.slice(0, 1) : "";
    const prefixLength = recent ? 2 : intensity.length;
    const body = code.slice(prefixLength);

    const pairs = body.match(/.{2}/g) ?? [];
    const keys = pairs.flatMap((part) =>
        isKeyOf(weatherKeys, part) ? [weatherKeys[part]] : [],
    );
    const known =
        pairs.length > 0 &&
        pairs.join("") === body &&
        keys.length === pairs.length;
    if (!known) {
        return;
    }

    return joinParts([
        weatherPrefix(recent, intensity, body),
        ...keys.map((key) => t(key)),
    ]);
}

/** Tried in order: the first description wins. */
const groupDescribers = [
    describeFixed,
    describeCorrection,
    describeTime,
    describeWind,
    describeVariation,
    describeVisibility,
    describeMiles,
    describeRunwayRange,
    describeClouds,
    describeTemperature,
    describePressure,
    describeInches,
    describeTrendTime,
    describeWeather,
];

function describeGroup(code: string) {
    for (const describe of groupDescribers) {
        const description = describe(code);
        if (description !== undefined) {
            return description;
        }
    }

    return t("metar.unknown");
}

function isWholeNumber(code: string) {
    return /^\d+$/.test(code);
}

function isMileFraction(code: string) {
    return /^\d+\/\d+SM$/.test(code);
}

export function explainMetar(report: string) {
    const tokens = report
        .trim()
        .replace(/=$/, " =")
        .split(/\s+/)
        .filter(Boolean);

    let stationSeen = false;
    return tokens.flatMap((code, index) => {
        if (tokens.slice(0, index).includes("RMK")) {
            return [];
        }

        if (code === "RMK") {
            return [
                {
                    code: tokens.slice(index).join(" "),
                    description: t("metar.remarks"),
                },
            ];
        }

        const looksLikeStation =
            /^[A-Z][A-Z0-9]{3}$/.test(code) &&
            !["AUTO", "CAVOK"].includes(code);
        if (!stationSeen && looksLikeStation) {
            stationSeen = true;
            return [{ code, description: t("metar.station", code) }];
        }

        // Statute miles such as `1 1/2SM` span two tokens.
        const next = tokens[index + 1] ?? "";
        if (isWholeNumber(code) && isMileFraction(next)) {
            const group = `${code} ${next}`;
            return [{ code: group, description: describeGroup(group) }];
        }

        const previous = tokens[index - 1] ?? "";
        if (isMileFraction(code) && isWholeNumber(previous)) {
            return [];
        }

        return [{ code, description: describeGroup(code) }];
    });
}

export function MetarHelp({ report }: { report: string }) {
    return (
        <Help id="metar-help" label={t("metar.help")} wide={true}>
            <section class="MetarHelp metar-help text-text">
                <h3 class="mt-0">{t("metar.help")}</h3>
                <code
                    class="metar metar-report block w-full rounded-sm bg-surface-hover p-3 font-mono wrap-anywhere whitespace-normal text-muted"
                    tabindex={0}
                    aria-label="METAR"
                >
                    {report}
                </code>
                <p class="metar-intro my-2 text-sm leading-[1.4]">
                    {t("metar.intro")}
                </p>
                <dl class="metar-explanations mb-0 text-sm leading-[1.4]">
                    {explainMetar(report).map(({ code, description }) => (
                        <div class="metar-group border-t border-border py-1.5">
                            <dt class="metar font-mono font-heading wrap-anywhere text-muted">
                                {code}
                            </dt>
                            <dd class="ms-0 mt-0.5">{description}</dd>
                        </div>
                    ))}
                </dl>
            </section>
        </Help>
    );
}
