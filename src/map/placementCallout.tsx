import { t } from "#app/i18n/index.ts";
import { Button } from "#app/shared/Button.tsx";
import { DomEvent, point, popup } from "leaflet";
import { render } from "preact";
import type { JumpRunPlacement } from "#app/map/types.ts";
import type { LatLngLiteral, Map as LeafletMap, Popup } from "leaflet";

export type PlacementCallout = ReturnType<typeof openPlacementCallout>;

/** Ask what to place at the selected point: run center, opening or landing. */
export function openPlacementCallout(
    leafletMap: LeafletMap,
    target: LatLngLiteral,
    onChoose: (placement: JumpRunPlacement) => void,
) {
    const container = leafletMap.getContainer();
    const placementContent = renderPlacementChoices(onChoose);

    const placementCallout = popup({
        closeButton: false,
        autoPan: false,
        className: "jump-run-placement",
        maxWidth: Math.min(300, container.clientWidth - 40),
    })
        .setLatLng(target)
        .setContent(placementContent)
        .openOn(leafletMap);

    const element = placementCallout.getElement();

    const callout = {
        contains: (node: Node) => placementContent.contains(node),
        close() {
            render(null, placementContent);
            placementCallout.remove();
            // Leaflet fades removed popups out; their buttons must stop
            // receiving taps immediately when choosing or cancelling a point.
            element?.remove();
        },
    };

    if (element) {
        keepInsideMap(placementCallout, element, container);
    }

    return callout;
}

function renderPlacementChoices(
    onChoose: (placement: JumpRunPlacement) => void,
) {
    const content = document.createElement("div");

    const options: Array<[JumpRunPlacement, string]> = [
        ["center", t("map.centerJumpRunPosition")],
        ["opening", t("map.confirmJumpRunPosition")],
        ["landing", t("map.parachuteLandingPosition")],
    ];

    render(
        options.map(([placement, label]) => (
            <Button
                key={placement}
                onClick={(event) => {
                    event.stopPropagation();
                    onChoose(placement);
                }}
            >
                {label}
            </Button>
        )),
        content,
    );

    DomEvent.disableClickPropagation(content);
    return content;
}

/**
 * Keep all three choices inside the map without panning away from the selected
 * point. Near the top edge, show the callout below it.
 */
function keepInsideMap(
    placementCallout: Popup,
    element: HTMLElement,
    container: HTMLElement,
) {
    const mapBounds = container.getBoundingClientRect();
    let bounds = element.getBoundingClientRect();
    const offset = point(0, 7);
    if (bounds.top < mapBounds.top + 8) {
        element.classList.add("jump-run-placement-below");
        offset.y = bounds.height + 33;
        placementCallout.options.offset = offset;
        placementCallout.update();
        bounds = element.getBoundingClientRect();
    }

    offset.x =
        Math.max(0, mapBounds.left + 8 - bounds.left) +
        Math.min(0, mapBounds.right - 8 - bounds.right);

    element.style.setProperty("--placement-offset-x", `${offset.x}px`);
    placementCallout.options.offset = offset;
    placementCallout.update();
}
