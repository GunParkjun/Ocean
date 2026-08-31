import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const loadingScreen = $("#loading-screen");
const loadingProgress = $("#loading-progress");
const loadingPercent = $("#loading-percent");

let loadingValue = 0;

function setLoading(value) {
    loadingValue = Math.min(100, Math.max(0, value));

    if (loadingProgress) {
        loadingProgress.style.width = `${loadingValue}%`;
    }

    if (loadingPercent) {
        loadingPercent.textContent =
            `${String(Math.floor(loadingValue)).padStart(2, "0")}%`;
    }
}

function finishLoading() {
    setLoading(100);

    setTimeout(() => {
        loadingScreen.classList.add("hidden");
    }, 500);
}

const clock = new THREE.Clock();

const COLORS = {
    ocean: 0x03151d,
    cyan: 0x5ef4e5,
    blue: 0x3da9ff,
    deepBlue: 0x062a3b,
    white: 0xdffffb,
    dark: 0x061016,
    whale: 0x1d4554,
    jelly: 0x48e7da,
    pink: 0xff6bb5
};

function material(
    color,
    roughness = 0.5,
    metalness = 0.1,
    transparent = false,
    opacity = 1
) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness,
        transparent,
        opacity
    });
}

const MAT = {
    cyan: material(COLORS.cyan, 0.32, 0.35),
    blue: material(COLORS.blue, 0.4, 0.25),
    deep: material(COLORS.deepBlue, 0.75, 0.05),
    white: material(COLORS.white, 0.45, 0.1),
    dark: material(COLORS.dark, 0.55, 0.2),
    whale: material(COLORS.whale, 0.62, 0.1),
    jelly: material(
        COLORS.jelly,
        0.25,
        0.2,
        true,
        0.78
    ),
    pink: material(COLORS.pink, 0.4, 0.15)
};

function createRenderer(canvas) {

    const renderer =
        new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true
        });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.outputColorSpace =
        THREE.SRGBColorSpace;

    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type =
        THREE.PCFSoftShadowMap;

    return renderer;
}

function resizeRenderer(
    renderer,
    camera,
    canvas
) {

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    renderer.setSize(
        width,
        height,
        false
    );

    camera.aspect =
        width / height;

    camera.updateProjectionMatrix();
}

function createStars(
    scene,
    count = 1200,
    radius = 30
) {

    const geometry =
        new THREE.BufferGeometry();

    const positions =
        new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {

        const theta =
            Math.random() * Math.PI * 2;

        const phi =
            Math.acos(
                THREE.MathUtils.randFloatSpread(2)
            );

        const distance =
            Math.random() * radius;

        positions[i * 3] =
            Math.sin(phi) *
            Math.cos(theta) *
            distance;

        positions[i * 3 + 1] =
            Math.cos(phi) *
            distance;

        positions[i * 3 + 2] =
            Math.sin(phi) *
            Math.sin(theta) *
            distance;
    }

    geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(
            positions,
            3
        )
    );

    const material =
        new THREE.PointsMaterial({
            color: COLORS.cyan,
            size: 0.035,
            transparent: true,
            opacity: 0.55
        });

    return new THREE.Points(
        geometry,
        material
    );
}

function createBubbles(
    scene,
    count = 130,
    spread = 14
) {

    const group =
        new THREE.Group();

    const bubbleMaterial =
        new THREE.MeshBasicMaterial({
            color: COLORS.cyan,
            transparent: true,
            opacity: 0.24
        });

    for (let i = 0; i < count; i++) {

        const radius =
            THREE.MathUtils.randFloat(
                0.008,
                0.045
            );

        const bubble =
            new THREE.Mesh(
                new THREE.SphereGeometry(
                    radius,
                    8,
                    8
                ),
                bubbleMaterial
            );

        bubble.position.set(
            THREE.MathUtils.randFloatSpread(spread),
            THREE.MathUtils.randFloat(
                -8,
                8
            ),
            THREE.MathUtils.randFloatSpread(spread)
        );

        bubble.userData.speed =
            THREE.MathUtils.randFloat(
                0.08,
                0.3
            );

        bubble.userData.offset =
            Math.random() * Math.PI * 2;

        group.add(bubble);
    }

    scene.add(group);

    return group;
}

function updateBubbles(
    bubbles,
    time
) {

    bubbles.children.forEach(
        bubble => {

            bubble.position.y +=
                bubble.userData.speed *
                0.01;

            bubble.position.x +=
                Math.sin(
                    time +
                    bubble.userData.offset
                ) * 0.0005;

            if (bubble.position.y > 9) {
                bubble.position.y = -9;
            }
        }
    );
}

function createFish(
    color = COLORS.blue,
    scale = 1
) {

    const fish =
        new THREE.Group();

    const body =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.32,
                16,
                10
            ),
            material(
                color,
                0.55,
                0.15
            )
        );

    body.scale.set(
        1.7,
        0.72,
        0.55
    );

    fish.add(body);

    const tailShape =
        new THREE.Shape();

    tailShape.moveTo(0, 0);
    tailShape.lineTo(
        -0.45,
        0.32
    );
    tailShape.lineTo(
        -0.45,
        -0.32
    );
    tailShape.closePath();

    const tailGeometry =
        new THREE.ExtrudeGeometry(
            tailShape,
            {
                depth: 0.12,
                bevelEnabled: false
            }
        );

    const tail =
        new THREE.Mesh(
            tailGeometry,
            material(
                color,
                0.5,
                0.1
            )
        );

    tail.position.x = -0.55;
    tail.position.z = -0.02;

    fish.add(tail);

    const eye =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.035,
                8,
                8
            ),
            new THREE.MeshBasicMaterial({
                color: 0xffffff
            })
        );

    eye.position.set(
        0.47,
        0.1,
        0.23
    );

    fish.add(eye);

    fish.scale.setScalar(scale);

    return fish;
}

function createFishSchool(
    scene,
    count = 35
) {

    const group =
        new THREE.Group();

    for (let i = 0; i < count; i++) {

        const fish =
            createFish(
                Math.random() > .5
                    ? COLORS.blue
                    : COLORS.cyan,
                THREE.MathUtils.randFloat(
                    0.25,
                    0.65
                )
            );

        fish.position.set(
            THREE.MathUtils.randFloatSpread(12),
            THREE.MathUtils.randFloat(
                -5,
                4
            ),
            THREE.MathUtils.randFloatSpread(12)
        );

        fish.rotation.y =
            Math.random() * Math.PI * 2;

        fish.userData.speed =
            THREE.MathUtils.randFloat(
                0.001,
                0.004
            );

        fish.userData.phase =
            Math.random() * Math.PI * 2;

        group.add(fish);
    }

    scene.add(group);

    return group;
}

function updateFish(
    school,
    time
) {

    school.children.forEach(
        fish => {

            fish.position.x +=
                fish.userData.speed;

            fish.position.y +=
                Math.sin(
                    time * 1.4 +
                    fish.userData.phase
                ) * 0.0015;

            if (fish.position.x > 8) {
                fish.position.x = -8;
            }
        }
    );
}

function createJellyfish(
    scale = 1
) {

    const group =
        new THREE.Group();

    const dome =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.55,
                24,
                16,
                0,
                Math.PI * 2,
                0,
                Math.PI * .58
            ),
            MAT.jelly
        );

    dome.scale.set(
        1.25,
        0.8,
        1.25
    );

    group.add(dome);

    for (let i = 0; i < 7; i++) {

        const curve =
            new THREE.CatmullRomCurve3([
                new THREE.Vector3(
                    (i - 3) * 0.14,
                    -0.25,
                    0
                ),
                new THREE.Vector3(
                    (i - 3) * 0.2,
                    -0.8,
                    0.08
                ),
                new THREE.Vector3(
                    (i - 3) * 0.13,
                    -1.35,
                    -0.05
                )
            ]);

        const geometry =
            new THREE.TubeGeometry(
                curve,
                12,
                0.025,
                6,
                false
            );

        const tentacle =
            new THREE.Mesh(
                geometry,
                MAT.cyan
            );

        group.add(tentacle);
    }

    const light =
        new THREE.PointLight(
            COLORS.cyan,
            3,
            4
        );

    light.position.y = -0.2;

    group.add(light);

    group.scale.setScalar(scale);

    return group;
}

function createAnglerfish(
    scale = 1
) {

    const group =
        new THREE.Group();

    const body =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                0.7,
                24,
                16
            ),
            MAT.dark
        );

    body.scale.set(
        1.45,
        .8,
        .85
    );

    group.add(body);

    const mouth =
        new THREE.Mesh(
            new THREE.TorusGeometry(
                .34,
                .025,
                8,
                24,
                Math.PI
            ),
            MAT.black || MAT.dark
        );

    mouth.rotation.z = Math.PI;
    mouth.position.set(
        .75,
        -.05,
        .02
    );

    group.add(mouth);

    const lureCurve =
        new THREE.CatmullRomCurve3([
            new THREE.Vector3(
                -.15,
                .55,
                0
            ),
            new THREE.Vector3(
                -.25,
                1.05,
                0
            ),
            new THREE.Vector3(
                .1,
                1.35,
                0
            )
        ]);

    const lure =
        new THREE.Mesh(
            new THREE.TubeGeometry(
                lureCurve,
                15,
                .018,
                6
            ),
            MAT.cyan
        );

    group.add(lure);

    const glow =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                .075,
                12,
                12
            ),
            new THREE.MeshBasicMaterial({
                color: COLORS.white
            })
        );

    glow.position.set(
        .1,
        1.35,
        0
    );

    group.add(glow);

    const light =
        new THREE.PointLight(
            COLORS.cyan,
            7,
            5
        );

    light.position.copy(
        glow.position
    );

    group.add(light);

    group.scale.setScalar(scale);

    return group;
}

function createWhale(
    scale = 1
) {

    const group =
        new THREE.Group();

    const body =
        new THREE.Mesh(
            new THREE.SphereGeometry(
                1,
                32,
                18
            ),
            MAT.whale
        );

    body.scale.set(
        2.4,
        .85,
        .72
    );

    group.add(body);

    const tail =
        new THREE.Group();

    const left =
        new THREE.Mesh(
            new THREE.ConeGeometry(
                .35,
                .9,
                8
            ),
            MAT.whale
        );

    const right =
        left.clone();

    left.rotation.z =
        -Math.PI / 2.8;

    right.rotation.z =
        Math.PI / 2.8;

    left.position.x = -.95;
    right.position.x = -.95;

    tail.add(
        left,
        right
    );

    tail.position.x = -2.15;

    group.add(tail);

    const fin =
        new THREE.Mesh(
            new THREE.ConeGeometry(
                .3,
                .8,
                8
            ),
            MAT.whale
        );

    fin.rotation.z =
        Math.PI / 2;

    fin.position.set(
        .4,
        -.65,
        0
    );

    group.add(fin);

    group.scale.setScalar(scale);

    return group;
}

function createSeafloor(
    scene
) {

    const floor =
        new THREE.Mesh(
            new THREE.CircleGeometry(
                22,
                64
            ),
            new THREE.MeshStandardMaterial({
                color: 0x071419,
                roughness: 1,
                metalness: 0
            })
        );

    floor.rotation.x =
        -Math.PI / 2;

    floor.position.y = -4.5;

    floor.receiveShadow = true;

    scene.add(floor);

    const rocks =
        new THREE.Group();

    for (let i = 0; i < 55; i++) {

        const rock =
            new THREE.Mesh(
                new THREE.DodecahedronGeometry(
                    THREE.MathUtils.randFloat(
                        .08,
                        .45
                    ),
                    0
                ),
                MAT.deep
            );

        rock.position.set(
            THREE.MathUtils.randFloatSpread(20),
            -4.15,
            THREE.MathUtils.randFloatSpread(20)
        );

        rock.rotation.set(
            Math.random(),
            Math.random(),
            Math.random()
        );

        rocks.add(rock);
    }

    scene.add(rocks);

    return {
        floor,
        rocks
    };
}

function addOceanLights(
    scene
) {

    const ambient =
        new THREE.HemisphereLight(
            0x8ffff5,
            0x01070b,
            1.5
        );

    scene.add(ambient);

    const key =
        new THREE.DirectionalLight(
            0x79eaff,
            2.5
        );

    key.position.set(
        3,
        8,
        4
    );

    key.castShadow = true;

    scene.add(key);

    const cyan =
        new THREE.PointLight(
            COLORS.cyan,
            8,
            14
        );

    cyan.position.set(
        -5,
        1,
        2
    );

    scene.add(cyan);

    const blue =
        new THREE.PointLight(
            COLORS.blue,
            5,
            16
        );

    blue.position.set(
        5,
        -3,
        -4
    );

    scene.add(blue);

    return {
        ambient,
        key,
        cyan,
        blue
    };
}

function setupHeroScene() {

    const canvas =
        $("#hero-canvas");

    const renderer =
        createRenderer(canvas);

    const scene =
        new THREE.Scene();

    scene.fog =
        new THREE.FogExp2(
            COLORS.ocean,
            .045
        );

    const camera =
        new THREE.PerspectiveCamera(
            45,
            1,
            .1,
            100
        );

    camera.position.set(
        0,
        1,
        9
    );

    const lights =
        addOceanLights(scene);

    const particles =
        createStars(
            scene,
            900,
            25
        );

    scene.add(particles);

    const bubbles =
        createBubbles(
            scene,
            100,
            16
        );

    const whale =
        createWhale(.85);

    whale.position.set(
        2,
        .8,
        -1
    );

    whale.rotation.y =
        -.35;

    scene.add(whale);

    const jelly =
        createJellyfish(.65);

    jelly.position.set(
        -2,
        -.5,
        1
    );

    scene.add(jelly);

    const fishSchool =
        createFishSchool(
            scene,
            25
        );

    fishSchool.position.z =
        -2;

    const clockStart =
        performance.now();

    function render() {

        requestAnimationFrame(
            render
        );

        const elapsed =
            (performance.now() -
                clockStart) /
            1000;

        whale.position.y =
            .8 +
            Math.sin(
                elapsed * .6
            ) * .2;

        whale.rotation.z =
            Math.sin(
                elapsed * .4
            ) * .04;

        jelly.position.y =
            -.5 +
            Math.sin(
                elapsed
            ) * .2;

        particles.rotation.y =
            elapsed * .008;

        updateBubbles(
            bubbles,
            elapsed
        );

        updateFish(
            fishSchool,
            elapsed
        );

        renderer.render(
            scene,
            camera
        );
    }

    function resize() {
        resizeRenderer(
            renderer,
            camera,
            canvas
        );
    }

    window.addEventListener(
        "resize",
        resize
    );

    resize();
    render();

    return {
        scene,
        camera,
        renderer,
        lights
    };
}

function setupDeepScene() {

    const canvas =
        $("#deep-canvas");

    const renderer =
        createRenderer(canvas);

    const scene =
        new THREE.Scene();

    scene.fog =
        new THREE.FogExp2(
            0x01070b,
            .065
        );

    const camera =
        new THREE.PerspectiveCamera(
            48,
            1,
            .1,
            100
        );

    camera.position.set(
        0,
        0,
        11
    );

    const lights =
        addOceanLights(scene);

    lights.ambient.intensity =
        .4;

    lights.key.intensity =
        .35;

    const particles =
        createStars(
            scene,
            1300,
            25
        );

    particles.material.opacity =
        .25;

    scene.add(particles);

    const bubbles =
        createBubbles(
            scene,
            150,
            18
        );

    const jellyGroup =
        new THREE.Group();

    for (let i = 0; i < 9; i++) {

        const jelly =
            createJellyfish(
                THREE.MathUtils.randFloat(
                    .25,
                    .55
                )
            );

        jelly.position.set(
            THREE.MathUtils.randFloatSpread(
                10
            ),
            THREE.MathUtils.randFloat(
                -5,
                5
            ),
            THREE.MathUtils.randFloat(
                -4,
                2
            )
        );

        jellyGroup.add(
            jelly
        );
    }

    scene.add(jellyGroup);

    const clockStart =
        performance.now();

    function render() {

        requestAnimationFrame(
            render
        );

        const elapsed =
            (performance.now() -
                clockStart) /
            1000;

        jellyGroup.children.forEach(
            (jelly, index) => {

                jelly.position.y +=
                    Math.sin(
                        elapsed * .6 +
                        index
                    ) * .001;

                jelly.rotation.y =
                    Math.sin(
                        elapsed +
                        index
                    ) * .2;
            }
        );

        particles.rotation.y =
            elapsed * .004;

        updateBubbles(
            bubbles,
            elapsed
        );

        renderer.render(
            scene,
            camera
        );
    }

    function resize() {
        resizeRenderer(
            renderer,
            camera,
            canvas
        );
    }

    window.addEventListener(
        "resize",
        resize
    );

    resize();
    render();
}

function setupAbyssScene() {

    const canvas =
        $("#abyss-canvas");

    const renderer =
        createRenderer(canvas);

    const scene =
        new THREE.Scene();

    scene.fog =
        new THREE.FogExp2(
            0x000306,
            .055
        );

    const camera =
        new THREE.PerspectiveCamera(
            45,
            1,
            .1,
            100
        );

    camera.position.set(
        0,
        1,
        10
    );

    const ambient =
        new THREE.HemisphereLight(
            0x12343c,
            0x000000,
            .35
        );

    scene.add(
        ambient
    );

    const cyanLight =
        new THREE.PointLight(
            COLORS.cyan,
            7,
            14
        );

    cyanLight.position.set(
        0,
        -2,
        2
    );

    scene.add(
        cyanLight
    );

    const particles =
        createStars(
            scene,
            1600,
            28
        );

    particles.material.size =
        .045;

    particles.material.opacity =
        .3;

    scene.add(
        particles
    );

    const seafloor =
        createSeafloor(
            scene
        );

    const angler =
        createAnglerfish(
            .8
        );

    angler.position.set(
        -2,
        .2,
        -1
    );

    angler.rotation.y =
        -.25;

    scene.add(
        angler
    );

    const jelly =
        createJellyfish(
            .5
        );

    jelly.position.set(
        2,
        -1,
        0
    );

    scene.add(
        jelly
    );

    const clockStart =
        performance.now();

    function render() {

        requestAnimationFrame(
            render
        );

        const elapsed =
            (performance.now() -
                clockStart) /
            1000;

        particles.rotation.y =
            elapsed * .003;

        angler.position.y =
            .2 +
            Math.sin(
                elapsed
            ) * .2;

        jelly.position.y =
            -1 +
            Math.sin(
                elapsed * .7
            ) * .35;

        renderer.render(
            scene,
            camera
        );
    }

    function resize() {
        resizeRenderer(
            renderer,
            camera,
            canvas
        );
    }

    window.addEventListener(
        "resize",
        resize
    );

    resize();
    render();
}

function setupExplorer() {

    const canvas =
        $("#explorer-canvas");

    const renderer =
        createRenderer(canvas);

    const scene =
        new THREE.Scene();

    scene.fog =
        new THREE.FogExp2(
            0x020c11,
            .035
        );

    const camera =
        new THREE.PerspectiveCamera(
            38,
            1,
            .1,
            100
        );

    camera.position.set(
        0,
        1.5,
        8
    );

    const controls =
        new OrbitControls(
            camera,
            canvas
        );

    controls.enableDamping =
        true;

    controls.dampingFactor =
        .07;

    controls.enablePan =
        false;

    controls.minDistance =
        4.5;

    controls.maxDistance =
        12;

    controls.minPolarAngle =
        .4;

    controls.maxPolarAngle =
        Math.PI * .86;

    controls.target.set(
        0,
        .3,
        0
    );

    const lights =
        addOceanLights(
            scene
        );

    const particles =
        createStars(
            scene,
            900,
            22
        );

    particles.material.size =
        .035;

    scene.add(
        particles
    );

    const bubbles =
        createBubbles(
            scene,
            90,
            14
        );

    const fishSchool =
        createFishSchool(
            scene,
            20
        );

    fishSchool.position.z =
        -2;

    const whale =
        createWhale(
            .65
        );

    whale.position.set(
        0,
        .4,
        -1
    );

    whale.userData.type =
        "whale";

    scene.add(
        whale
    );

    const jelly =
        createJellyfish(
            .7
        );

    jelly.position.set(
        -2,
        1,
        .5
    );

    jelly.userData.type =
        "jellyfish";

    scene.add(
        jelly
    );

    const angler =
        createAnglerfish(
            .55
        );

    angler.position.set(
        2,
        -1,
        .2
    );

    angler.userData.type =
        "angler";

    scene.add(
        angler
    );

    const floor =
        new THREE.Mesh(
            new THREE.CircleGeometry(
                12,
                64
            ),
            new THREE.MeshStandardMaterial({
                color: 0x041016,
                roughness: 1
            })
        );

    floor.rotation.x =
        -Math.PI / 2;

    floor.position.y =
        -3.4;

    scene.add(
        floor
    );

    const clickable =
        [
            whale,
            jelly,
            angler
        ];

    const raycaster =
        new THREE.Raycaster();

    const pointer =
        new THREE.Vector2();

    const depthData = {
        surface: {
            depth: "30 M",
            temp: "22°C",
            pressure: "4 ATM",
            light: 2.5
        },

        twilight: {
            depth: "200 M",
            temp: "12°C",
            pressure: "20 ATM",
            light: 1.1
        },

        midnight: {
            depth: "1,000 M",
            temp: "4.2°C",
            pressure: "100 ATM",
            light: .35
        },

        abyss: {
            depth: "6,000 M",
            temp: "2°C",
            pressure: "600 ATM",
            light: .08
        }
    };

    let selectedDepth =
        "midnight";

    function updateDepth(
        key
    ) {

        selectedDepth =
            key;

        const data =
            depthData[key];

        $("#hud-depth")
            .textContent =
            data.depth;

        $("#hud-temp")
            .textContent =
            data.temp;

        $("#hud-pressure")
            .textContent =
            data.pressure;

        lights.ambient.intensity =
            data.light;

        lights.key.intensity =
            data.light;

        $$(".explorer-controls button")
            .forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.depth === key
                );
            });
    }

    $$(".explorer-controls button")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    updateDepth(
                        button.dataset.depth
                    );
                }
            );
        });

    let lightsOn = true;

    $("#lights-button")
        .addEventListener(
            "click",
            () => {

                lightsOn =
                    !lightsOn;

                lights.cyan.intensity =
                    lightsOn ? 8 : .4;

                lights.blue.intensity =
                    lightsOn ? 5 : .2;

                $("#lights-button")
                    .textContent =
                    lightsOn
                        ? "LIGHTS ON"
                        : "LIGHTS LOW";
            }
        );

    canvas.addEventListener(
        "pointerdown",
        event => {

            const rect =
                canvas.getBoundingClientRect();

            pointer.x =
                ((event.clientX -
                    rect.left) /
                    rect.width) *
                2 - 1;

            pointer.y =
                -(
                    (event.clientY -
                        rect.top) /
                    rect.height
                ) *
                2 + 1;

            raycaster.setFromCamera(
                pointer,
                camera
            );

            const intersections =
                raycaster.intersectObjects(
                    clickable,
                    true
                );

            if (
                intersections.length
            ) {

                let object =
                    intersections[0]
                        .object;

                while (
                    object.parent &&
                    !object.userData.type
                ) {
                    object =
                        object.parent;
                }

                if (
                    object.userData.type
                ) {

                    openCreature(
                        object.userData.type
                    );
                }
            }
        }
    );

    const clockStart =
        performance.now();

    function render() {

        requestAnimationFrame(
            render
        );

        const elapsed =
            (performance.now() -
                clockStart) /
            1000;

        controls.update();

        whale.position.y =
            .4 +
            Math.sin(
                elapsed * .5
            ) * .15;

        jelly.position.y =
            1 +
            Math.sin(
                elapsed * .8
            ) * .25;

        angler.position.y =
            -1 +
            Math.sin(
                elapsed * .7
            ) * .15;

        particles.rotation.y =
            elapsed * .006;

        updateBubbles(
            bubbles,
            elapsed
        );

        updateFish(
            fishSchool,
            elapsed
        );

        renderer.render(
            scene,
            camera
        );
    }

    function resize() {

        resizeRenderer(
            renderer,
            camera,
            canvas
        );
    }

    window.addEventListener(
        "resize",
        resize
    );

    resize();

    updateDepth(
        selectedDepth
    );

    render();
}

const creatureData = {

    jellyfish: {
        category:
            "BIOLUMINESCENT LIFE",

        title:
            "JELLYFISH",

        description:
            "Jellyfish are among the oldest animal groups in the ocean. Some deep-sea species produce their own light, creating flashes and glowing displays that can confuse predators or attract prey.",

        depth:
            "0 — 6,000+ M",

        adaptation:
            "BIOLUMINESCENCE"
    },

    angler: {
        category:
            "DEEP SEA PREDATOR",

        title:
            "ANGLERFISH",

        description:
            "Anglerfish are famous for their illuminated lure. In the darkness of the deep ocean, this glowing structure can help bring potential prey close enough to capture.",

        depth:
            "200 — 4,000+ M",

        adaptation:
            "GLOWING LURE"
    },

    whale: {
        category:
            "OCEAN GIANT",

        title:
            "BLUE WHALE",

        description:
            "The blue whale is the largest known animal on Earth. It spends its life in the ocean and uses powerful vocalizations and enormous feeding capacity to survive across vast distances.",

        depth:
            "SURFACE — 2,000 M",

        adaptation:
            "FILTER FEEDING"
    }
};

const modal =
    $("#creature-modal");

function openCreature(
    key
) {

    const data =
        creatureData[key];

    if (!data) return;

    $("#modal-category")
        .textContent =
        data.category;

    $("#modal-title")
        .textContent =
        data.title;

    $("#modal-description")
        .textContent =
        data.description;

    $("#modal-depth")
        .textContent =
        data.depth;

    $("#modal-adaptation")
        .textContent =
        data.adaptation;

    modal.classList.add(
        "open"
    );

    document.body.classList.add(
        "modal-open"
    );
}

function closeCreature() {

    modal.classList.remove(
        "open"
    );

    document.body.classList.remove(
        "modal-open"
    );
}

$("#modal-close")
    .addEventListener(
        "click",
        closeCreature
    );

modal.addEventListener(
    "click",
    event => {

        if (
            event.target ===
            modal
        ) {
            closeCreature();
        }
    }
);

$$(".creature-card")
    .forEach(card => {

        card.addEventListener(
            "click",
            () => {

                openCreature(
                    card.dataset.creature
                );
            }
        );
    });

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key ===
            "Escape"
        ) {
            closeCreature();
        }
    }
);

function setupCursor() {

    const cursor =
        $("#cursor");

    const ring =
        $("#cursor-ring");

    if (
        window.matchMedia(
            "(pointer: coarse)"
        ).matches
    ) {
        return;
    }

    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;

    document.addEventListener(
        "mousemove",
        event => {

            x =
                event.clientX;

            y =
                event.clientY;

            cursor.style.left =
                `${x}px`;

            cursor.style.top =
                `${y}px`;
        }
    );

    function animate() {

        rx +=
            (x - rx) *
            .12;

        ry +=
            (y - ry) *
            .12;

        ring.style.left =
            `${rx}px`;

        ring.style.top =
            `${ry}px`;

        requestAnimationFrame(
            animate
        );
    }

    animate();

    $$("a,button,.creature-card")
        .forEach(element => {

            element.addEventListener(
                "mouseenter",
                () => {

                    ring.style.width =
                        "48px";

                    ring.style.height =
                        "48px";
                }
            );

            element.addEventListener(
                "mouseleave",
                () => {

                    ring.style.width =
                        "32px";

                    ring.style.height =
                        "32px";
                }
            );
        });
}

function setupMobileMenu() {

    const menu =
        $("#mobile-menu");

    $("#menu-button")
        .addEventListener(
            "click",
            () => {

                menu.classList.add(
                    "open"
                );
            }
        );

    $("#menu-close")
        .addEventListener(
            "click",
            () => {

                menu.classList.remove(
                    "open"
                );
            }
        );

    $$("#mobile-menu a")
        .forEach(link => {

            link.addEventListener(
                "click",
                () => {

                    menu.classList.remove(
                        "open"
                    );
                }
            );
        });
}

function setupHeroButton() {

    $("#explore-button")
        .addEventListener(
            "click",
            () => {

                $("#explorer")
                    .scrollIntoView({
                        behavior:
                            "smooth"
                    });
            }
        );
}

function setupScrollEffects() {

    const sections =
        $$(".depth-section,.abyss-section");

    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(
                    entry => {

                        if (
                            entry.isIntersecting
                        ) {

                            entry.target
                                .classList.add(
                                    "visible"
                                );
                        }
                    }
                );
            },
            {
                threshold: .12
            }
        );

    sections.forEach(
        section =>
            observer.observe(
                section
            )
    );
}

async function initialize() {

    try {

        setLoading(10);

        setupCursor();

        setLoading(20);

        setupMobileMenu();

        setLoading(30);

        setupHeroButton();

        setLoading(40);

        setupScrollEffects();

        setLoading(50);

        setupHeroScene();

        setLoading(67);

        setupDeepScene();

        setLoading(80);

        setupAbyssScene();

        setLoading(90);

        setupExplorer();

        setLoading(97);

        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    350
                )
        );

        finishLoading();

    } catch (error) {

        console.error(
            "Ocean initialization error:",
            error
        );

        loadingScreen.innerHTML = `
            <div class="loading-inner">
                <div class="loading-title">
                    OCEAN
                </div>

                <div class="loading-status">
                    WEBGL INITIALIZATION FAILED
                </div>

                <p style="
                    margin-top:20px;
                    color:#78949a;
                    font-family:DM Mono,monospace;
                    font-size:10px;
                    line-height:1.8;
                ">
                    Open this project with VS Code
                    Live Server and make sure
                    internet access is enabled.
                </p>
            </div>
        `;
    }
}

window.addEventListener(
    "load",
    initialize
);

window.addEventListener(
    "resize",
    () => {

        // The individual scene
        // resize handlers are already
        // registered during initialization.

    }
);