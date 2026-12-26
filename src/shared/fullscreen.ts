/** Show the page on the full screen, or leave it. Rejects when denied. */
export async function changeFullscreen(fullscreen: boolean) {
    if (fullscreen === !!document.fullscreenElement) {
        return;
    }

    if (fullscreen) {
        await document.documentElement.requestFullscreen();
    } else {
        await document.exitFullscreen();
    }
}
