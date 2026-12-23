/**
 * Both languages are always in the markup so search engines find either one.
 * CSS shows the one matching <html lang>, which src/headInit.ts sets before the
 * first paint.
 */
export function Introduction() {
    return (
        <>
            <section
                class="Introduction contents [html[lang=fi]_&]:hidden"
                lang="en"
            >
                <p>
                    Hyppykeli.fi is a weather service for skydivers, providing
                    current observations and forecasts for wind gusts,
                    direction, cloud coverage, and cloud height. Data comes from{" "}
                    <a href="https://www.ilmatieteenlaitos.fi/avoin-data">
                        FMI observation stations
                    </a>{" "}
                    and{" "}
                    <a href="https://www.digitraffic.fi/tieliikenne/">
                        Digitraffic road weather stations
                    </a>
                    . Upper-wind forecasts come from{" "}
                    <a href="https://open-meteo.com/">Open-Meteo</a>, and METAR
                    messages from the <a href="https://flyk.com">Flyk.com</a>{" "}
                    API.
                </p>
                <p>
                    Forecasts are available anywhere in Finland, but useful
                    observations require a nearby observation station.
                </p>
                <p>
                    The service was created by{" "}
                    <a href="https://esamatti.fi">Esa-Matti Suuronen</a> with
                    help from other skydiving nerds and is free for everyone.
                    The GPL-licensed source code is available on{" "}
                    <a href="https://github.com/esamattis/hyppykeli">GitHub.</a>
                </p>
            </section>
            <section
                class="Introduction contents [html:not([lang=fi])_&]:hidden"
                lang="fi"
            >
                <p>
                    Hyppykeli.fi on laskuvarjohyppääjien sääpalvelu, joka
                    tarjoaa ajankohtaisia havaintotietoja sekä ennusteita tuulen
                    puuskasta, suunnasta sekä pilvien määrästä ja korkeudesta.
                    Tiedot haetaan{" "}
                    <a href="https://www.ilmatieteenlaitos.fi/avoin-data">
                        Ilmatieteen laitoksen havaintoasemilta
                    </a>{" "}
                    ja{" "}
                    <a href="https://www.digitraffic.fi/tieliikenne/">
                        Digitrafficin tiesääasemilta
                    </a>
                    . Ylätuulien ennusteet haetaan{" "}
                    <a href="https://open-meteo.com/">Open-Meteosta</a> ja
                    METAR-sanomat <a href="https://flyk.com">Flyk.comin</a>{" "}
                    rajapinnasta.
                </p>
                <p>
                    Ennusteet voidaan tehdä minne tahansa Suomeen, mutta
                    hyödyllisiä havaintotietoja on saatavilla vain, jos
                    havaintoasema on lähellä.
                </p>
                <p>
                    Palvelun on luonut{" "}
                    <a href="https://esamatti.fi">Esa-Matti Suuronen</a> muiden
                    nörttihyppääjien avustuksella. Palvelu on ilmainen ja avoin
                    kaikille. GPL-lisensoitu lähdekoodi löytyy{" "}
                    <a href="https://github.com/esamattis/hyppykeli">
                        GitHubista.
                    </a>
                </p>
            </section>
        </>
    );
}
