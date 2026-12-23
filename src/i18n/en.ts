import { getIntlLocale } from "#app/i18n/language.ts";

export const english = {
    "wakeLock.enable": "Keep screen on",
    "wakeLock.disable": "Allow screen to sleep",
    "wakeLock.error": "Unable to keep screen on. Try again.",
    "fullscreen.enter": "Enter fullscreen",
    "fullscreen.exit": "Exit fullscreen",
    "fullscreen.error": "Unable to change fullscreen. Try again.",
    "theme.system": "System",
    "theme.light": "Light",
    "theme.dark": "Dark",
    "theme.toggle": (current: string, next: string) =>
        `Appearance: ${current}. Switch to ${next}.`,
    "language.label": "Language",
    "language.english": "English",
    "language.finnish": "Finnish",
    "common.close": "Close",
    "common.help": "Help",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.remove": "Remove",
    "common.source": "Source",
    "common.sources": "Sources",
    "common.today": "Today",
    "common.tomorrow": "Tomorrow",
    "common.dayAfterTomorrow": "the day after tomorrow",
    "common.timePrefix": "at",
    "common.noData": "No data",
    "common.error": "Something went wrong :(",
    "common.modeled": "modeled",
    "common.calm": "calm",
    "common.waitingCoordinates": "Waiting for coordinates…",
    "common.asTable": (title: string) => `${title} as a table`,
    "menu.label": "Menu",
    "menu.close": "Close menu",
    "menu.dropzones": "Dropzones",
    "menu.saved": "Saved",
    "menu.saveCurrent": "+ Save current",
    "menu.home": "Home",
    "menu.reset": "Reset",
    "menu.removeSaved": (name: string) => `Remove saved dropzone ${name}`,
    "menu.confirmRemove": "Are you sure you want to remove the saved DZ?",
    "menu.namePrompt": "Name",
    "time.clock": (time: string) => `at ${time}`,
    "weather.clock": "Time",
    "weather.gust": "Gust",
    "weather.groundGust": "Ground gust",
    "weather.wind": "Wind",
    "weather.direction": "Direction",
    "weather.windVariationHelp":
        "Difference between the strongest and weakest wind in the last hour.",
    "weather.directionVariationHelp":
        "How much the wind direction has varied in the last hour.",
    "weather.gustVariationWarning": (change: string) =>
        `Gusts have varied by ${change} m/s in the last hour. A warning is shown from 8 m/s.`,
    "weather.directionVariationWarning": (change: string) =>
        `The wind direction has varied by ${change}° in the last hour. A warning is shown from 100°.`,
    "weather.temperature": "Temperature",
    "weather.condensationLevelShort": "LCL",
    "weather.condensationLevel": "Lifted condensation level",
    "weather.readMore": "Read more",
    "weather.cloudsLow": "Clouds L",
    "weather.cloudsMiddle": "Clouds ML",
    "weather.rain": "Rain",
    "weather.snow": "Snow",
    "weather.hail": "Hail",
    "weather.icePellets": "Ice pellets",
    "weather.fog": "Fog",
    "weather.fogTooltip": "Fog",
    "weather.mist": "Mist",
    "weather.thunderstorm": "Thunderstorm",
    "weather.freezing": "Freezing precipitation or fog",
    "weather.observations": "Observations",
    "weather.forecast": "Forecast",
    "weather.clouds": "Clouds",
    "weather.winds": "Winds",
    "weather.forecasts": "Forecasts",
    "weather.licensed": "B+ licence holders",
    "weather.students": "Students",
    "weather.gustUnit": "Gust (m/s)",
    "weather.windUnit": "Wind (m/s)",
    "weather.gustForecastUnit": "Gust forecast (m/s)",
    "weather.lowCloudHelp":
        "Coverage of low-level clouds, usually below 2 kilometres (about 6,500 feet) above sea level.",
    "weather.middleCloudHelp":
        "Coverage of mid-level clouds, usually 2–7 kilometres (about 6,500–23,000 feet) above sea level.",
    "weather.rainHelp": "Probability of precipitation as a percentage.",
    "compass.animation": "Animation",
    "compass.minimize": "Minimize wind compass",
    "compass.restore": "Show wind compass",
    "cloud.minimize": "Minimize cloud summary",
    "cloud.restore": "Show cloud summary",
    "compass.help":
        "The arrow shows wind direction. Its length and color show gust speed.",
    "compass.legendSuccess": "Green: below 8 m/s",
    "compass.legendWarning":
        "Amber: 8 to below 11 m/s · inner ring: student limit",
    "compass.legendDanger": "Red: 11 m/s or more · outer ring: licence limit",
    "compass.helpAnimation":
        "Animation replays the last hour. Turn it off to show the latest reading.",
    "source.openMeteoModeled": "Open-Meteo (modeled)",
    "source.manualMode": "Manual mode",
    "error.noMetar": (code: string) => `No METAR message for ${code}.`,
    "error.stationNotFound": (id: string) =>
        `Observation station ${id} was not found.`,
    "error.stationInvalid": (id: string) =>
        `Observation station ${id} does not appear to work here.`,
    "error.coordinatesMissing":
        "Coordinates are missing. Enter latitude and longitude or select an FMI or Fintraffic observation station.",
    "error.noForecasts": "No forecasts found.",
    "error.saveDropzone": (error: string) =>
        `Could not save the dropzone in this browser: ${error}`,
    "error.cachedFetch": (provider: string, error: string) =>
        `${provider}: refresh failed (${error}). Showing stale cached data until a refresh succeeds.`,
    "error.apiFetch": (provider: string, error: string) =>
        `${provider}: fetch failed (${error}). No cached data available.`,
    "error.fmiFetch": (id: string) =>
        `Error retrieving data from FMI observation station ${id}.`,
    "fromNow.hours": (value: number) =>
        new Intl.RelativeTimeFormat(getIntlLocale()).format(value, "hours"),
    "fromNow.minutes": (value: number) =>
        new Intl.RelativeTimeFormat(getIntlLocale()).format(value, "minutes"),
    "metar.help": "METAR report",
    "metar.intro":
        "Read the groups from left to right. Times are UTC; wind directions refer to true north. Cloud heights are above the reporting aerodrome, not the dropzone.",
    "metar.report": "METAR: routine aerodrome weather report.",
    "metar.special":
        "SPECI: special report issued when weather changes significantly.",
    "metar.station": (value: string) =>
        `ICAO identifier of the reporting aerodrome: ${value}.`,
    "metar.day": (value: string) => `Day of the month: ${value}.`,
    "metar.utc": (value: string) =>
        `Observation time: ${value} UTC. Z means UTC (Zulu).`,
    "metar.auto": "AUTO: automatic observation.",
    "metar.correction": "Corrected report.",
    "metar.direction": (value: string) => `Wind from ${value}° true north.`,
    "metar.windFormat":
        "The first three digits give direction, the next digits speed, and G introduces gusts. KT = knots, MPS = m/s, KPH = km/h.",
    "metar.ndv": "NDV: no directional visibility variation is reported.",
    "metar.variable": "VRB: variable wind direction.",
    "metar.calm": "00000: calm wind.",
    "metar.speed": (value: string) => `Mean wind speed: ${value}.`,
    "metar.gust": (value: string) => `G: gusts up to ${value}.`,
    "metar.knots": "kt (knots; 1 kt ≈ 0.514 m/s)",
    "metar.variation": (value: string) =>
        `Wind direction varies between ${value}°; V separates the limits.`,
    "metar.visibility": (value: string) =>
        `Horizontal visibility: ${value} m. Four digits give metres; a suffix gives the direction of minimum visibility.`,
    "metar.visibility10": "9999: horizontal visibility 10 km or more.",
    "metar.visibility50": "0000: horizontal visibility less than 50 m.",
    "metar.miles": (value: string) =>
        `Horizontal visibility: ${value} statute miles. SM means statute miles; P means more than, M means less than.`,
    "metar.cavok":
        "CAVOK: visibility at least 10 km, no significant weather, no clouds below 5,000 ft or the highest minimum sector altitude (whichever is higher), and no CB or TCU clouds.",
    "metar.height": (value: string) =>
        `The three digits × 100 give a height of ${value} ft above the aerodrome.`,
    "metar.unknownHeight": "///: height unavailable.",
    "metar.unknownCover": "//////: cloud amount and height unavailable.",
    "metar.unknownType": "/// after the height: cloud type unavailable.",
    "metar.tcu": "TCU: towering cumulus clouds.",
    "metar.skc": "SKC: sky clear.",
    "metar.clr":
        "CLR: no clouds detected below 12,000 ft by the automatic system.",
    "metar.temperature": (value: string) =>
        `Temperature / dew point: ${value} °C. M means minus; // means unavailable.`,
    "metar.pressure": (value: string) =>
        `QNH: ${value} hPa, pressure adjusted to sea level. Q is followed by four digits.`,
    "metar.inches": (value: string) =>
        `Altimeter setting: ${value} inHg. Divide the four digits after A by 100.`,
    "metar.rvr":
        "Runway visual range. R identifies the runway; L/C/R mean left/centre/right. Values are metres unless FT is present; M/P mean below/above, V separates a variable range, and U/D/N mean increasing/decreasing/no change.",
    "metar.nosig":
        "NOSIG: no significant change expected in the next two hours.",
    "metar.becmg":
        "BECMG: becoming; the following groups describe an expected change in the next two hours.",
    "metar.tempo":
        "TEMPO: temporary conditions expected in the next two hours.",
    "metar.trendTime":
        "Trend timing: FM = from, TL = until, AT = at; the four digits are hours and minutes in UTC.",
    "metar.nsw": "NSW: no significant weather expected.",
    "metar.recent":
        "RE: recent weather, observed since the previous report but no longer present.",
    "metar.light": "−: light intensity.",
    "metar.heavy": "+: heavy intensity.",
    "metar.moderate": "No intensity sign: moderate precipitation.",
    "metar.remarks":
        "RMK: supplementary remarks follow. These groups use regional conventions and are not decoded here.",
    "metar.unknown":
        "This group is not decoded here. Slashes indicate missing data; additional groups may use local conventions.",
    "metar.end": "= marks the end of the report.",
    "metar.nil": "NIL: no observation available.",
    "metar.weatherVC": "VC: in the vicinity.",
    "metar.weatherMI": "MI: shallow.",
    "metar.weatherPR": "PR: partial.",
    "metar.weatherBC": "BC: patches.",
    "metar.weatherDR": "DR: low drifting.",
    "metar.weatherBL": "BL: blowing.",
    "metar.weatherSH": "SH: showers.",
    "metar.weatherTS": "TS: thunderstorm.",
    "metar.weatherFZ": "FZ: freezing.",
    "metar.weatherRA": "RA: rain.",
    "metar.weatherDZ": "DZ: drizzle.",
    "metar.weatherSN": "SN: snow.",
    "metar.weatherSG": "SG: snow grains.",
    "metar.weatherIC": "IC: ice crystals.",
    "metar.weatherPL": "PL: ice pellets.",
    "metar.weatherGR": "GR: hail.",
    "metar.weatherGS": "GS: small hail or snow pellets.",
    "metar.weatherUP": "UP: unknown precipitation.",
    "metar.weatherFG": "FG: fog.",
    "metar.weatherVA": "VA: volcanic ash.",
    "metar.weatherBR": "BR: mist.",
    "metar.weatherHZ": "HZ: haze.",
    "metar.weatherDU": "DU: widespread dust.",
    "metar.weatherFU": "FU: smoke.",
    "metar.weatherSA": "SA: sand.",
    "metar.weatherPY": "PY: spray.",
    "metar.weatherSQ": "SQ: squalls.",
    "metar.weatherPO": "PO: dust or sand whirls.",
    "metar.weatherDS": "DS: duststorm.",
    "metar.weatherSS": "SS: sandstorm.",
    "metar.weatherFC": "FC: funnel cloud.",
    "cloud.none": "No clouds",
    "cloud.noneObserved": "No clouds observed",
    "cloud.noneDescription":
        "NCD means the automatic measurement did not detect clouds within its observation range.",
    "cloud.noSignificant": "No significant clouds",
    "cloud.noSignificantCoverage": "No significant cloud cover",
    "cloud.noSignificantDescription":
        "NSC means no clouds significant to aviation were observed. Clouds may still exist higher up.",
    "cloud.few": "Few clouds",
    "cloud.fewShort": "Few",
    "cloud.fewDescription":
        "FEW means this layer covers 1–2 eighths of the sky.",
    "cloud.scattered": "Scattered clouds",
    "cloud.scatteredShort": "Scattered",
    "cloud.scatteredDescription":
        "SCT means this layer covers 3–4 eighths of the sky.",
    "cloud.broken": "Broken cloud cover",
    "cloud.brokenShort": "Broken",
    "cloud.brokenDescription":
        "BKN means this layer covers 5–7 eighths of the sky.",
    "cloud.overcast": "Overcast",
    "cloud.overcastDescription":
        "OVC means the layer covers the entire sky, or 8/8.",
    "cloud.verticalVisibility": "Vertical visibility",
    "cloud.skyObscured": "Sky obscured",
    "cloud.fogEmphasis": "FOG",
    "cloud.verticalVisibilityDescription":
        "VV is how far upward can be seen when fog or another obstruction obscures the sky. It is not a measured cloud base.",
    "cloud.cumulonimbus": "Cumulonimbus clouds",
    "cloud.cumulonimbusHelp": "Cumulonimbus help",
    "cloud.cumulonimbusDescription":
        "CB means cumulonimbus, or a thunderstorm cloud. It can cause sudden changes in wind speed and direction and strong gusts.",
    "cloud.cumulonimbusUnknown":
        "The observation does not specify cumulonimbus coverage or height.",
    "cloud.base": "Cloud base",
    "cloud.layer": "Cloud layer",
    "cloud.cavok": "No clouds below 1,500 m",
    "cloud.cavokMessage": "No clouds below 1500M (CAVOK)",
    "cloud.observation": "Cloud observation",
    "cloud.observedLayers": "Observed cloud layers",
    "cloud.source": "Cloud data source",
    "cloud.modelledLayers": "Modelled clouds",
    "cloud.altitudeSeaLevel": "Altitude above sea level",
    "cloud.altitudeAboveDropzone": "Height above dropzone",
    "cloud.modelUnavailable": "Current cloud forecast unavailable.",
    "cloud.modelledMeaning":
        "Modelled means a computer weather model estimates the clouds using weather observations and calculations of how the atmosphere changes. This is the model's estimate for the current hour near the selected coordinates, rather than a direct cloud observation. Actual cloud cover and heights may differ.",
    "cloud.modelledCoverage":
        "The percentage estimates the part of the model's area covered by clouds at this altitude. For example, 50% means clouds cover half of the model's area at this altitude. The sampled altitude is not a cloud base or top, and clouds between the sampled levels may be missed.",
    "cloud.modelledSummaryHelp":
        "The card shows sampled levels with cloud cover greater than 0%. Icons indicate cloud cover at each level. Heights are above the dropzone ground, rounded to the nearest 100 metres. Focus or hover over a level to see its cloud cover percentage, pressure and height to the nearest metre. No clouds means the available sampled levels have 0% cover; it does not guarantee a clear sky.",
    "cloud.forecast": "Cloud forecast",
    "cloud.forecast24h": "Forecast · 24 hours",
    "cloud.forecastTable": "Detailed cloud forecast",
    "cloud.hourlyForecast": "Hourly cloud forecast, scroll horizontally",
    "cloud.cover": "Cloud cover",
    "cloud.totalCover": "Total cloud cover",
    "cloud.coverScale": "Cloud cover color scale",
    "cloud.rangeCover": (range: string) => `Cloud cover at ${range}`,
    "cloud.rangeCoverHelp":
        "The highest Open-Meteo cloud cover percentage among the available sampled levels from the dropzone ground through the level closest to the selected jump-run exit altitude, calculated separately for each hour. The closest level may be slightly above the exit altitude; equally close levels use the lower one.",
    "cloud.lowCover": "Low cloud cover",
    "cloud.middleCover": "Middle cloud cover",
    "cloud.highCover": "High cloud cover",
    "cloud.middleAndLowCover": "Middle and low cloud cover",
    "cloud.totalCoverHelp":
        "Covers all altitudes: low, middle and high clouds. FMI's forecast of the fraction of sky covered by clouds across all cloud layers. Overlapping layers mean the individual cover percentages cannot simply be added together.",
    "cloud.highCoverHelp":
        "High-cloud bases are typically around 5–9 km above ground or higher. FMI's forecast of the fraction of sky covered by high clouds. This row excludes middle and low clouds and does not show the height of the cloud base.",
    "cloud.middleCoverHelp":
        "Middle-cloud bases are typically around 2–6 km above ground. FMI's forecast of the fraction of sky covered by middle clouds only. Low clouds are excluded; their combined cover is shown in the Middle and low cloud cover row.",
    "cloud.middleAndLowCoverHelp":
        "Covers low and middle clouds together, with bases generally below about 6 km above ground. FMI's combined forecast of the fraction of sky covered by middle and low clouds. High clouds are excluded. Because layers can overlap, this is not the sum of the separate middle and low percentages.",
    "cloud.lowCoverHelp":
        "Low-cloud bases are generally below 2 km above ground. FMI's forecast of the fraction of sky covered by low clouds. This describes cloud cover, not the height of the cloud base; the condensation level is a separate estimate.",
    "cloud.fmiCoverHelp":
        "0% means no cloud cover in the indicated layers and 100% means complete cover. The percentage is a weather-model forecast, not a probability of clouds or a direct observation. The altitude ranges describe typical cloud-base categories, not exact limits or a predicted cloud-base height.",
    "cloud.condensationForecastHelp":
        "An estimate of the height above ground where rising air would begin to condense, calculated from FMI's forecast temperature and dew point and rounded to the nearest 100 metres. It is not a forecast or observation of every cloud layer's base. Clouds formed elsewhere can have a different base.",
    "cloud.altitudeMeters": (altitude: string) => `${altitude} m`,
    "cloud.forecastTableHelp":
        "Percentages estimate cloud cover at each altitude or altitude range: 0% means no cover and 100% means complete cover.",
    "cloud.coverage": (value: string) => `${value} of sky`,
    "cloud.condensationEstimate": "Condensation level estimate",
    "cloud.baseHelp":
        "Cloud base is the height of the bottom of the cloud layer above the observation site's ground level.",
    "cloud.roundingHelp":
        "The card value is rounded to the nearest 100 metres.",
    "cloud.modelRoundingHelp":
        "Open-Meteo altitudes are rounded to the nearest 500 metres. Each altitude has a tooltip showing its value to the nearest metre.",
    "cloud.metarHeightHelp":
        "The METAR digits express altitude in hundreds of feet (ft).",
    "cloud.estimateHelp": (temperature: string, dewPoint: string) =>
        `An estimate of potential cloud height based on the lifted condensation level. Calculated from a temperature of ${temperature}°C and a dew point of ${dewPoint}°C, rounded to the nearest 100 metres.`,
    "cloud.estimateCaveat":
        "The estimate is meaningful only when the clouds formed at the observation site. If they formed elsewhere under different temperature and dew-point conditions and arrived with the wind, the estimate is likely inaccurate.",
    "cloud.forecastHelp":
        "Hourly forecast of the condensation level and low-cloud coverage below 2 km. Scroll horizontally for more hours.",
    "title.elevation": (elevation: string) => `${elevation} m above sea level`,
    "title.groundTemperature": (value: string) => `${value}°C ground,`,
    "title.altitudeTemperature": (value: string) => `${value}°C at 4 km`,
    "title.temperatureHelp":
        "Temperature change according to the ICAO standard atmosphere in the troposphere (-6.5°C/km)",
    "map.loading": "Loading map…",
    "common.retry": "Try again",
    "map.title": "Jump run",
    "map.region": "Dropzone map and wind profile",
    "map.onMap": (name: string) => `${name} on map`,
    "map.ground": "Ground",
    "map.fmiStation": "FMI weather station",
    "map.fintrafficStation": "Fintraffic weather station",
    "map.stationDistance": (km: string) => `Distance to landing area: ${km} km`,
    "map.windLabelCalm": (label: string) => `${label}: calm`,
    "map.windLabelMissing": (label: string) => `${label}: no data`,
    "map.windLabel": (label: string, speed: string, direction: number) =>
        `${label}: ${speed}, wind from ${direction}°`,
    "map.symbolsHelpTitle": "Symbols",
    "map.symbolsRunHelp":
        "The straight line shows the jump run. Circles mark exits for each jumper or group; green is first and red is last.",
    "map.symbolsDriftHelp":
        "Thick paths show estimated freefall drift to opening. Thin paths show wind drift under canopy to landing pattern entry at 300 m.",
    "map.symbolsCanopyReachHelp":
        "Canopy circles show opening positions that can reach the predicted landing target at 300 m. One circle per opening altitude; glide sets its radius and wind shifts its centre.",
    "map.symbolsWingsuitReachHelp":
        "The wingsuit circle estimates exit positions that can reach the same target: wingsuit flight to opening, then canopy flight to 300 m. The first 15 seconds allow for exit and turning with no useful wingsuit glide. Its radius adds both glide ranges; its centre accounts for wind drift throughout both phases.",
    "map.wingsuitReachLabel": (distances: string) =>
        `Wingsuit reach ${distances}`,
    "map.wingsuitReachUnavailable": "Wingsuit reach · unavailable",
    "map.wingsuitReachHelp":
        "The number is the estimated wingsuit reach circle’s radius: wingsuit glide to opening, plus canopy glide from opening to 300 m. The first 15 seconds after exit contribute no useful wingsuit glide to allow for exit and turning. Wind shifts the circle’s centre throughout the flight. The circle is an estimate, not a guaranteed return boundary.",
    "map.canopyReachLabel": (distances: string) => `Canopy reach ${distances}`,
    "map.canopyReachUnavailable": "Canopy reach · no wind data",
    "map.canopyReachHelp":
        "The number is the canopy reach circle’s radius: the horizontal distance the canopy can glide through the air from opening to 300 m. Wind shifts the circle’s centre. Openings inside the circle can reach the predicted landing target.",
    "map.symbolsWindHelp":
        "Wind arrows and moving lines show where the wind flows. Longer lines mean stronger wind.",
    "map.featuresHelpTitle": "Features",
    "map.featuresHelp":
        "Explore winds at different heights, add jumpers, and adjust flight and freefall settings. Position and rotate the run manually, or place it automatically relative to a landing target and keep it updated as winds change.",
    "map.accuracyHelpTitle": "Accuracy",
    "map.accuracyHelp":
        "These are rough planning estimates based on forecasts or entered winds. Actual winds, drift, and canopy performance may differ. Reach circles use a simplified glide model; thin paths use wind drift only. Automatic placement places openings upwind of the landing point and, when the run is short enough, within canopy reach of it, but does not guarantee reaching the landing area. Check current conditions with the pilot and dropzone; do not base jump decisions on this map alone.",
    "map.automaticUpdate": "Update automatically",
    "map.confirmJumpRunPosition": "Opening",
    "map.centerJumpRunPosition": "Jump run",
    "map.parachuteLandingPosition": "Landing",
    "map.directionPrompt": "Drag to set the jump-run direction.",
    "map.averageWind": "Average wind",
    "map.aboveGround": "above ground",
    "map.shareFailed": "Sharing the map failed.",
    "map.driftUnavailable":
        "Drift estimate unavailable: upper-wind data is missing.",
    "map.automaticRunUnavailable":
        "Automatic placement unavailable: current wind data is missing, the track cannot be flown, or all openings cannot be placed upwind of their accumulated canopy drift.",
    "map.jumpRunUnavailable":
        "Jump-run positions unavailable: exit-altitude wind is missing or the selected track cannot be flown at this airspeed.",
    "map.jumpRunWindMissing":
        "Jump run unavailable: wind data at exit altitude is missing.",
    "map.jumpRunTrackInfeasible":
        "Jump run unavailable: the selected direction cannot be flown at this airspeed in the current wind.",
    "map.directionHint":
        "Drag with the mouse or a finger. Open the direction menu and press the direction button again to finish.",
    "toolbar.freefallValues": "Freefall values",
    "toolbar.freefall": "Freefall",
    "toolbar.canopyDrift": "Canopy drift",
    "toolbar.freefallDrift": "Freefall drift",
    "toolbar.openingDistances": "Opening separation",
    "toolbar.openingDistancesTooltip":
        "Straight-line distances between consecutive canopy openings; distinct values in exit order.",
    "toolbar.freefallDriftTooltip":
        "Straight-line horizontal distance from exit to opening, not the length of the curved drift path. Distinct values in exit order.",
    "toolbar.canopyDriftTooltip":
        "Straight-line horizontal distance from opening to landing pattern entry at 300 m, not the length of the curved canopy drift path. Distinct values in exit order.",
    "toolbar.jumpRun": "Jump run",
    "toolbar.jumpRunLength": "Jump run length",
    "toolbar.jumpRunLengthTooltip":
        "Distance over the ground from the first exit to the last, using wind-adjusted ground speed and the time between exits.",
    "toolbar.removeJumper": "Remove jumper",
    "toolbar.removeJumpRun": "Remove jump run",
    "toolbar.positionJumpRun": "Automatic jump run position",
    "toolbar.positionView": "Fit map to jump run",
    "toolbar.station": "Show weather station",
    "toolbar.zoomIn": "Zoom in",
    "toolbar.satellite": "Satellite imagery",
    "toolbar.zoomOut": "Zoom out",
    "toolbar.shareMap": "Share jump run",
    "toolbar.errors": "Errors",
    "toolbar.restoreMap": "Restore jump run",
    "toolbar.expandMap": "Expand jump run to full window",
    "toolbar.exit": "Exit",
    "toolbar.exitTooltip":
        "Exit altitude used for all jumpers on the jump run.",
    "toolbar.openingTooltip": "Opening altitude for the next jumper you add.",
    "toolbar.speedTooltip": "Freefall speed for the next jumper you add.",
    "toolbar.jumpRunDirectionTooltip": "Jump-run direction over the ground.",
    "toolbar.jumpRunSpeedTooltip":
        "Aircraft true airspeed. Wind is accounted for when calculating ground speed.",
    "toolbar.separation": "Separation",
    "toolbar.separationTooltip":
        "Time between consecutive jumper exits on the jump run.",
    "toolbar.opening": "Opening",
    "toolbar.speed": "Speed",
    "toolbar.windLevels": "Wind levels",
    "toolbar.wind": "Wind",
    "map.currentWinds": "Winds",
    "map.windBarbHelpTitle": "Reading wind barbs",
    "map.windBarbDirectionHelp":
        "The shaft points from the circle toward the direction the wind comes from. Hover or focus a level to see its altitude; select it to show that wind on the map. The lowest wind is at the bottom, with the average freefall wind above the altitude levels.",
    "map.windBarbSpeedHelp":
        "Add the markings to read the speed in knots. Speeds are rounded to the nearest 5 knots. 1 knot is approximately 0.51 m/s.",
    "map.windBarbHalfHelp": "Short barb: 5 knots (≈ 2.6 m/s).",
    "map.windBarbFullHelp": "Long barb: 10 knots (≈ 5.1 m/s).",
    "map.windBarbFlagHelp": "Triangle: 50 knots (≈ 25.7 m/s).",
    "map.windBarbCombinedHelp":
        "A long and a short barb: 10 + 5 = 15 knots (≈ 7.7 m/s).",
    "map.windBarbCalmHelp": "A circle without a shaft means calm wind.",
    "map.windBarbMissingHelp":
        "A question mark means wind data is unavailable.",

    "settings.jumpRunDirectionHelp":
        "Direction of travel over the ground: 0°/360° north, 90° east, 180° south, and 270° west. Wind correction determines the aircraft heading needed to follow this track. Changing direction here keeps the central predicted opening point fixed (the midpoint of the two middle openings for an even number of groups). Free rotation by dragging keeps the middle of the exit sequence fixed. Missing wind data or a track that cannot be flown at the selected airspeed can prevent the calculation.",
    "settings.elevation": "Dropzone elevation (m)",
    "settings.elevationTooltip": "Adjusts wind and cloud heights.",
    "settings.elevationHelp":
        "Dropzone height above sea level. Used to adjust wind calculations and Open-Meteo cloud heights. Forecast wind heights are measured above sea level; subtracting this elevation gives heights above the dropzone for freefall, aircraft wind correction, and canopy drift.",
    "settings.altitudeReferenceHelp":
        "Exit and opening altitudes are heights above the dropzone. Freefall, aircraft wind correction, and canopy drift use forecast geopotential heights minus the configured dropzone elevation. Manual winds use the entered heights above the dropzone. Heights are rounded only for display; surrounding terrain is not modelled.",
    "settings.freefallSpeedHelp":
        "The vertical terminal speed used in the freefall estimate. The calculation starts with zero vertical speed and includes forward movement inherited from the aircraft. Wind changes affect the jumper gradually. Presets set only this speed; they do not model horizontal tracking or wingsuit glide.",
    "settings.nextJumperHelp":
        "These values apply to subsequently added jumpers and the default group when first creating a run.",
    "settings.jumpRun": "Jump run settings",
    "settings.jumpRunDirection": "Jump run direction",
    "settings.defaultJumperCount": "Default jump group count",
    "settings.defaultJumperCountTooltip":
        "Sets group count when creating a jump run.",
    "settings.defaultJumperCountHelp":
        "Number of jump groups created when first positioning a jump run, if its jumper list has not been customized. Each group uses the next-jumper settings. Changing this value does not resize an existing run; add or remove jumpers in the list instead.",
    "settings.exitHeight": "Exit altitude (m)",
    "settings.exitHeightTooltip":
        "Sets freefall height and aircraft wind correction.",
    "settings.openingHeight": "Opening altitude (m)",
    "settings.freefallSpeed": "Freefall speed (km/h)",
    "settings.jumpRunSpeed": "True airspeed (km/h)",
    "settings.jumpRunSpeedTooltip":
        "Affects exit spacing and forward movement in freefall.",
    "settings.wingsuitGlideRatio": "Wingsuit glide ratio (:1)",
    "settings.wingsuitGlideRatioTooltip":
        "Sets the wingsuit part of the combined range.",
    "settings.wingsuitGlideRatioHelp":
        "Horizontal distance per metre descended in still air: 1.6 means 1.6:1. The first 15 seconds after exit contribute no useful glide to allow for exit and turning. Combined radius = max(0, exit height − opening height − 15 s × descent rate in m/s) × wingsuit glide ratio + canopy reach radius. Shared by all wingsuit circles. Glide ratio and descent rate should describe the same flight mode.",
    "settings.wingsuitDescentRate": "Wingsuit descent rate (km/h)",
    "settings.wingsuitDescentRateTooltip":
        "Vertical speed: affects wind offset and the exit-and-turn range allowance.",
    "settings.wingsuitDescentRateHelp":
        "Constant vertical descent speed in km/h for wingsuit reach circles, shared by all jumpers. The default is 80 km/h. A lower rate gives more time in flight and more wind drift before opening, and consumes less altitude during the initial 15 seconds with no useful glide. Forward airspeed after those 15 seconds is glide ratio multiplied by descent rate. These settings affect reach circles; freefall drift paths and automatic placement still use each jumper’s freefall speed.",
    "settings.canopyGlideRatio": "Canopy glide ratio (:1)",
    "settings.canopyGlideRatioTooltip": "Sets reach circle size.",
    "settings.canopyGlideRatioHelp":
        "Still-air horizontal distance per metre descended: 3 means 3:1. Shared by all jumpers and used for canopy reach circles and automatic jump run placement, reserving 300 m for the landing pattern. Circle radius is (opening height − 300 m) × glide ratio. A higher ratio makes the circles larger. Glide ratio and descent rate should describe the same canopy flight mode.",
    "settings.canopyDescentRate": "Canopy descent rate (m/s)",
    "settings.canopyDescentRateTooltip":
        "Sets canopy drift and circle offset, not size.",
    "settings.canopyDescentRateHelp":
        "Constant vertical descent speed under canopy, shared by all jumpers. Used for canopy drift paths, automatic jump run placement, and the wind shift of reach circles. A lower rate gives more time under canopy and more wind drift. It changes the circles’ wind offset, while their size is determined by glide ratio and opening altitude. Forward airspeed is glide ratio multiplied by descent rate.",
    "settings.jumperInterval": "Jumper separation (s)",
    "settings.jumperIntervalTooltip": "Sets the spacing between group exits.",
    "settings.jumperIntervalHelp":
        "Time in seconds between consecutive jump group exits. The same interval applies to every group on the jump run. The aircraft’s ground speed, including wind at exit altitude, determines the distance between exit points. Different freefall speeds and opening altitudes can produce different spacing between opening points.",
    "settings.nextJumper": "Add jumper",
    "settings.currentJumpers": "Jumpers",
    "settings.jumpers": "Jumpers / jump groups",
    "settings.setJumpRunDirection": "Rotate by dragging",
    "settings.turnJumpRunIntoWind": "Turn into selected wind",
    "settings.resetJumpRunDirection": "Reset to default",
    "settings.rotateJumpRunClockwise": "Rotate 90° right",
    "settings.rotateJumpRunCounterclockwise": "Rotate 90° left",
    "settings.addJumper": "Add jumper",
    "settings.jumper": (number: number) => `Jumper ${number}`,
    "settings.removeJumper": (number: number) => `Remove jumper ${number}`,
    "settings.speedExplanation":
        "Enter true airspeed (TAS), not indicated airspeed (IAS). Wind at exit altitude is used to calculate ground speed along the selected ground track. Ground speed and the exit interval determine the distance between exit points. The freefall estimate also includes forward movement inherited from the aircraft.",
    "settings.exitExplanation":
        "The exit altitude is shared by all jumpers. It must be above every existing jumper’s opening altitude and the opening altitude set for the next jumper. Higher exits generally give more time for freefall drift. Wind at exit altitude affects aircraft wind correction and ground speed along the jump run.",
    "settings.profileRange":
        "Opening must be at least 800 m above the dropzone and below exit. Winds are interpolated between altitude levels. Above or below the available wind profile, the closest level is used.",
    "settings.openingRange":
        "Altitude where the predicted freefall path ends. It must be at least 800 m and below exit altitude. Lower openings generally allow more time for freefall drift.",
    "highWinds.title": "ECMWF upper-wind forecasts",
    "highWinds.helpForecast":
        "These are forecasts, not measurements. The app requests hourly wind speed and direction from Open-Meteo for the forecast coordinates.",
    "highWinds.helpLevels":
        "The values come from the 1,000, 925, 850, 700, 600, 500, and 400 hPa pressure levels. Row heights use the current period, or the first available period, above sea level and are rounded to 500 m. Row and cell tooltips show heights to the nearest metre; other periods may have different heights.",
    "highWinds.helpPeriods":
        "The summary shows three-hour periods. The current period uses the forecast for the current hour; other periods average three hourly forecasts. Details shows every hour separately. The map interpolates between hourly forecasts. Data for each location is fetched at most once per hour and cached in the browser.",
    "highWinds.showSummary": "Show summary",
    "highWinds.showDetails": "Show details",
    "footer.airfieldElevation": "Airfield elevation above sea level",
    "footer.observationStation": "Observation data retrieved from station",
    "footer.and": "and",
    "footer.code": "Code",
    "manual.active": "Manual mode active.",
    "manual.manualValues": "Manually entered values are in use.",
    "manual.edit": "Edit",
    "manual.restore": "Restore real data",
    "manual.title": "Manual mode",
    "manual.metar": "METAR text",
    "manual.upperTitle": "Open-Meteo winds for the current hour",
    "manual.altitude": "Height above ground (m)",
    "manual.belowGroundHelp":
        "Rows at or below ground level are excluded from drift calculations.",
    "manual.driftHelp":
        "These winds affect aircraft ground speed and estimated freefall and canopy drift.",
    "manual.upperHelp":
        "Enter measured winds to replace the forecast. Heights are above the dropzone ground level. Empty fields use forecast defaults. Ground wind comes from the observations below.",
    "manual.description":
        "Manual values are stored in MANUAL_ URL parameters. An empty METAR field uses real data.",
    "manual.capture": "Save current values as manual values",
    "manual.copyUrl": "Copy URL",
    "manual.clear": "Clear manual values",
    "manual.resetUpperWinds": "Restore forecast winds",
    "manual.resetGroundObservations": "Restore live observations",
    "manual.groundTitle": "Ground observations from the last hour",
    "manual.minutesAgo": "Minutes ago",
    "manual.observationAge": (minutes: number) => `${minutes} min ago`,
    "manual.meanWindUnit": "Mean (m/s)",
    "manual.directionUnit": "Direction (°)",
    "manual.saved": "Current values saved in the URL.",
    "manual.copied": "URL copied.",
    "manual.copyFailed": "Copy failed. Copy the URL from the field below.",
    "manual.windInvalid":
        "Check the allowed height, wind speed and direction ranges.",
    "manual.metarInvalid": "Could not parse the METAR text. Check the text.",
    "manual.observationsInvalid":
        "Check the observation wind values and directions.",
    "manual.immediate":
        "Changes take effect immediately and are stored in the URL.",
    "manual.shareUrl": "Shareable URL",
    "manual.groundHelp":
        "The newest row is the current ground wind. Editing the table replaces the last hour of observations. Clearing a wind value restores the live observation. Direction −1 means variable wind.",
    "manual.meanWind": "Mean wind",
    "manual.queryString": "Query string",
    "footer.stationDistance": (km: string) =>
        `Distance to observation station: ${km} km.`,
    "footer.disclaimer":
        "Use the data at your own risk. No guarantee is made that it is correct.",
    "footer.logbook": "Psst, need a skydiving logbook? Check out",
    "title.edit": "Edit name",
    "forecast.location": "The forecast is for the area",
    "title.emptyName":
        "An empty name restores the automatically generated name.",
    "landing.dropzones": "Dropzones",
    "landing.complete":
        "Comprehensive weather data is available for these dropzones:",
    "landing.partial": "Partial data is also available for these locations:",
    "landing.mapRegion": "Select the DZ location on the map",
    "landing.useLocation": "Use my current location",
    "landing.clear": (label: string) => `Clear ${label}`,
    "landing.coordinatesMissing": "Coordinates are missing",
    "landing.stationOrCoordinates":
        "Enter coordinates or an FMI or Fintraffic observation station ID.",
    "landing.create": "Create a dropzone",
    "landing.coordinates": "DZ coordinates",
    "landing.mapHelp":
        "Open a dropzone by clicking its pin, or click elsewhere to create a new dropzone.",
    "landing.mapCreate": "Create Dropzone",
    "landing.placeSearch": "Search to create a dropzone",
    "landing.search": "Search",
    "landing.searching": "Searching…",
    "landing.searchResults": "Place search results",
    "landing.searchEmpty": "No places found. Try a different name or address.",
    "landing.searchError": "Place search failed. Please try again.",
    "landing.optional": "optional",
    "landing.stationSource": "Observation source",
    "landing.onlyNameRequired":
        "Only the name is required. All other fields are optional.",
    "landing.latitude": "Latitude",
    "landing.longitude": "Longitude",
    "landing.decimal": "In decimal format.",
    "landing.other": "Other information",
    "landing.name": "Name",
    "landing.nameInput": "name",
    "landing.latitudeInput": "latitude",
    "landing.longitudeInput": "longitude",
    "landing.locationGroup": "Dropzone location",
    "landing.weatherGroup": "Weather observations",
    "landing.jumpRunGroup": "Jump run defaults",
    "landing.defaultJumpRunDirection": "Default jump run direction",
    "landing.defaultJumpRunDirectionHelp":
        "In degrees (0–360). Usually the runway direction.",
    "landing.defaultExitAltitude": "Default exit altitude (m)",
    "landing.defaultExitAltitudeHelp":
        "Metres above the dropzone ground. Must be greater than 800 m.",
    "landing.defaultJumperCount": "Default jump group count",
    "landing.defaultJumperCountHelp":
        "Used when automatically creating a jump run.",
    "landing.fmiHelp": "Find the FMISID of an FMI observation station",
    "landing.here": "here",
    "landing.roadStation": "Fintraffic weather station",
    "landing.roadHelp": "Find the station ID",
    "landing.icaoHelp":
        "Four-letter airport identifier, e.g. EFUT. Used for METAR reports and cloud observations.",
    "landing.createButton": "Create",
    "landing.savedLocally":
        "The dropzone is saved only in this browser. Share the dropzone by sharing its link.",
    "landing.partialJamijarvi":
        "– Jämijärvi. No METAR messages; the observation station is far away.",
    "landing.partialAlavus":
        "– Alavus. No METAR messages; a road weather observation station is used.",
    "landing.partialVesivehmaa":
        "– Vesivehmaa, Asikkala. METAR messages and forecasts only.",
    "landing.partialImmola": "– Immola. No METAR messages.",
    "landing.partialMeripuisto":
        "– Meripuisto, Helsinki. EFHK observations and METAR messages.",
    "landing.partialYyteri":
        "– Yyteri, Pori. No METAR messages; a road weather observation station is used.",
};
