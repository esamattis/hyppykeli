/** Read shared CSS tokens, including local overrides for canvas and map renderers. */
export function getTheme(element: Element = document.documentElement) {
    const styles = getComputedStyle(element);
    return {
        success: styles.getPropertyValue("--color-success").trim(),
        text: styles.getPropertyValue("--color-text").trim(),
        border: styles.getPropertyValue("--color-border").trim(),
        mapDirection: styles.getPropertyValue("--color-map-direction").trim(),
        mapFirstJumper: styles
            .getPropertyValue("--color-map-first-jumper")
            .trim(),
        mapLastJumper: styles
            .getPropertyValue("--color-map-last-jumper")
            .trim(),
        mapOutline: styles.getPropertyValue("--color-map-outline").trim(),
        mapDrift: styles.getPropertyValue("--color-map-drift").trim(),
        mapWingsuitReach: styles
            .getPropertyValue("--color-map-wingsuit-reach")
            .trim(),
        mapCanopyReach: styles
            .getPropertyValue("--color-map-canopy-reach")
            .trim(),
        mapWind: styles.getPropertyValue("--color-map-wind").trim(),
        mapWindHalo: styles.getPropertyValue("--color-map-wind-halo").trim(),
        primary: styles.getPropertyValue("--color-primary").trim(),
        sky: styles.getPropertyValue("--color-sky").trim(),
        warning: styles.getPropertyValue("--color-warning").trim(),
        danger: styles.getPropertyValue("--color-danger").trim(),
        muted: styles.getPropertyValue("--color-muted").trim(),
        surface: styles.getPropertyValue("--color-surface").trim(),
        font: styles.getPropertyValue("--font-sans").trim(),
        fontSize: parseFloat(styles.getPropertyValue("--text-px-12")),
    };
}
