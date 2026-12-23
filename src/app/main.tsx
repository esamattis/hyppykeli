import { render } from "preact";
import { App } from "#app/app/App.tsx";
import { startApp } from "#app/app/start.ts";
import { getRootElement } from "#app/shared/getRootElement.ts";

startApp();
render(<App />, getRootElement());
