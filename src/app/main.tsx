import { render } from "preact";
import { App } from "#app/app/App.tsx";
import { startApp } from "#app/app/start.ts";

startApp();
render(<App />, document.getElementById("root")!);
