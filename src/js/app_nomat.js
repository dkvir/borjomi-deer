import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { gsap } from "gsap";
import {
    BloomEffect,
    SMAAEffect,
    EffectComposer,
    VignetteEffect,
    EffectPass,
    RenderPass,
    ChromaticAberrationEffect,
    GodRaysEffect,
    DepthOfFieldEffect,
    BrightnessContrastEffect,
    HueSaturationEffect,
} from "postprocessing";
import { Water } from "./Water2";
import { NodeToyMaterial } from "@nodetoy/three-nodetoy";
import { data } from "./Forestshader";

import vertexShader from "../shaders/vertex.glsl";
import splashshader1 from "../shaders/splash1.glsl";
import splashshader2 from "../shaders/splash2.glsl";
import geizerfrag from "../shaders/splashgeizer.glsl";


let camerapositions = [
    {
        positions: {
            x: 3.5,
            y: 1.7,
            z: 8,
        },
        rotations: {
            x: 0,
            y: 0.42,
            z: 0,
        },
    },
    {
        positions: {
            x: 1.5,
            y: 3.2,
            z: 3.8,
        },
        rotations: {
            x: -0.3,
            y: window.innerWidth < window.innerHeight ? 0.5 : 0.66,
            z: 0.19,
        },
    },
    {
        positions: {
            x: -4.9,
            y: 2,
            z: 9.1,
        },
        rotations: {
            x: -0.06,
            y: window.innerWidth < window.innerHeight ? -0.56 : -0.65,
            z: -0.06,
        },
    },
    {
        positions: {
            x: 6.3,
            y: 1.9,
            z: 6.6,
        },
        rotations: {
            x: -0.12,
            y: 0.77,
            z: 0.08,
        },
    },
];

let mouseX = 0;
let mouseY = 0;
//variables
let scene,
    camera,
    renderer,
    composer,
    mixer,
    watergeo,
    mesh,
    particleGeometry,
    bgmaterial;
let manager = new THREE.LoadingManager();
let sceneloader = new GLTFLoader(manager);
let textureLoader = new THREE.TextureLoader();
const clock = new THREE.Clock();
//textures
let matcap1 = textureLoader.load("/textures/matcap1.png");
let deertexture = textureLoader.load("/textures/deertexture2.jpg");
let groundnorm = textureLoader.load("/textures/all_normals.jpg");
let groundmap = textureLoader.load("/textures/all_maps2.jpg");
let deernorm = textureLoader.load("/textures/Deernormal.jpg");
let splash = textureLoader.load("/textures/water_01.png");
let waterfallmat, waterfallmat2, geizermat, geizergeo, lightsource;
const audio = new Audio("/sounds/forest.mp3");
audio.loop = true;

//loaders

manager.onLoad = function () {
    godswork();
    animate();
};

sceneloader.load("mesh/Deer.glb", function (gltf) {
    const hornsMaterial = new THREE.MeshStandardMaterial({
        color: 0x00c3b5,
        emissive: 0xffffff,
        emissiveIntensity: 1,
        // wireframe:true
    });

    //import mesh
    gltf.scene.traverse((child) => {
        if (child.isMesh) {
            if (child.name === "Horns3") {
                child.material = hornsMaterial;
            } else if (child.name == "rock_main") {
                const rockmain = new THREE.MeshMatcapMaterial({
                    matcap: matcap1,
                    normalMap: rocknorm,
                });
                rockmain.normalScale.set(0.2, 0.2);
                child.material = rockmain;
            } else if (child.name == "ground") {
                const groundmaterial = new THREE.MeshMatcapMaterial({
                    // polygonOffset: true,
                    // polygonOffsetFactor: 1, // positive value pushes polygon further away
                    // polygonOffsetUnits: 1,
                    // matcap: matcap1,
                    // map: groundmap,
                    normalMap: groundnorm,
                    side: THREE.DoubleSide,
                });
                groundmaterial.normalScale.set(0.8, 0.8);
                child.material = groundmaterial;
                // var geo = new THREE.EdgesGeometry( child.geometry ); // or WireframeGeometry
                // var mat = new THREE.LineBasicMaterial( { color: 0x000000 } );
                // var wireframe = new THREE.LineSegments( geo, mat );
                // child.add( wireframe );
                
               
            } else if (child.name == "water") {
                watergeo = child.geometry;
            } else if (child.name == "waterfall") {
                waterfallmat = new THREE.ShaderMaterial({
                    uniforms: {
                        uTexture: { value: splash },
                        uTime: { value: 0 },
                        umaxscale: { value: 10 },
                    },
                    vertexShader: vertexShader,
                    fragmentShader: splashshader1,
                    transparent: true,
                });
                child.material = waterfallmat;
            } else if (child.name == "waterfall2") {
                waterfallmat2 = new THREE.ShaderMaterial({
                    uniforms: {
                        time: { value: 0.1 },
                        resolution: { value: new THREE.Vector3() },
                    },
                    vertexShader: vertexShader,
                    fragmentShader: splashshader2,
                    transparent: true,
                });
                waterfallmat2.uniforms.resolution.value.x = window.innerWidth;
                waterfallmat2.uniforms.resolution.value.y = window.innerHeight;

                child.material = waterfallmat2;
            } else if (child.name == "rocks") {
                const waterrockmat = new THREE.ShaderMaterial({
                    vertexShader: vertexShader,
                    fragmentShader: splashshader2,
                    transparent: true,
                });

                child.material = waterrockmat;
            } else if (child.name == "BG") {
                // bgmaterial = new NodeToyMaterial({
                //     data,
                // });

                bgmaterial = new THREE.MeshStandardMaterial();
                child.material = bgmaterial;
                bgmaterial.depthWrite = false;
                bgmaterial.transparent = false;
                bgmaterial.side = THREE.DoubleSide;
            } else if (child.name == "rays") {
                lightsource = child;
                const lightmaterial = new THREE.MeshBasicMaterial({
                    color: 0x1d5461,
                });
                // lightsource.material = lightmaterial;
            } else if (child.name == "geizer2") {
                // geizermat = new THREE.ShaderMaterial({
                //     uniforms: {
                //         uTexture: { value: splash },
                //         uTime: { value: 0 },
                //         umaxscale: { value: 7 },
                //     },
                //     vertexShader: vertexShader,
                //     fragmentShader: geizerfrag,
                //     transparent: true,
                // });
                child.visible = false;
                geizermat = new THREE.MeshBasicMaterial();

                child.material = geizermat;
            } else if (child.name == "geizer3") {
                child.visible = false;
                // geizergeo = child.geometry;
            } else if (child.name == "eye3") {
                child.material = new THREE.MeshStandardMaterial({
                    // matcap: matcap1,
                });
            } else {
                const deermaterial = new THREE.MeshMatcapMaterial({
                    
                    // matcap: deertexture,
                    normalMap: deernorm,
                    color: 0xffffff,
                    // wireframe:true
                });
                var color = child.clone();
               
                // color.material = new THREE.MeshBasicMaterial({
                //     polygonOffset: true,
                //     polygonOffsetFactor: 1, 
                //     polygonOffsetUnits: 1,
                //     color: 0x000000,
                //     wireframe: true,
                //     wireframeLinewidth: 1.5
                // });

                
                child.material = deermaterial;
                gltf.scene.add(color)
            }
        }
    });
    mesh = gltf.scene;

    const animations = gltf.animations;
    mixer = new THREE.AnimationMixer(gltf.scene);

    // // Add all animations to the mixer
    for (let i = 0; i < animations.length; i++) {
        const action = mixer.clipAction(animations[i]);
        action.play();
    }
});

function godswork() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(
        35,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );
    camera.position.set(
        camerapositions[0].positions.x,
        camerapositions[0].positions.y,
        camerapositions[0].positions.z
    );
    camera.rotation.set(
        camerapositions[0].rotations.x,
        camerapositions[0].rotations.y,
        camerapositions[0].rotations.z
    );
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer = new THREE.WebGLRenderer({
        powerPreference: "high-performance",
        antialias: false,
        stencil: false,
        depth: true,
    });
    // renderer.logarithmicDepthBuffer = false;
    // scene.background = new THREE.Color(0x122626);
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);
    window.addEventListener("resize", onWindowResize, false);
    document.addEventListener("mousemove", handleMouseMove, false);

    scene.fog = new THREE.Fog(0x707070, 8, 19);

    
    //Light
    const light = new THREE.AmbientLight(0xffffff, 0.1);
    // scene.add(light);
    
    scene.add(mesh);
    
    //Water
    const water = new Water(watergeo, {
        textureWidth: 128,
        textureHeight: 128,
        // color: 0xfffff,
        scale: 2,
        flowDirection: new THREE.Vector2(0, -5),
        
    });
    water.position.y = 0.01;
    //PP
    const renderpass = new RenderPass(scene, camera);
    const parameters = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
    };
    const renderTarget = new THREE.WebGLRenderTarget(
        window.innerWidth,
        window.innerHeight,
        parameters
    );
    composer = new EffectComposer(renderer, renderTarget);
    composer.setSize(window.innerWidth, window.innerHeight);
    composer.addPass(renderpass);
    // const dof = new DepthOfFieldEffect(camera, {
    //     focusDistance: 0.,
    //     focusRange: 1,
    //     bokehScale: 4,
    //     height: 480,
    // });
    // composer.addPass(new EffectPass(camera, dof));
    // composer.addPass(
    //     new EffectPass(camera, new BloomEffect({ intensity: 1.3, radius: 1.5 }))
    // );
    // composer.addPass(
    //     new EffectPass(
    //         camera,
    //         new GodRaysEffect(camera, lightsource, { decay: 0.9, weight: 0.3 })
    //     )
    // );
    composer.addPass(
        new EffectPass(
            camera,
            new BrightnessContrastEffect({ brightness: 0.05, contrast: 0.1 })
        )
    );
    composer.addPass(
        new EffectPass(camera, new HueSaturationEffect({ saturation: 0.2 }))
    );
    composer.addPass(new EffectPass(camera, new SMAAEffect()));
    composer.addPass(
        new EffectPass(
            camera,
            new ChromaticAberrationEffect({
                offset: new THREE.Vector2(0.0009, 0.0009),
            })
        )
    );
    composer.addPass(
        new EffectPass(
            camera,
            new VignetteEffect({ darkness: 0.8, offset: 0.3 })
        )
    );
    scene.add(water);

    const geizer = new Water(geizergeo, {
        textureWidth: 128,
        textureHeight: 128,
        color: 0xfffff,
        scale: 0.2,
        flowDirection: new THREE.Vector2(0, 7),
        transparent: true,
    });
    scene.add(geizer);

    //particles
    const particleTexture = new THREE.TextureLoader().load(
        "/textures/particle.png"
    );
    const particleMaterial = new THREE.PointsMaterial({
        size: 0.2,
        map: particleTexture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        color: 0xffffff,
        opacity: 0.5,
    });
    particleGeometry = new THREE.BufferGeometry();
    const vertices = new Float32Array(1000 * 2);
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * 2000 - 1000;
        const y = Math.random() * 2000 - 1000;
        const z = Math.random() * 2000 - 1000;
        vertices[i * 3] = x;
        vertices[i * 3 + 1] = y;
        vertices[i * 3 + 2] = z;
    }
    particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(vertices, 3)
    );
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    particleSystem.scale.set(0.005, 0.005, 0.005);
    particleSystem.position.set(0, 5, 2);
    scene.add(particleSystem);
}

let startStep = 1;
let endStep = 0;
let animating = false;
let startY;

document.body.addEventListener("wheel", () => {
    if (event.deltaY > 0 && !animating && startStep !== endStep) {
        animating = true;
        changeCameraDown(
            camerapositions[endStep + 1].positions,
            camerapositions[endStep + 1].rotations
        );
        endStep = startStep;
        if (startStep + 1 < camerapositions.length) startStep += 1;
    } else if (event.deltaY < 0 && !animating && endStep) {
        animating = true;
        if (startStep == endStep) {
            endStep -= 1;
        } else {
            startStep -= 1;
            endStep -= 1;
        }

        changeCameraDown(
            camerapositions[endStep].positions,
            camerapositions[endStep].rotations
        );
    }
});

document.body.addEventListener("touchstart", (e) => {
    startY = e.touches[0].clientY;
});

document.body.addEventListener("touchmove", () => {
    if (
        event.touches[0].clientY < startY &&
        !animating &&
        startStep !== endStep
    ) {
        animating = true;
        changeCameraDown(
            camerapositions[endStep + 1].positions,
            camerapositions[endStep + 1].rotations
        );
        endStep = startStep;
        if (startStep + 1 < camerapositions.length) startStep += 1;
    } else if (event.touches[0].clientY > startY && !animating && endStep) {
        animating = true;
        if (startStep == endStep) {
            endStep -= 1;
        } else {
            startStep -= 1;
            endStep -= 1;
        }

        changeCameraDown(
            camerapositions[endStep].positions,
            camerapositions[endStep].rotations
        );
    }
});

function changeCameraDown(position, rotation) {
    animating = true;
    gsap.to(camera.position, {
        x: position.x,
        y: position.y,
        z: position.z,
        duration: 1,
    });
    gsap.to(camera.rotation, {
        x: rotation.x,
        y: rotation.y,
        z: rotation.z,
        duration: 1,
        onComplete: () => {
            // setTimeout(() => {
            animating = false;
            // }, 1200);
        },
    });
}

const musicDiv = document.querySelector(".music");
const musicToggler = document.querySelector(".music-toggle");
let playSound = false;

musicDiv.addEventListener("click", () => {
    playSound = !playSound;

    if (playSound) {
        musicToggler.classList.remove("music-stopped");
        audio.play();
    } else {
        musicToggler.classList.add("music-stopped");
        audio.pause();
    }
});

function handleMouseMove(event) {
    var deltaX = event.clientX - mouseX;
    var deltaY = event.clientY - mouseY;

    camera.rotation.y -= deltaX / 100002;
    camera.rotation.x -= deltaY / 100002;

    mouseX = event.clientX;
    mouseY = event.clientY;
}

function animate() {
    const deltaTime = clock.getDelta();

    waterfallmat.uniforms.uTime.value += deltaTime;
    // geizermat.uniforms.uTime.value += deltaTime / 2;
    waterfallmat2.uniforms.time.value += deltaTime / 5;
    mixer.update(deltaTime);
    NodeToyMaterial.tick();

    //particleanimation
    const positions = particleGeometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 4) {
        positions[i] += (Math.random() - 1.5) * 0.2; // Randomly move the x position
        positions[i + 1] += (Math.random() - 1.5) * 0.5; // Randomly move the y position
        positions[i + 2] += (Math.random() - 0.5) * 0.2; // Randomly move the z position
    }
    particleGeometry.attributes.position.needsUpdate = true;

    composer.render();

    requestAnimationFrame(animate);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
