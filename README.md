# [hyppykeli.fi](https://hyppykeli.fi)

Vanha hyppykeli.fi mätäni. Tässä on uusi (2024) joka ehkä toimii paremmin.

Säädata haetaan suoraan CORssilla Ilmatieteen laitoksen APIsta ilman varsinaista backendiä.

Asenna riippuvuudet komennolla `mise exec -- pnpm install` ja käynnistä
kehityspalvelin komennolla `mise exec -- pnpm run dev`. Muutokset `src`
hakemistossa näkyvät heti selaimessa.

Deploy tapahtuu kun tämän repon `main` branchiin tehdään push. Sivusto buildataan
komennolla `pnpm run build` hakemistoon `dist`. PR:t tervetulleita

Tää on TypeScriptillä, [Preactilla](https://preactjs.com/) ja
[Vitellä](https://vite.dev/) toteutettu appi. Etusivu renderöidään buildissa valmiiksi
HTML:ksi hakukoneita varten. Graaffeja piirretään [Chart.js v4](https://www.chartjs.org/):lla
ja kartta [Leafletillä](https://leafletjs.com/). Ei oteta enempää kirjastoja mukaan ylläpito taakan välttämiseksi.

Playwright-testit: asenna Chromium komennolla
`mise exec -- pnpm exec playwright install chromium` ja aja testit komennolla
`mise exec -- pnpm test`. Testit käynnistävät omat palvelimensa portteihin 8491 ja
8492 ja testaavat työpöytä- ja mobiilinäkymät sekä tuotantobuildin.
Ulkoiset pyynnöt estetään. Jäljitys on oletuksena pois päältä. Sen voi ottaa
käyttöön komennolla `mise exec -- pnpm run test:e2e --trace=on`.
