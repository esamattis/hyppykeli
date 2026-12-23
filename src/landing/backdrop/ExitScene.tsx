import { Caravan } from "#app/landing/artwork/Caravan.tsx";
import { Cloud, CloudBank } from "#app/landing/artwork/Cloud.tsx";
import { Drifting, Floating } from "#app/landing/artwork/Motion.tsx";
import { Scene } from "#app/landing/artwork/Scene.tsx";
import { Skydiver } from "#app/landing/artwork/Skydiver.tsx";

/**
 * Jumpers leaving a Caravan above the clouds. The nearest cloud layer has the
 * color of what follows below: the page on phones, haze and sky on desktop.
 */
export function ExitScene() {
    return (
        <>
            <Scene layout="phone">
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
                <Floating>
                    <Caravan x={24} y={116} scale={0.52} />
                </Floating>
                <Skydiver
                    pose="sit"
                    suit="yellow"
                    x={206}
                    y={183}
                    scale={0.34}
                />
                <Skydiver
                    pose="belly"
                    suit="red"
                    x={246}
                    y={207}
                    scale={0.42}
                    rotate={-14}
                />
                <Skydiver
                    pose="box"
                    suit="blue"
                    rig="red"
                    x={292}
                    y={220}
                    scale={0.42}
                    rotate={-24}
                />
                <Skydiver
                    pose="belly"
                    suit="yellow"
                    x={342}
                    y={236}
                    scale={0.46}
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
                <Drifting>
                    <Cloud x={150} y={230} scale={1} far />
                    <Cloud x={1420} y={210} scale={1.3} far />
                    <Cloud x={-300} y={190} scale={1.4} far />
                </Drifting>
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
                <Floating>
                    <Caravan x={450} y={140} scale={1.05} />
                </Floating>
                <Skydiver
                    pose="sit"
                    suit="yellow"
                    x={826}
                    y={258}
                    scale={0.62}
                />
                <Skydiver
                    pose="belly"
                    suit="red"
                    x={910}
                    y={298}
                    scale={0.72}
                    rotate={-14}
                />
                <Floating delay={2}>
                    <Skydiver
                        pose="box"
                        suit="blue"
                        rig="red"
                        x={1010}
                        y={318}
                        scale={0.74}
                        rotate={-24}
                    />
                </Floating>
                <Floating delay={4}>
                    <Skydiver
                        pose="belly"
                        suit="yellow"
                        x={1112}
                        y={344}
                        scale={0.8}
                    />
                </Floating>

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
