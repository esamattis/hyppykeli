import { Caravan } from "#app/landing/artwork/Caravan.tsx";
import { Cloud, CloudBank } from "#app/landing/artwork/Cloud.tsx";
import { Scene } from "#app/landing/artwork/Scene.tsx";
import { Skydiver } from "#app/landing/artwork/Skydiver.tsx";
import { Sun } from "#app/landing/artwork/Sun.tsx";
import { WingsuitFlyer } from "#app/landing/artwork/WingsuitFlyer.tsx";

/**
 * Jumpers leaving a Caravan above the clouds. The first ones out are the
 * farthest and smallest. The wingsuit flyer exits last, after a longer
 * separation, and is still next to the door. The nearest cloud layer has the
 * color of what follows below: the page on phones, haze and sky on desktop.
 * In the dark theme the sun sinks into them. By day it is behind the page title.
 */
export function ExitScene() {
    return (
        <>
            <Scene layout="phone">
                <Sun class="hidden dark:block" x={300} y={172} scale={0.42} />

                <CloudBank
                    class="fill-art-cloud-far"
                    y={215}
                    bottom={320}
                    billow={82}
                />
                <CloudBank
                    class="fill-art-cloud-shade"
                    y={252}
                    bottom={320}
                    billow={64}
                    offset={4}
                />

                <Caravan x={50} y={112} scale={0.46} />

                <WingsuitFlyer
                    suit="red"
                    trim="yellow"
                    x={200}
                    y={172}
                    scale={0.33}
                />

                <Skydiver
                    pose="sit"
                    suit="yellow"
                    x={264}
                    y={194}
                    scale={0.27}
                />
                <Skydiver
                    pose="belly"
                    suit="red"
                    x={291}
                    y={206}
                    scale={0.25}
                    rotate={-14}
                />
                <Skydiver
                    pose="box"
                    suit="blue"
                    rig="red"
                    x={317}
                    y={216}
                    scale={0.22}
                    rotate={-24}
                />
                <Skydiver
                    pose="belly"
                    suit="yellow"
                    x={341}
                    y={226}
                    scale={0.2}
                />

                <CloudBank
                    class="fill-art-cloud"
                    y={286}
                    bottom={320}
                    billow={52}
                    offset={7}
                />
                <CloudBank
                    class="fill-page"
                    y={309}
                    bottom={321}
                    billow={40}
                    offset={2}
                />
            </Scene>
            <Scene layout="desktop">
                <Sun class="hidden dark:block" x={1060} y={262} scale={0.8} />

                <Cloud x={150} y={230} scale={1} far />
                <Cloud x={1420} y={210} scale={1.3} far />
                <Cloud x={-300} y={190} scale={1.4} far />

                <CloudBank
                    class="fill-art-cloud-far"
                    y={325}
                    bottom={480}
                    billow={150}
                />
                <CloudBank
                    class="fill-art-cloud-shade"
                    y={385}
                    bottom={480}
                    billow={120}
                    offset={4}
                />

                <Caravan x={526} y={146} scale={0.92} />

                <WingsuitFlyer
                    suit="red"
                    trim="yellow"
                    x={822}
                    y={262}
                    scale={0.64}
                />

                <Skydiver
                    pose="sit"
                    suit="yellow"
                    x={966}
                    y={304}
                    scale={0.49}
                />
                <Skydiver
                    pose="belly"
                    suit="red"
                    x={1023}
                    y={322}
                    scale={0.45}
                    rotate={-14}
                />
                <Skydiver
                    pose="box"
                    suit="blue"
                    rig="red"
                    x={1077}
                    y={338}
                    scale={0.4}
                    rotate={-24}
                />
                <Skydiver
                    pose="belly"
                    suit="yellow"
                    x={1127}
                    y={352}
                    scale={0.36}
                />

                <CloudBank
                    class="fill-art-cloud"
                    y={440}
                    bottom={480}
                    billow={95}
                    offset={7}
                />
                <CloudBank
                    class="fill-art-haze"
                    y={468}
                    bottom={481}
                    billow={70}
                    offset={2}
                />
            </Scene>
        </>
    );
}
