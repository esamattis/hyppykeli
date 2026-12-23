import { hydrate } from "preact";
import { startLanguage } from "#app/i18n/language.ts";
import { LandingPage } from "#app/landing/LandingPage.tsx";
import { redirectToDz } from "#app/landing/redirect.ts";
import { getRootElement } from "#app/shared/getRootElement.ts";
import { startTooltips } from "#app/shared/tooltipEvents.ts";
import { startTheme } from "#app/state/theme.ts";

redirectToDz();

// The markup was prerendered with the default language and theme. Hydrate with
// the same defaults first, then switch to what the visitor uses.
hydrate(<LandingPage />, getRootElement());
startLanguage();
startTheme();
startTooltips();
