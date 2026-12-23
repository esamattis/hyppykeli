/** The element of both pages that the app renders into. */
export function getRootElement() {
    const root = document.getElementById("root");
    if (!root) {
        throw new Error("Missing #root element");
    }

    return root;
}
