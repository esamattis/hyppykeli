import { getIntlLocale } from "#app/i18n/language.ts";
import type { TranslationCatalog } from "#app/i18n/index.ts";

export const finnish = {
    "wakeLock.enable": "Pidä näyttö päällä",
    "wakeLock.disable": "Salli näytön sammuminen",
    "wakeLock.error": "Näyttöä ei voitu pitää päällä. Yritä uudelleen.",
    "fullscreen.enter": "Siirry koko näytön tilaan",
    "fullscreen.exit": "Poistu koko näytön tilasta",
    "fullscreen.error":
        "Koko näytön tilan vaihtaminen epäonnistui. Yritä uudelleen.",
    "theme.system": "Järjestelmä",
    "theme.light": "Vaalea",
    "theme.dark": "Tumma",
    "theme.toggle": (current, next) =>
        `Ulkoasu: ${current}. Vaihda tilaan ${next}.`,
    "language.label": "Kieli",
    "language.english": "Englanti",
    "language.finnish": "Suomi",
    "common.close": "Sulje",
    "common.help": "Ohje",
    "common.save": "Tallenna",
    "common.cancel": "Peruuta",
    "common.remove": "Poista",
    "common.source": "Lähde",
    "common.sources": "Lähteet",
    "common.today": "Tänään",
    "common.tomorrow": "Huomenna",
    "common.dayAfterTomorrow": "ylihuomenna",
    "common.timePrefix": "klo",
    "common.noData": "Ei tietoa",
    "common.error": "Tässä tapahtui virhe :(",
    "common.modeled": "mallinnettu",
    "common.calm": "tyyntä",
    "common.waitingCoordinates": "Odotetaan koordinaatteja…",
    "common.asTable": (title) => `${title} taulukkona`,
    "menu.label": "Valikko",
    "menu.close": "Sulje valikko",
    "menu.dropzones": "Hyppypaikat",
    "menu.saved": "Tallennetut",
    "menu.saveCurrent": "+ Tallenna nykyinen",
    "menu.home": "Etusivulle",
    "menu.reset": "Palauta oletukset",
    "menu.removeSaved": (name) => `Poista tallennettu hyppypaikka ${name}`,
    "menu.confirmRemove": "Haluatko varmasti poistaa tallennetun DZ:n?",
    "menu.namePrompt": "Nimi",
    "time.clock": (time) => `klo ${time}`,
    "weather.clock": "Kello",
    "weather.gust": "Puuska",
    "weather.groundGust": "Puuska maassa",
    "weather.wind": "Tuuli",
    "weather.direction": "Suunta",
    "weather.windVariationHelp":
        "Kovimman ja heikoimman tuulen ero viimeisen tunnin aikana.",
    "weather.directionVariationHelp":
        "Kuinka paljon tuulen suunta on vaihdellut viimeisen tunnin aikana.",
    "weather.gustVariationWarning": (change) =>
        `Puuskat ovat vaihdelleet ${change} m/s viimeisen tunnin aikana. Varoitus näytetään 8 m/s alkaen.`,
    "weather.directionVariationWarning": (change) =>
        `Tuulen suunta on vaihdellut ${change}° viimeisen tunnin aikana. Varoitus näytetään 100° alkaen.`,
    "weather.temperature": "Lämpötila",
    "weather.condensationLevelShort": "TK",
    "weather.condensationLevel": "Tiivistymiskorkeus",
    "weather.readMore": "Lue lisää",
    "weather.cloudsLow": "Pilvet L",
    "weather.cloudsMiddle": "Pilvet ML",
    "weather.rain": "Sade",
    "weather.snow": "Lumisade",
    "weather.hail": "Raesade",
    "weather.icePellets": "Jääjyväsiä",
    "weather.fog": "Sumu",
    "weather.fogTooltip": "SUMUA PERKELE",
    "weather.mist": "Utu",
    "weather.thunderstorm": "Ukkonen",
    "weather.freezing": "Jäätävä sade tai sumu",
    "weather.observations": "Havainnot",
    "weather.forecast": "Ennuste",
    "weather.clouds": "Pilvet",
    "weather.winds": "Tuulet",
    "weather.forecasts": "Ennusteet",
    "weather.licensed": "B+ Kelpparit",
    "weather.students": "Oppilaat",
    "weather.gustUnit": "Puuska (m/s)",
    "weather.windUnit": "Tuuli (m/s)",
    "weather.gustForecastUnit": "Puuskaennuste (m/s)",
    "weather.lowCloudHelp":
        "Matalakerroksen pilvien peittävyys, yleensä alle 2 kilometriä merenpinnasta.",
    "weather.middleCloudHelp":
        "Keskikerroksen pilvien peittävyys, yleensä 2–7 kilometriä merenpinnasta.",
    "weather.rainHelp": "Sateen todennäköisyys prosentteina.",
    "compass.animation": "Animaatio",
    "compass.minimize": "Pienennä tuulikompassi",
    "compass.restore": "Näytä tuulikompassi",
    "cloud.minimize": "Pienennä pilviyhteenveto",
    "cloud.restore": "Näytä pilviyhteenveto",
    "compass.help":
        "Nuoli näyttää tuulen suunnan. Sen pituus ja väri kertovat puuskan nopeuden.",
    "compass.legendSuccess": "Vihreä: alle 8 m/s",
    "compass.legendWarning":
        "Keltainen: 8–alle 11 m/s · sisempi rengas: oppilasraja",
    "compass.legendDanger":
        "Punainen: vähintään 11 m/s · ulompi rengas: kelppariraja",
    "compass.helpAnimation":
        "Animaatio toistaa viimeisen tunnin havainnot. Ilman animaatiota näet uusimman havainnon.",
    "source.openMeteoModeled": "Open-Meteo (mallinnettu)",
    "source.manualMode": "Manuaalitila",
    "error.noMetar": (code) => `Ei METAR-sanomaa kentälle ${code}.`,
    "error.stationNotFound": (id) => `Havaintoasemaa ${id} ei löytynyt.`,
    "error.stationInvalid": (id) =>
        `Havaintoasema ${id} ei taida toimia tässä.`,
    "error.coordinatesMissing":
        "Koordinaatit puuttuvat. Anna leveys- ja pituusaste tai määritä FMI:n tai Fintrafficin havaintoasema.",
    "error.noForecasts": "Ennusteita ei löytynyt.",
    "error.saveDropzone": (error) =>
        `Hyppypaikan tallentaminen tähän selaimeen epäonnistui: ${error}`,
    "error.cachedFetch": (provider, error) =>
        `${provider}: päivitys epäonnistui (${error}). Näytetään vanhentuneita välimuistin tietoja, kunnes päivitys onnistuu.`,
    "error.apiFetch": (provider, error) =>
        `${provider}: haku epäonnistui (${error}). Välimuistissa ei ole tietoja.`,
    "error.fmiFetch": (id) =>
        `Virhe Ilmatieteenlaitoksen havaintoaseman ${id} tietojen hakemisessa.`,
    "fromNow.hours": (value) =>
        new Intl.RelativeTimeFormat(getIntlLocale()).format(value, "hours"),
    "fromNow.minutes": (value) =>
        new Intl.RelativeTimeFormat(getIntlLocale()).format(value, "minutes"),
    "metar.help": "METAR-sanoma",
    "metar.intro":
        "Lue ryhmät vasemmalta oikealle. Ajat ovat UTC-aikaa ja tuulen suunnat viittaavat tosipohjoiseen. Pilvikorkeudet mitataan havaintolentopaikan maanpinnasta, eivät hyppypaikasta.",
    "metar.report": "METAR: lentopaikan määräaikainen säähavainto.",
    "metar.special":
        "SPECI: erityissäähavainto merkittävän säämuutoksen vuoksi.",
    "metar.station": (value) => `Havaintolentopaikan ICAO-tunnus: ${value}.`,
    "metar.day": (value) => `Kuukauden päivä: ${value}.`,
    "metar.utc": (value) =>
        `Havaintoaika: ${value} UTC. Z tarkoittaa UTC-aikaa (Zulu).`,
    "metar.auto": "AUTO: automaattinen säähavainto.",
    "metar.correction": "Korjattu säähavainto.",
    "metar.direction": (value) =>
        `Tuuli suunnasta ${value}° tosipohjoiseen nähden.`,
    "metar.windFormat":
        "Kolme ensimmäistä numeroa kertoo suunnan, seuraavat nopeuden ja G aloittaa puuskanopeuden. KT = solmua, MPS = m/s, KPH = km/h.",
    "metar.ndv": "NDV: näkyvyyden vaihtelua eri suunnissa ei ilmoiteta.",
    "metar.variable": "VRB: tuulen suunta vaihtelee.",
    "metar.calm": "00000: tyyntä.",
    "metar.speed": (value) => `Tuulen keskinopeus: ${value}.`,
    "metar.gust": (value) => `G: puuskat enintään ${value}.`,
    "metar.knots": "kt (solmua; 1 kt ≈ 0,514 m/s)",
    "metar.variation": (value) =>
        `Tuulen suunta vaihtelee välillä ${value}°; V erottaa rajat.`,
    "metar.visibility": (value) =>
        `Vaakanäkyvyys: ${value} m. Neljä numeroa kertoo metrit; mahdollinen kirjainosa kertoo huonoimman näkyvyyden suunnan.`,
    "metar.visibility10": "9999: vaakanäkyvyys vähintään 10 km.",
    "metar.visibility50": "0000: vaakanäkyvyys alle 50 m.",
    "metar.miles": (value) =>
        `Vaakanäkyvyys: ${value} mailia. SM tarkoittaa maamaileja; P tarkoittaa enemmän kuin ja M vähemmän kuin.`,
    "metar.cavok":
        "CAVOK: näkyvyys vähintään 10 km, ei merkittävää säätä eikä pilviä alle 5 000 jalan tai korkeimman minimisektorikorkeuden (näistä korkeampi), eikä CB- tai TCU-pilviä.",
    "metar.height": (value) =>
        `Kolme numeroa × 100 kertoo korkeuden ${value} ft lentopaikan maanpinnasta.`,
    "metar.unknownHeight": "///: korkeutta ei ole saatavilla.",
    "metar.unknownCover":
        "//////: pilvien määrää ja korkeutta ei ole saatavilla.",
    "metar.unknownType":
        "/// korkeuden jälkeen: pilven tyyppiä ei ole saatavilla.",
    "metar.tcu": "TCU: korkeaksi kasvaneita kumpupilviä.",
    "metar.skc": "SKC: taivas selkeä.",
    "metar.clr":
        "CLR: automaattinen järjestelmä ei havainnut pilviä alle 12 000 jalan.",
    "metar.temperature": (value) =>
        `Lämpötila / kastepiste: ${value} °C. M tarkoittaa miinusta; // tarkoittaa puuttuvaa tietoa.`,
    "metar.pressure": (value) =>
        `QNH: ${value} hPa, merenpinnan tasolle korjattu ilmanpaine. Q:n jälkeen on neljä numeroa.`,
    "metar.inches": (value) =>
        `Korkeusmittarin paineasetus: ${value} inHg. Jaa A:n jälkeiset neljä numeroa sadalla.`,
    "metar.rvr":
        "Kiitotienäkyvyys. R kertoo kiitotien; L/C/R tarkoittavat vasenta/keskimmäistä/oikeaa. Arvot ovat metrejä, ellei mukana ole FT; M/P tarkoittavat alle/yli, V erottaa vaihteluvälin ja U/D/N tarkoittavat paranevaa/heikkenevää/muuttumatonta.",
    "metar.nosig":
        "NOSIG: merkittäviä muutoksia ei odoteta seuraavien kahden tunnin aikana.",
    "metar.becmg":
        "BECMG: sää muuttuu; seuraavat ryhmät kuvaavat odotettua muutosta seuraavien kahden tunnin aikana.",
    "metar.tempo":
        "TEMPO: tilapäisiä sääolosuhteita odotetaan seuraavien kahden tunnin aikana.",
    "metar.trendTime":
        "Muutoksen aika: FM = alkaen, TL = asti, AT = hetkellä; neljä numeroa kertoo tunnit ja minuutit UTC-ajassa.",
    "metar.nsw": "NSW: merkittävää säätä ei odoteta.",
    "metar.recent":
        "RE: viimeaikaista säätä, jota havaittiin edellisen sanoman jälkeen mutta ei enää havaintohetkellä.",
    "metar.light": "−: heikko voimakkuus.",
    "metar.heavy": "+: voimakas.",
    "metar.moderate": "Ei voimakkuusmerkkiä: kohtalainen sade.",
    "metar.remarks":
        "RMK: seuraavat lisähuomiot käyttävät alueellisia käytäntöjä, eikä niitä pureta tässä.",
    "metar.unknown":
        "Tätä ryhmää ei pureta tässä. Kauttaviivat ilmaisevat puuttuvia tietoja; lisäryhmät voivat käyttää paikallisia käytäntöjä.",
    "metar.end": "= merkitsee sanoman loppua.",
    "metar.nil": "NIL: havaintoa ei ole saatavilla.",
    "metar.weatherVC": "VC: lähiympäristössä.",
    "metar.weatherMI": "MI: matala.",
    "metar.weatherPR": "PR: osittainen.",
    "metar.weatherBC": "BC: lauttoja.",
    "metar.weatherDR": "DR: matalaa tuiskua.",
    "metar.weatherBL": "BL: korkeaa tuiskua.",
    "metar.weatherSH": "SH: kuuroja.",
    "metar.weatherTS": "TS: ukkonen.",
    "metar.weatherFZ": "FZ: jäätävä.",
    "metar.weatherRA": "RA: vesisade.",
    "metar.weatherDZ": "DZ: tihkusade.",
    "metar.weatherSN": "SN: lumisade.",
    "metar.weatherSG": "SG: lumijyväset.",
    "metar.weatherIC": "IC: jääkiteet.",
    "metar.weatherPL": "PL: jääjyväset.",
    "metar.weatherGR": "GR: rakeet.",
    "metar.weatherGS": "GS: pienet rakeet tai lumirakeet.",
    "metar.weatherUP": "UP: tunnistamaton sade.",
    "metar.weatherFG": "FG: sumu.",
    "metar.weatherVA": "VA: vulkaaninen tuhka.",
    "metar.weatherBR": "BR: utu.",
    "metar.weatherHZ": "HZ: auer.",
    "metar.weatherDU": "DU: laaja-alainen pöly.",
    "metar.weatherFU": "FU: savu.",
    "metar.weatherSA": "SA: hiekka.",
    "metar.weatherPY": "PY: pärskeet.",
    "metar.weatherSQ": "SQ: puuskarintamat.",
    "metar.weatherPO": "PO: pöly- tai hiekkapyörteet.",
    "metar.weatherDS": "DS: pölymyrsky.",
    "metar.weatherSS": "SS: hiekkamyrsky.",
    "metar.weatherFC": "FC: suppilopilvi.",
    "cloud.none": "Ei pilviä",
    "cloud.noneObserved": "Ei havaittuja pilviä",
    "cloud.noneDescription":
        "NCD tarkoittaa, ettei automaattinen mittaus havainnut pilviä mittauksen havaintoalueella.",
    "cloud.noSignificant": "Ei merkittäviä pilviä",
    "cloud.noSignificantCoverage": "Ei merkittävää pilvisyyttä",
    "cloud.noSignificantDescription":
        "NSC tarkoittaa, ettei havaittu lentotoiminnan kannalta merkittäviä pilviä. Korkeammalla voi silti olla pilviä.",
    "cloud.few": "Muutamia pilviä",
    "cloud.fewShort": "Muutamia",
    "cloud.fewDescription":
        "FEW tarkoittaa muutamia pilviä: tämä pilvikerros peittää 1–2 kahdeksasosaa taivaasta.",
    "cloud.scattered": "Hajanaisia pilviä",
    "cloud.scatteredShort": "Hajanaisia",
    "cloud.scatteredDescription":
        "SCT tarkoittaa hajanaisia pilviä: tämä pilvikerros peittää 3–4 kahdeksasosaa taivaasta.",
    "cloud.broken": "Rakoileva pilvikatto",
    "cloud.brokenShort": "Rakoileva",
    "cloud.brokenDescription":
        "BKN tarkoittaa rakoilevaa pilvikattoa: tämä pilvikerros peittää 5–7 kahdeksasosaa taivaasta.",
    "cloud.overcast": "Täysi pilvikatto",
    "cloud.overcastDescription":
        "OVC tarkoittaa täyttä pilvikattoa: tämä pilvikerros peittää koko taivaan eli 8/8.",
    "cloud.verticalVisibility": "Pystynäkyvyys",
    "cloud.skyObscured": "Taivas peittynyt",
    "cloud.fogEmphasis": "SUMUA PERKELE",
    "cloud.verticalVisibilityDescription":
        "VV tarkoittaa pystynäkyvyyttä: kuinka korkealle maanpinnasta nähdään ylöspäin, kun sumu tai muu este peittää taivaan. Arvo ei ole mitattu pilven alaraja.",
    "cloud.cumulonimbus": "Ukkospilviä",
    "cloud.cumulonimbusHelp": "Ukkospilvien ohje",
    "cloud.cumulonimbusDescription":
        "CB tarkoittaa cumulonimbusta eli ukkospilveä. Ukkospilvi voi aiheuttaa äkillisiä muutoksia tuulen nopeudessa ja suunnassa sekä voimakkaita puuskia.",
    "cloud.cumulonimbusUnknown":
        "Havainto ei kerro ukkospilvien peittävyyttä tai korkeutta.",
    "cloud.base": "Pilven alaraja",
    "cloud.layer": "Pilvikerros",
    "cloud.cavok": "Ei pilviä alle 1 500 m",
    "cloud.cavokMessage": "Ei pilviä alle 1500M (CAVOK)",
    "cloud.observation": "Pilvihavainto",
    "cloud.observedLayers": "Havaitut pilvikerrokset",
    "cloud.source": "Pilvitietojen lähde",
    "cloud.modelledLayers": "Mallinnetut pilvet",
    "cloud.altitudeSeaLevel": "Korkeus merenpinnasta",
    "cloud.altitudeAboveDropzone": "Korkeus hyppypaikan maanpinnasta",
    "cloud.modelUnavailable": "Nykyisen tunnin pilviennuste ei ole saatavilla.",
    "cloud.modelledMeaning":
        "Mallinnettu tarkoittaa, että tietokoneen säämalli arvioi pilviä säähavaintojen ja ilmakehän muutoksia kuvaavien laskelmien avulla. Tämä on mallin arvio nykyiselle tunnille valittujen koordinaattien lähellä, ei suora pilvihavainto. Todellinen pilvipeitto ja pilvien korkeudet voivat poiketa arviosta.",
    "cloud.modelledCoverage":
        "Prosenttiluku arvioi, kuinka suuri osa mallin alueesta on pilvien peitossa tällä korkeudella. Esimerkiksi 50 % tarkoittaa, että pilvet peittävät puolet mallin alueesta tällä korkeudella. Näytetty korkeus ei ole pilven ala- tai yläraja, ja tasojen välissä olevat pilvet voivat jäädä näkymättä.",
    "cloud.modelledSummaryHelp":
        "Kortti näyttää tarkastellut tasot, joiden pilvipeitto on yli 0 %. Kuvakkeet kuvaavat kunkin tason pilvipeittoa. Korkeudet ovat hyppypaikan maanpinnasta, pyöristettyinä lähimpään 100 metriin. Kohdista tasoon tai vie osoitin sen päälle nähdäksesi pilvipeittoprosentin, ilmanpaineen ja korkeuden metrin tarkkuudella. Ei pilviä tarkoittaa, että saatavilla olevien tasojen pilvipeitto on 0 %; se ei takaa pilvetöntä taivasta.",
    "cloud.forecast": "Pilvien ennuste",
    "cloud.forecast24h": "Ennuste · 24 tuntia",
    "cloud.forecastTable": "Yksityiskohtainen pilviennuste",
    "cloud.hourlyForecast": "Pilvien tuntiennuste, vieritä sivulle",
    "cloud.cover": "Pilvipeitto",
    "cloud.totalCover": "Kokonaispilvipeite",
    "cloud.coverScale": "Pilvipeitteen väriasteikko",
    "cloud.rangeCover": (range) => `Pilvipeitto ${range}:n korkeudella`,
    "cloud.rangeCoverHelp":
        "Suurin Open-Meteon pilvipeittoprosentti saatavilla olevilta mallitasoilta hyppypaikan maanpinnasta valittua hyppylinjan uloshyppykorkeutta lähimpään mallitasoon asti, laskettuna erikseen jokaiselle tunnille. Lähin mallitaso voi olla hieman uloshyppykorkeuden yläpuolella; yhtä lähellä olevista tasoista käytetään alempaa.",
    "cloud.lowCover": "Matalat pilvet",
    "cloud.middleCover": "Keskipilvet",
    "cloud.highCover": "Korkeat pilvet",
    "cloud.middleAndLowCover": "Keski- ja alapilvet",
    "cloud.totalCoverHelp":
        "Sisältää kaikki korkeudet: ala-, keski- ja yläpilvet. Ilmatieteen laitoksen ennuste siitä, kuinka suuri osa taivaasta on pilvien peitossa kaikki pilvikerrokset huomioiden. Eri kerrosten pilvet voivat olla päällekkäin, joten kerrosten prosentteja ei voi suoraan laskea yhteen.",
    "cloud.highCoverHelp":
        "Yläpilvien alaraja on tyypillisesti noin 5–9 km maanpinnasta tai korkeammalla. Ilmatieteen laitoksen ennuste korkeiden pilvien peittämästä osuudesta taivaalla. Rivi ei sisällä keski- tai alapilviä eikä kerro pilven alarajan korkeutta.",
    "cloud.middleCoverHelp":
        "Keskipilvien alaraja on tyypillisesti noin 2–6 km maanpinnasta. Ilmatieteen laitoksen ennuste pelkkien keskipilvien peittämästä osuudesta taivaalla. Alapilvet eivät sisälly tähän lukuun; niiden yhteinen peittävyys näkyy Keski- ja alapilvet -rivillä.",
    "cloud.middleAndLowCoverHelp":
        "Sisältää ala- ja keskipilvet yhdessä, joiden alaraja on yleensä alle noin 6 km maanpinnasta. Ilmatieteen laitoksen ennuste keski- ja alapilvien yhdessä peittämästä osuudesta taivaalla. Korkeat pilvet eivät sisälly lukuun. Kerrokset voivat olla päällekkäin, joten luku ei ole keski- ja alapilvien erillisten prosenttien summa.",
    "cloud.lowCoverHelp":
        "Alapilvien alaraja on yleensä alle 2 km maanpinnasta. Ilmatieteen laitoksen ennuste matalien pilvien peittämästä osuudesta taivaalla. Luku kuvaa pilvipeittoa, ei pilven alarajan korkeutta; tiivistymiskorkeus on erillinen arvio.",
    "cloud.fmiCoverHelp":
        "0 % tarkoittaa, ettei kyseisissä kerroksissa ole pilvipeittoa, ja 100 % tarkoittaa täyttä peittoa. Prosentti on säämallin ennuste, ei pilvien todennäköisyys tai suora havainto. Korkeusvälit kuvaavat pilvilajien tyypillisiä alarajoja, eivät tarkkoja rajoja tai ennustettua pilven alarajaa.",
    "cloud.condensationForecastHelp":
        "Arvio korkeudesta maanpinnasta, jolla nousevan ilman vesihöyry alkaa tiivistyä. Lasketaan Ilmatieteen laitoksen ennustamasta lämpötilasta ja kastepisteestä ja pyöristetään lähimpään 100 metriin. Se ei ole kaikkien pilvikerrosten alarajan ennuste tai havainto. Muualla syntyneiden pilvien alaraja voi olla eri korkeudella.",
    "cloud.altitudeMeters": (altitude) => `${altitude} m`,
    "cloud.forecastTableHelp":
        "Prosentit arvioivat pilvipeittoa kullakin korkeudella tai korkeusvälillä: 0 % tarkoittaa, ettei pilvipeittoa ole, ja 100 % tarkoittaa täyttä pilvipeittoa.",
    "cloud.coverage": (value) => `${value} taivaasta`,
    "cloud.condensationEstimate": "Tiivistymiskorkeuden arvio",
    "cloud.baseHelp":
        "Pilven alaraja on pilvikerroksen pohjan korkeus havaintopaikan maanpinnasta.",
    "cloud.roundingHelp": "Kortin arvo on pyöristetty lähimpään 100 metriin.",
    "cloud.modelRoundingHelp":
        "Open-Meteon korkeudet on pyöristetty lähimpään 500 metriin. Kunkin korkeuden työkaluvihje näyttää arvon metrin tarkkuudella.",
    "cloud.metarHeightHelp":
        "METARin numerot ilmaisevat korkeuden satoina jalkoina (ft).",
    "cloud.estimateHelp": (temperature, dewPoint) =>
        `Arvio mahdollisten pilvien korkeudesta tiivistymiskorkeuden perusteella. Laskettu lämpötilasta ${temperature}°C ja kastepisteestä ${dewPoint}°C pyöristäen lähimpään 100 metriin.`,
    "cloud.estimateCaveat":
        "Arvio on järjellinen vain silloin kun pilvet ovat muodostuneet mittauspaikalla. Jos pilvet ovat muodostuneet toisaalla eri lämpötilassa ja kastepisteessä ja saapuneet tuulen mukana, arvio on todennäköisesti päin prinkkalaa.",
    "cloud.forecastHelp":
        "Tiivistymiskorkeuden ja matalien (alle 2 km) pilvien peittävyyden tuntiennuste. Vieritä sivulle nähdäksesi lisää tunteja.",
    "title.elevation": (elevation: string) => `${elevation} m merenpinnasta`,
    "title.groundTemperature": (value) => `${value}°C maassa,`,
    "title.altitudeTemperature": (value) => `${value}°C 4km:ssä`,
    "title.temperatureHelp":
        "ICAO:n ilmakehämallin mukainen lämpötilan muutos troposfäärissä (-6.5°C/km)",
    "map.loading": "Ladataan karttaa…",
    "common.retry": "Yritä uudelleen",
    "map.title": "Hyppylinja",
    "map.region": "Hyppypaikan kartta ja tuuliprofiili",
    "map.onMap": (name) => `${name} kartalla`,
    "map.ground": "Maanpinta",
    "map.fmiStation": "FMI sääasema",
    "map.fintrafficStation": "Fintraffic sääasema",
    "map.stationDistance": (km) => `Etäisyys laskeutumisalueelle: ${km} km`,
    "map.windLabelCalm": (label) => `${label}: tyyntä`,
    "map.windLabelMissing": (label) => `${label}: ei tietoa`,
    "map.windLabel": (label, speed, direction) =>
        `${label}: ${speed}, tuuli suunnasta ${direction}°`,
    "map.symbolsHelpTitle": "Symbolit",
    "map.symbolsRunHelp":
        "Suora viiva näyttää hyppylinjan. Ympyrät merkitsevät hyppääjien tai ryhmien uloshyppypaikat; vihreä on ensimmäinen ja punainen viimeinen.",
    "map.symbolsDriftHelp":
        "Paksut viivat näyttävät arvioidun vapaapudotusajautumisen avaukseen asti. Ohuet viivat näyttävät tuuliajautumisen varjon varassa laskukierroksen alkuun 300 metrissä.",
    "map.symbolsCanopyReachHelp":
        "Varjon ympyrät näyttävät avauspaikat, joista voi päästä arvioituun laskeutumispisteeseen 300 metrissä. Kullekin avauskorkeudelle on oma ympyrä; liito määrää säteen ja tuuli siirtää keskipistettä.",
    "map.symbolsWingsuitReachHelp":
        "Liitopuvun ympyrä arvioi uloshyppypaikat, joista voi päästä samaan pisteeseen: liitopuvulla avaukseen ja varjolla 300 metriin. Ensimmäiset 15 sekuntia varataan uloshyppyyn ja kääntymiseen ilman hyödyllistä liitoa. Säde on molempien liitomatkojen summa; keskipiste huomioi tuuliajautumisen molempien vaiheiden koko ajalta.",
    "map.wingsuitReachLabel": (distances) => `Liitopuvun kantama ${distances}`,
    "map.wingsuitReachUnavailable": "Liitopuvun kantama · ei saatavilla",
    "map.wingsuitReachHelp":
        "Luku on arvioidun liitopuvun kantamaympyrän säde: liitopuvun liitomatka avaukseen sekä varjon liitomatka avauksesta 300 metriin yhteensä. Ensimmäiset 15 sekuntia uloshypyn jälkeen eivät tuota hyödyllistä liitoa, sillä ne varataan uloshyppyyn ja kääntymiseen. Tuuli siirtää ympyrän keskipistettä koko lennon ajan. Ympyrä on arvio eikä takaa paluuta.",
    "map.canopyReachLabel": (distances) => `Varjon kantama ${distances}`,
    "map.canopyReachUnavailable": "Varjon kantama · tuulitiedot puuttuvat",
    "map.canopyReachHelp":
        "Luku on varjon kantamaympyrän säde: vaakasuora matka, jonka varjo voi liitää ilmamassan suhteen avauksesta 300 metriin. Tuuli siirtää ympyrän keskipistettä. Ympyrän sisältä avaamalla voi päästä arvioituun laskeutumispisteeseen.",
    "map.symbolsWindHelp":
        "Tuulinuolet ja liikkuvat viivat näyttävät, mihin tuuli puhaltaa. Pidemmät viivat tarkoittavat voimakkaampaa tuulta.",
    "map.featuresHelpTitle": "Toiminnot",
    "map.featuresHelp":
        "Tarkastele tuulia eri korkeuksilla, lisää hyppääjiä ja säädä lennon sekä vapaapudotuksen asetuksia. Siirrä ja kierrä hyppylinjaa käsin tai sijoita se automaattisesti laskeutumiskohteen suhteen ja pidä se ajan tasalla tuulten muuttuessa.",
    "map.accuracyHelpTitle": "Tarkkuus",
    "map.accuracyHelp":
        "Arviot ovat suuntaa antavia ja perustuvat ennusteisiin tai syötettyihin tuuliin. Todellinen tuuli, ajautuminen ja varjon suorituskyky voivat poiketa niistä. Kantamaympyrät käyttävät yksinkertaistettua liitomallia; ohuet viivat huomioivat vain tuuliajautumisen. Automaattinen sijoitus asettaa avaukset laskeutumispisteen tuulenpuolelle ja, jos hyppylinja on riittävän lyhyt, varjon kantaman sisään, mutta ei takaa laskeutumisalueelle pääsyä. Varmista vallitsevat olosuhteet lentäjältä ja hyppypaikalta; älä tee hyppypäätöksiä pelkän kartan perusteella.",
    "map.automaticUpdate": "Päivitä automaattisesti",
    "map.confirmJumpRunPosition": "Avaus",
    "map.centerJumpRunPosition": "Hyppylinja",
    "map.parachuteLandingPosition": "Laskeutuminen",
    "map.directionPrompt": "Vedä asettaaksesi hyppylinjan suunnan.",
    "map.averageWind": "Keskituuli",
    "map.aboveGround": "maanpinnasta",
    "map.shareFailed": "Kartan jakaminen epäonnistui.",
    "map.driftUnavailable":
        "Ajautumisarvio ei saatavilla: ylätuulitietoja puuttuu.",
    "map.automaticRunUnavailable":
        "Automaattinen sijoitus ei ole saatavilla: ajantasaisia tuulitietoja puuttuu, lentorataa ei voi lentää tai kaikkia avautumiskohtia ei voi sijoittaa kertyvän tuuliajautumisensa tuulenpuolelle.",
    "map.jumpRunUnavailable":
        "Hyppylinjan paikat eivät ole saatavilla: uloshyppykorkeuden tuulitieto puuttuu tai valittua lentorataa ei voi lentää tällä ilmanopeudella.",
    "map.jumpRunWindMissing":
        "Hyppylinjan paikat eivät ole saatavilla: uloshyppykorkeuden tuulitieto puuttuu.",
    "map.jumpRunTrackInfeasible":
        "Hyppylinjan paikat eivät ole saatavilla: valittua suuntaa ei voi lentää tällä ilmanopeudella nykyisessä tuulessa.",
    "map.directionHint":
        "Vedä hiirellä tai sormella. Avaa suuntavalikko ja paina suuntapainiketta uudelleen lopettaaksesi.",
    "toolbar.freefallValues": "Vapaapudotuksen arvot",
    "toolbar.freefall": "Vapaapudotus",
    "toolbar.canopyDrift": "Varjon tuuliajautuma",
    "toolbar.freefallDrift": "Vapaapudotusajautuma",
    "toolbar.openingDistances": "Avausten väli",
    "toolbar.openingDistancesTooltip":
        "Peräkkäisten varjon avausten väliset suorat etäisyydet; eri arvot uloshyppyjärjestyksessä.",
    "toolbar.freefallDriftTooltip":
        "Suora vaakasuora etäisyys uloshypystä avaukseen, ei kaarevan ajautumisreitin pituus. Eri arvot uloshyppyjärjestyksessä.",
    "toolbar.canopyDriftTooltip":
        "Suora vaakasuora etäisyys avauksesta laskukierroksen alkuun 300 metrissä, ei kaarevan varjoajautumisreitin pituus. Eri arvot uloshyppyjärjestyksessä.",
    "toolbar.jumpRun": "Hyppylinja",
    "toolbar.jumpRunLength": "Hyppylinjan pituus",
    "toolbar.jumpRunLengthTooltip":
        "Ensimmäisen ja viimeisen uloshypyn välinen matka maan suhteen. Laskenta huomioi tuulikorjatun maanopeuden ja uloshyppyjen välisen ajan.",
    "toolbar.removeJumper": "Poista hyppääjä",
    "toolbar.removeJumpRun": "Poista hyppylinja",
    "toolbar.positionJumpRun": "Hyppylinjan automaattinen sijoitus",
    "toolbar.positionView": "Sovita karttanäkymä hyppylinjaan",
    "toolbar.station": "Näytä sääasema",
    "toolbar.zoomIn": "Lähennä karttaa",
    "toolbar.satellite": "Satelliittikuvat",
    "toolbar.zoomOut": "Loitonna karttaa",
    "toolbar.shareMap": "Jaa hyppylinja",
    "toolbar.errors": "Virheet",
    "toolbar.restoreMap": "Palauta Hyppylinja",
    "toolbar.expandMap": "Laajenna Hyppylinja koko ikkunaan",
    "toolbar.exit": "Uloshyppy",
    "toolbar.exitTooltip": "Kaikkien hyppylinjan hyppääjien uloshyppykorkeus.",
    "toolbar.openingTooltip": "Seuraavaksi lisättävän hyppääjän avauskorkeus.",
    "toolbar.speedTooltip":
        "Seuraavaksi lisättävän hyppääjän vapaapudotusnopeus.",
    "toolbar.jumpRunDirectionTooltip": "Hyppylinjan suunta maan suhteen.",
    "toolbar.jumpRunSpeedTooltip":
        "Lentokoneen todellinen ilmanopeus. Tuuli huomioidaan maanopeuden laskennassa.",
    "toolbar.separation": "Väli",
    "toolbar.separationTooltip":
        "Peräkkäisten uloshyppyjen välinen aika hyppylinjalla.",
    "toolbar.opening": "Avaus",
    "toolbar.speed": "Nopeus",
    "toolbar.windLevels": "Tuulikorkeudet",
    "toolbar.wind": "Tuuli",
    "map.currentWinds": "Tuulet",
    "map.windBarbHelpTitle": "Tuuliväkästen lukeminen",
    "map.windBarbDirectionHelp":
        "Varsi osoittaa ympyrästä suuntaan, josta tuuli tulee. Vie osoitin korkeuden päälle tai siirrä siihen kohdistus nähdäksesi korkeuden. Valitse korkeus näyttääksesi sen tuulen kartalla. Alin tuuli on alimpana ja vapaapudotuksen keskituuli korkeuksien yläpuolella.",
    "map.windBarbSpeedHelp":
        "Laske merkkien arvot yhteen saadaksesi nopeuden solmuina. Nopeus pyöristetään lähimpään 5 solmuun. 1 solmu on noin 0,51 m/s.",
    "map.windBarbHalfHelp": "Lyhyt väkänen: 5 solmua (≈ 2,6 m/s).",
    "map.windBarbFullHelp": "Pitkä väkänen: 10 solmua (≈ 5,1 m/s).",
    "map.windBarbFlagHelp": "Kolmio: 50 solmua (≈ 25,7 m/s).",
    "map.windBarbCombinedHelp":
        "Pitkä ja lyhyt väkänen: 10 + 5 = 15 solmua (≈ 7,7 m/s).",
    "map.windBarbCalmHelp": "Ympyrä ilman vartta tarkoittaa tyyntä.",
    "map.windBarbMissingHelp":
        "Kysymysmerkki tarkoittaa, ettei tuulitietoa ole saatavilla.",
    "settings.jumpRunDirectionHelp":
        "Lentoradan suunta maan suhteen: 0°/360° pohjoinen, 90° itä, 180° etelä ja 270° länsi. Tuulikorjaus määrittää lentokoneen nokan suunnan, jolla tätä lentorataa seurataan. Suunnan muuttaminen tässä pitää keskimmäisen ennustetun avautumiskohdan paikallaan (parillisella ryhmämäärällä kahden keskimmäisen avautumiskohdan puoliväli). Vapaa kierto vetämällä pitää uloshyppyjonon keskikohdan paikallaan. Puuttuvat tuulitiedot tai lentorata, jota ei voi lentää valitulla ilmanopeudella, voivat estää laskennan.",
    "settings.elevation": "Hyppypaikan korkeus merenpinnasta (m)",
    "settings.elevationTooltip": "Korjaa tuuli- ja pilvikorkeudet.",
    "settings.elevationHelp":
        "Hyppypaikan korkeus merenpinnasta. Käytetään tuulilaskelmien ja Open-Meteon pilvikorkeuksien korjaamiseen. Ennusteen tuulikorkeudet mitataan merenpinnasta; vähentämällä niistä tämä korkeus saadaan korkeudet hyppypaikan maanpinnasta vapaapudotuksen, lentokoneen tuulikorjauksen ja varjon tuuliajautumisen laskentaan.",
    "settings.altitudeReferenceHelp":
        "Uloshyppy- ja avauskorkeudet mitataan hyppypaikan maanpinnasta. Vapaapudotus, lentokoneen tuulikorjaus ja varjon varassa tapahtuva ajautuminen lasketaan ennusteen geopotentiaalikorkeuksista, joista vähennetään asetettu hyppypaikan korkeus merenpinnasta. Käsin syötetyillä tuulilla käytetään syötettyjä korkeuksia hyppypaikan maanpinnasta. Korkeudet pyöristetään vain näytettäessä; ympäröivää maastoa ei mallinneta.",
    "settings.freefallSpeedHelp":
        "Vapaapudotusarviossa käytettävä pystysuuntainen rajanopeus. Laskennan pystynopeus alkaa nollasta, ja arvio huomioi lentokoneelta perityn etenemisnopeuden. Tuulen muutokset vaikuttavat hyppääjään vähitellen. Esivalinnat asettavat vain tämän nopeuden; ne eivät mallinna vaakasuuntaista liukumista tai liitopuvun liitoa.",
    "settings.nextJumperHelp":
        "Nämä arvot koskevat myöhemmin lisättäviä hyppääjiä sekä oletusryhmää, kun hyppylinja luodaan ensimmäisen kerran.",
    "settings.jumpRun": "Hyppylinjan asetukset",
    "settings.jumpRunDirection": "Hyppylinjan suunta",
    "settings.defaultJumperCount": "Hyppyryhmien oletusmäärä",
    "settings.defaultJumperCountTooltip":
        "Määrittää ryhmämäärän uutta hyppylinjaa luotaessa.",
    "settings.defaultJumperCountHelp":
        "Hyppyryhmien määrä, kun hyppylinja sijoitetaan ensimmäisen kerran eikä sen hyppääjälistaa ole muokattu. Jokainen ryhmä käyttää lisättävän hyppääjän asetuksia. Arvon muuttaminen ei muuta olemassa olevan hyppylinjan kokoa; lisää tai poista hyppääjiä listassa.",
    "settings.exitHeight": "Uloshyppykorkeus (m)",
    "settings.exitHeightTooltip":
        "Määrittää vapaapudotuskorkeuden ja lentokoneen tuulikorjauksen.",
    "settings.openingHeight": "Avauskorkeus (m)",
    "settings.freefallSpeed": "Vapaapudotusnopeus (km/h)",
    "settings.jumpRunSpeed": "Todellinen ilmanopeus (km/h)",
    "settings.jumpRunSpeedTooltip":
        "Vaikuttaa uloshyppykohtien väleihin ja etenemiseen vapaapudotuksessa.",
    "settings.wingsuitGlideRatio": "Liitopuvun liitoluku (:1)",
    "settings.wingsuitGlideRatioTooltip":
        "Määrittää liitopuvun osuuden yhteiskantamasta.",
    "settings.wingsuitGlideRatioHelp":
        "Vaakasuora matka tyynessä ilmassa jokaista vajottua metriä kohti: 1,6 tarkoittaa liitolukua 1,6:1. Ensimmäiset 15 sekuntia uloshypyn jälkeen eivät tuota hyödyllistä liitoa, sillä ne varataan uloshyppyyn ja kääntymiseen. Yhteinen säde = max(0, uloshyppykorkeus − avauskorkeus − 15 s × vajoamisnopeus metreinä sekunnissa) × liitopuvun liitoluku + varjon kantamaympyrän säde. Yhteinen kaikille liitopuvun ympyröille. Liitoluvun ja vajoamisnopeuden tulee kuvata samaa lentotilaa.",
    "settings.wingsuitDescentRate": "Liitopuvun vajoamisnopeus (km/h)",
    "settings.wingsuitDescentRateTooltip":
        "Pystynopeus: vaikuttaa tuulisiirtymään ja uloshypyn sekä kääntymisen kantamavaraan.",
    "settings.wingsuitDescentRateHelp":
        "Liitopuvun kantamaympyröiden vakio pystysuora vajoamisnopeus kilometreinä tunnissa, yhteinen kaikille hyppääjille. Oletus on 80 km/h. Pienempi nopeus pidentää lentoaikaa ja lisää tuuliajautumista ennen avausta sekä kuluttaa vähemmän korkeutta ensimmäisten 15 sekunnin aikana, jolloin hyödyllistä liitoa ei synny. Vaakasuora ilmanopeus näiden 15 sekunnin jälkeen on liitoluku kertaa vajoamisnopeus. Asetukset vaikuttavat kantamaympyröihin; vapaapudotusajautuman reitit ja automaattinen sijoittelu käyttävät edelleen kunkin hyppääjän vapaapudotusnopeutta.",
    "settings.canopyGlideRatio": "Varjon liitoluku (:1)",
    "settings.canopyGlideRatioTooltip": "Määrittää kantamaympyrän koon.",
    "settings.canopyGlideRatioHelp":
        "Vaakasuuntainen matka tyynessä jokaista vajottua metriä kohti: 3 tarkoittaa liitolukua 3:1. Arvo on yhteinen kaikille hyppääjille ja sitä käytetään varjon kantamaympyröissä ja hyppylinjan automaattisessa sijoituksessa, joissa laskukierrokseen varataan 300 m. Ympyrän säde on liitoluku kerrottuna avauskorkeuden ja 300 metrin erotuksella. Suurempi liitoluku kasvattaa ympyröitä. Liitoluvun ja vajoamisnopeuden tulee kuvata samaa varjon lentotilaa.",
    "settings.canopyDescentRate": "Varjon vajoamisnopeus (m/s)",
    "settings.canopyDescentRateTooltip":
        "Määrittää varjon ajautumisen ja ympyrän siirtymän, ei kokoa.",
    "settings.canopyDescentRateHelp":
        "Varjon vakio pystysuuntainen vajoamisnopeus, joka on yhteinen kaikille hyppääjille. Sitä käytetään varjon tuuliajautumisviivoissa, hyppylinjan automaattisessa sijoituksessa ja kantamaympyröiden tuulisiirtymässä. Pienempi nopeus pidentää aikaa varjon varassa ja lisää tuuliajautumista. Se muuttaa ympyröiden tuulisiirtymää, mutta niiden koon määräävät liitoluku ja avauskorkeus. Vaakasuuntainen ilmanopeus on liitoluku kerrottuna vajoamisnopeudella.",
    "settings.jumperInterval": "Hyppääjien porrastus (s)",
    "settings.jumperIntervalTooltip":
        "Määrittää hyppyryhmien uloshyppykohtien välimatkan.",
    "settings.jumperIntervalHelp":
        "Peräkkäisten hyppyryhmien uloshyppyjen välinen aika sekunteina. Sama aikaväli koskee jokaista hyppylinjan ryhmää. Lentokoneen maanopeus, jossa huomioidaan tuuli uloshyppykorkeudella, määrää uloshyppykohtien välimatkan. Erilaiset vapaapudotusnopeudet ja avauskorkeudet voivat tuottaa erilaiset avautumiskohtien välit.",
    "settings.nextJumper": "Lisää hyppääjä",
    "settings.currentJumpers": "Hyppääjät",
    "settings.jumpers": "Hyppääjät / hyppyryhmät",
    "settings.setJumpRunDirection": "Kierrä vetämällä",
    "settings.turnJumpRunIntoWind": "Käännä valittuun tuuleen",
    "settings.resetJumpRunDirection": "Palauta oletussuunta",
    "settings.rotateJumpRunClockwise": "Kierrä 90° oikealle",
    "settings.rotateJumpRunCounterclockwise": "Kierrä 90° vasemmalle",
    "settings.addJumper": "Lisää hyppääjä",
    "settings.jumper": (number) => `Hyppääjä ${number}`,
    "settings.removeJumper": (number) => `Poista hyppääjä ${number}`,
    "settings.speedExplanation":
        "Syötä todellinen ilmanopeus (TAS), ei mittarinopeutta (IAS). Uloshyppykorkeuden tuulen avulla lasketaan maanopeus valitulla lentoradalla. Maanopeus ja uloshyppyjen aikaväli määräävät uloshyppykohtien välimatkan. Vapaapudotusarvio huomioi myös lentokoneelta perityn etenemisnopeuden.",
    "settings.exitExplanation":
        "Uloshyppykorkeus on yhteinen kaikille hyppääjille. Sen on oltava jokaisen olemassa olevan hyppääjän avauskorkeutta sekä lisättävälle hyppääjälle asetettua avauskorkeutta ylempänä. Korkeampi uloshyppy antaa yleensä enemmän aikaa vapaapudotusajautumiselle. Uloshyppykorkeuden tuuli vaikuttaa lentokoneen tuulikorjaukseen ja maanopeuteen hyppylinjalla.",
    "settings.profileRange":
        "Avauskorkeuden on oltava vähintään 800 m hyppypaikan maanpinnasta ja uloshyppykorkeuden alapuolella. Tuulet interpoloidaan korkeustasojen välillä. Saatavilla olevan tuuliprofiilin ylä- ja alapuolella käytetään lähintä tasoa.",
    "settings.openingRange":
        "Korkeus, johon ennustettu vapaapudotusreitti päättyy. Sen on oltava vähintään 800 m ja uloshyppykorkeutta alempana. Matalampi avaus antaa yleensä enemmän aikaa vapaapudotusajautumiselle.",
    "highWinds.title": "ECMWF Ylätuuliennusteet",
    "highWinds.helpForecast":
        "Nämä ovat ennusteita, eivät mittaushavaintoja. Sovellus pyytää Open-Meteon rajapinnasta tuntikohtaisen tuulen nopeuden ja suunnan ennustesijainnin koordinaateille.",
    "highWinds.helpLevels":
        "Arvot tulevat painepinnoilta 1 000, 925, 850, 700, 600, 500 ja 400 hPa. Rivien korkeudet ovat nykyisen tai ensimmäisen saatavilla olevan jakson korkeuksia merenpinnasta, pyöristettyinä 500 metriin. Rivien ja solujen työkaluvihjeet näyttävät korkeudet metrin tarkkuudella; muiden jaksojen korkeudet voivat poiketa näistä.",
    "highWinds.helpPeriods":
        "Kooste näyttää kolmen tunnin jaksot. Meneillään oleva jakso käyttää nykyisen tunnin ennustetta, ja muut jaksot ovat kolmen tuntiennusteen keskiarvoja. Tarkat tiedot näyttävät jokaisen tunnin erikseen. Kartta interpoloi tuulet tuntiennusteiden välillä. Tiedot haetaan kullekin sijainnille enintään kerran tunnissa ja säilytetään selaimen välimuistissa.",
    "highWinds.showSummary": "Näytä kooste",
    "highWinds.showDetails": "Näytä tarkat tiedot",
    "footer.airfieldElevation": "Lentokentän korkeus meren pinnasta",
    "footer.observationStation": "Havaintotiedot haettu havaintoasemalta",
    "footer.and": "ja",
    "footer.code": "Koodi",
    "manual.active": "Manuaalitila käytössä.",
    "manual.manualValues": "Käytössä on käsin syötettyjä arvoja.",
    "manual.edit": "Muokkaa",
    "manual.restore": "Palauta oikeat tiedot",
    "manual.title": "Manuaalitila",
    "manual.metar": "METAR-teksti",
    "manual.upperTitle": "Open-Meteon tuulet nykyiselle tunnille",
    "manual.altitude": "Korkeus maasta (m)",
    "manual.belowGroundHelp":
        "Maanpinnan tasolla tai sen alapuolella olevia rivejä ei käytetä ajautumislaskennassa.",
    "manual.driftHelp":
        "Tuulet vaikuttavat lentokoneen maanopeuteen sekä arvioituun ajautumiseen vapaapudotuksessa ja varjon varassa.",
    "manual.upperHelp":
        "Korvaa ennuste syöttämällä mitatut tuulet. Korkeudet ovat hyppypaikan maanpinnasta. Tyhjät kentät käyttävät ennusteen oletusarvoja. Maatuuli tulee alla olevista havainnoista.",
    "manual.description":
        "Käsin syötetyt arvot tallennetaan osoitteen MANUAL_-parametreihin. Tyhjä METAR-kenttä käyttää oikeita tietoja.",
    "manual.capture": "Tallenna nykyiset arvot manuaaliarvoiksi",
    "manual.copyUrl": "Kopioi URL",
    "manual.clear": "Tyhjennä manuaaliarvot",
    "manual.resetUpperWinds": "Palauta ennustetuulet",
    "manual.resetGroundObservations": "Palauta oikeat havainnot",
    "manual.groundTitle": "Maanpinnan havainnot viimeiseltä tunnilta",
    "manual.minutesAgo": "Min sitten",
    "manual.observationAge": (minutes) => `${minutes} min sitten`,
    "manual.meanWindUnit": "Keski (m/s)",
    "manual.directionUnit": "Suunta (°)",
    "manual.saved": "Nykyiset arvot tallennettu osoitteeseen.",
    "manual.copied": "Osoite kopioitu.",
    "manual.copyFailed":
        "Kopiointi ei onnistunut. Kopioi osoite alla olevasta kentästä.",
    "manual.windInvalid":
        "Tarkista korkeuden, tuulen nopeuden ja suunnan sallitut rajat.",
    "manual.metarInvalid":
        "METAR-tekstin lukeminen epäonnistui. Tarkista teksti.",
    "manual.observationsInvalid": "Tarkista havaintojen tuuliarvot ja suunnat.",
    "manual.immediate":
        "Muokkaukset tulevat voimaan heti ja tallentuvat osoitteeseen.",
    "manual.shareUrl": "Jaettava osoite",
    "manual.groundHelp":
        "Uusin rivi on nykyinen maanpinnan tuuli. Taulukon muokkaus korvaa viimeisen tunnin havainnot. Tuuliarvon tyhjentäminen palauttaa oikean havainnon. Suunta −1 tarkoittaa vaihtelevaa tuulta.",
    "manual.meanWind": "Keskituuli",
    "manual.queryString": "Kyselymerkkijono",
    "footer.stationDistance": (km) => `Etäisyys havaintoasemalle ${km} km.`,
    "footer.disclaimer":
        "Tietojen käyttö omalla vastuulla. Ei takeita että tiedot ovat oikein.",
    "footer.logbook": "Psst, onko tarvetta hyppypäiväkirjalle? Tsekkaa",
    "title.edit": "Muokkaa nimeä",
    "forecast.location": "Ennuste on tehty alueelle",
    "title.emptyName": "Tyhjä nimi palauttaa automaattisen nimen.",
    "landing.dropzones": "Hyppypaikat",
    "landing.complete": "Seuraaville hyppypaikoille löytyy kattavat säätiedot:",
    "landing.partial":
        "Vajaavaiset tiedot löytyvät myös seuraaville paikoille:",
    "landing.mapRegion": "Valitse DZ:n sijainti kartalta",
    "landing.useLocation": "Käytä nykyistä sijaintiani",
    "landing.clear": (label) => `Tyhjennä ${label}`,
    "landing.coordinatesMissing": "Koordinaatit puuttuvat",
    "landing.stationOrCoordinates":
        "Anna koordinaatit tai FMI:n tai Fintrafficin havaintoaseman tunnus.",
    "landing.create": "Luo hyppypaikka",
    "landing.coordinates": "DZ koordinaatit",
    "landing.mapHelp":
        "Avaa hyppypaikka napsauttamalla sen merkkiä tai luo uusi hyppypaikka napsauttamalla muualle kartalla.",
    "landing.mapCreate": "Luo hyppypaikka",
    "landing.placeSearch": "Hae luodaksesi hyppypaikan",
    "landing.search": "Hae",
    "landing.searching": "Haetaan…",
    "landing.searchResults": "Paikkahaun tulokset",
    "landing.searchEmpty":
        "Paikkoja ei löytynyt. Kokeile toista nimeä tai osoitetta.",
    "landing.searchError": "Paikkahaku epäonnistui. Yritä uudelleen.",
    "landing.optional": "valinnainen",
    "landing.stationSource": "Havaintojen lähde",
    "landing.onlyNameRequired":
        "Vain nimi on pakollinen. Kaikki muut kentät ovat valinnaisia.",
    "landing.latitude": "Leveysaste",
    "landing.longitude": "Pituusaste",
    "landing.decimal": "Desimaalimuodossa.",
    "landing.other": "Muut tiedot",
    "landing.name": "Nimi",
    "landing.nameInput": "nimi",
    "landing.latitudeInput": "leveysaste",
    "landing.longitudeInput": "pituusaste",
    "landing.locationGroup": "Hyppypaikan sijainti",
    "landing.weatherGroup": "Säähavainnot",
    "landing.jumpRunGroup": "Hyppylinjan oletukset",
    "landing.defaultJumpRunDirection": "Hyppylinjan oletussuunta",
    "landing.defaultJumpRunDirectionHelp":
        "Asteina (0–360). Yleensä kiitotien suunta.",
    "landing.defaultExitAltitude": "Uloshyppykorkeuden oletus (m)",
    "landing.defaultExitAltitudeHelp":
        "Metreinä hyppypaikan maanpinnasta. Korkeuden on oltava yli 800 m.",
    "landing.defaultJumperCount": "Hyppyryhmien oletusmäärä",
    "landing.defaultJumperCountHelp":
        "Käytetään hyppylinjan automaattisessa luonnissa.",
    "landing.fmiHelp": "Hae Ilmatieteenlaitoksen havaintoaseman FMISID",
    "landing.here": "täältä",
    "landing.roadStation": "Fintraffic sääasema",
    "landing.roadHelp": "Hae aseman ID",
    "landing.icaoHelp":
        "Nelikirjaiminen lentokentän tunnus, esim. EFUT. Käytetään METAR-sanomiin ja pilvihavaintoihin.",
    "landing.createButton": "Luo",
    "landing.savedLocally":
        "Hyppypaikka tallennetaan vain tähän selaimeen. Hyppypaikan voi jakaa muille jakamalla sen linkin.",
    "landing.partialJamijarvi":
        "– Jämijärvi. Ei METAR-sanomia, havaintoasema kaukana.",
    "landing.partialAlavus":
        "– Alavus. Ei METAR-sanomia, käytetään tieliikenteen säähavaintoasemaa.",
    "landing.partialVesivehmaa":
        "– Vesivehmaa, Asikkala. Vain METAR-sanomat ja ennusteet.",
    "landing.partialImmola": "– Immola. Ei METAR-sanomia.",
    "landing.partialMeripuisto":
        "– Meripuisto, Helsinki. EFKH:n havainnot ja METAR-sanomat.",
    "landing.partialYyteri":
        "– Yyteri, Pori. Ei METAR-sanomia, käytetään tieliikenteen säähavaintoasemaa.",
} satisfies TranslationCatalog;
