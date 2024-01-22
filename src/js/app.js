import * as THREE from "three";
import * as dat from 'dat.gui';
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { gsap } from "gsap";
import { Observer } from "gsap/Observer";
import {BloomEffect,SMAAEffect,EffectComposer,VignetteEffect,EffectPass,RenderPass,ChromaticAberrationEffect, GodRaysEffect,DepthOfFieldEffect,BrightnessContrastEffect,HueSaturationEffect} from "postprocessing";
import { Water } from "./Water2";

import vertexShader from "../shaders/vertex.glsl";
import splashshader1 from "../shaders/splash1.glsl";
import splashshader2 from "../shaders/splash2.glsl";
import geizerfrag from "../shaders/splashgeizer.glsl";
import geizerfrag2 from "../shaders/splash3.glsl";
import treesfrag from "../shaders/trees.glsl";
import treesvert from "../shaders/treesvert.glsl";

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
let scene,camera,renderer,composer,mixer,watergeo,mesh,particleGeometry,bgmaterial;
let groundmaterial, grassmat, fogcolor, floramat, grassmesh, floramesh, particleMaterial, snowmaterial, snowground, particleSystem;
let waterfallmat, waterfallmat2, geizermat, geizergeo, lightsource, geizermat2;
let manager = new THREE.LoadingManager();
let sceneloader = new GLTFLoader(manager);
let textureLoader = new THREE.TextureLoader();
const clock = new THREE.Clock();
//textures
let matcapspring = textureLoader.load("/textures/matcapspring.png");
let matcapautumn = textureLoader.load("/textures/matcapautumn.jpg");
let matcapsnow = textureLoader.load("/textures/snow.jpg");
let deertexture = textureLoader.load("/textures/deertexture2.jpg");
let groundnorm = textureLoader.load("/textures/all_normals.jpg");
let snownorm = textureLoader.load("/textures/snownormal.jpg");
let groundmap = textureLoader.load("/textures/all_maps3.jpg");
let groundmapwinter = textureLoader.load("/textures/all_maps_winter.jpg");
let groundmapautumn = textureLoader.load("/textures/all_maps_autumn.jpg");
let deernorm = textureLoader.load("/textures/Deernormal.jpg");
let splash = textureLoader.load("/textures/water_01.png");
let splash2 = textureLoader.load("/textures/water_02.png");
let grasstex = textureLoader.load("/textures/grasstex.png")
let grasstexautamn = textureLoader.load("/textures/grasstexautumn.jpg")
let grassalpha = textureLoader.load("/textures/grasstexalpha.png")
let treesfront = textureLoader.load("/textures/front.png")
let treesfrontwinter = textureLoader.load("/textures/frontwinter.png")
let treesfrontautumn = textureLoader.load("/textures/frontautumn.png")
let treesback = textureLoader.load("/textures/back.jpg")
let treesbackwinter = textureLoader.load("/textures/backwinter.jpg")
let treesbackautumn = textureLoader.load("/textures/backautumn.jpg")
let paticlewinter = textureLoader.load("/textures/particle_winter.png")
const audio = new Audio("/sounds/forest.mp3");
audio.loop = true;


const gui = new dat.GUI();
gsap.registerPlugin(Observer)

let options = {
    autumn: function(){
        grassmat.map = grasstexautamn;
        groundmaterial.map = groundmapautumn;
        // groundmaterial.matcap = matcapautumn;
        floramat.map = groundmapautumn;
        grassmesh.visible = true;
        floramesh.visible = true;
        snowground.visible = false;
        changeParticles(100);
        bgmaterial.uniforms.uTexture2.value = treesfrontautumn
        bgmaterial.uniforms.uTexture1.value = treesbackautumn
        
        
    },
    spring: function(){
        grassmat.map = grasstex;
        groundmaterial.map = groundmap;
        // groundmaterial.matcap = matcapspring;
        floramat.map = groundmap;
        grassmesh.visible = true;
        floramesh.visible = true;
        snowground.visible = false;
        changeParticles(100);
        bgmaterial.uniforms.uTexture2.value = treesfront
        bgmaterial.uniforms.uTexture1.value = treesback
    },
    winter: function(){
        groundmaterial.map = groundmapwinter;
        floramat.map = groundmapwinter;
        grassmat.map = grasstexautamn;
        grassmesh.visible = false;
        floramesh.visible = false;
        snowground.visible = true;
        changeParticles(1000);
        particleMaterial.map = paticlewinter;
        bgmaterial.uniforms.uTexture2.value = treesfrontwinter
        bgmaterial.uniforms.uTexture1.value = treesbackwinter
      
    }
};

gui.add(options, 'autumn');
gui.add(options, 'spring');
gui.add(options, 'winter');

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
       
    });

    //import mesh
    gltf.scene.traverse((child) => {
        if (child.isMesh) {
            if (child.name === "Horns3") {
                child.material = hornsMaterial;
            } else if (child.name == "rock_main") {
                const rockmain = new THREE.MeshMatcapMaterial({
                    matcap: matcapspring,
                    normalMap: rocknorm,
                });
                rockmain.normalScale.set(0.2, 0.2);
                child.material = rockmain;
            } else if (child.name == "ground") {
                groundmaterial = new THREE.MeshMatcapMaterial({
                    matcap: matcapspring,
                    map: groundmap,
                    normalMap: groundnorm,
                    side: THREE.DoubleSide,
                });
                groundmaterial.normalScale.set(0.4, 0.4);


                child.material = groundmaterial;

            } else if (child.name == "snow") {
                snowmaterial = new THREE.MeshMatcapMaterial({
                    matcap: matcapsnow,  
                    normalMap: snownorm,
                    side: THREE.DoubleSide,
                });
                snowmaterial.normalScale.set(0.6, 0.6);
                
                snowground = child;
                snowground.material = snowmaterial;
                
                snowground.visible = false;
            } else if (child.name.includes ("grass")) {
                grassmat = new THREE.MeshStandardMaterial({
                
                    map: grasstex,
                    alphaMap: grassalpha,
                    transparent : true,
                    depthWrite  : false,
                    depthTest: true,
                    side: THREE.DoubleSide,
                });
               
                child.material = grassmat;
                grassmesh = child;
            } else if (child.name == "flora") {
                floramat = new THREE.MeshPhysicalMaterial({
                
                    map: groundmap,
                   
                    side: THREE.DoubleSide,
                });
               
                child.material = floramat;
                floramesh = child;
            } else if (child.name == "water") {
                watergeo = child.geometry;
            } else if (child.name == "waterfall") {
                waterfallmat = new THREE.ShaderMaterial({
                    uniforms: {
                        uTexture: { value: splash },
                        uTime: { value: 0 },
                        umaxscale: { value: 6 },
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
              
                bgmaterial = new THREE.ShaderMaterial({
                    uniforms: {
                      
                        uTexture1: {value: treesback},
                        uTexture2: {value: treesfront},
                        uParallaxStrength: {value: 0.2}
                    },
                    vertexShader: treesvert,
                    fragmentShader: treesfrag,
                });
                bgmaterial.uniforms.uTexture1.needsUpdate = true;
                bgmaterial.uniforms.uTexture2.needsUpdate = true;


                child.material = bgmaterial;
                bgmaterial.depthWrite = false;
                bgmaterial.transparent = true;
                bgmaterial.side = THREE.DoubleSide;
                // child.visible = false;
            } else if (child.name == "rays") {
                lightsource = child;
                const lightmaterial = new THREE.MeshBasicMaterial({
                    color: 0x1d5461,
                });
                lightsource.material = lightmaterial;
            } else if (child.name == "geizer2") {
                geizermat = new THREE.ShaderMaterial({
                    uniforms: {
                        uTexture: { value: splash },
                        uTime: { value: 0 },
                        umaxscale: { value: 7 },
                    },
                    vertexShader: vertexShader,
                    fragmentShader: geizerfrag,
                    transparent: true,
                    // depthWrite: true,
                    // depthTest: true,
                    // side: THREE.DoubleSide
                });
                child.visible = false;
               

                child.material = geizermat;
            } else if (child.name == "splash" ) {
                geizermat2 = new THREE.ShaderMaterial({
                    uniforms: {
                        uTexture: { value: splash2 },
                        uTime: { value: 0 },
                        umaxscale: { value: 1 },
                    },
                    vertexShader: vertexShader,
                    fragmentShader: geizerfrag2,
                    transparent: true,
                    depthWrite: false,
                    depthTest: true,
                    side: THREE.DoubleSide
                });
                // child.visible = false;
                child.position.y = 0.1
               

                child.material = geizermat2;
            } else if (child.name == "geizer3") {
                child.visible = false;
                // geizergeo = child.geometry;
            } else if (child.name == "eye3") {
                child.material = new THREE.MeshMatcapMaterial({
                    matcap: matcapspring,
                });
            } else {
                const deermaterial = new THREE.MeshMatcapMaterial({
                    matcap: deertexture,
                    normalMap: deernorm,
                });
                child.material = deermaterial;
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
    camera = new THREE.PerspectiveCamera(35,window.innerWidth / window.innerHeight,0.1,100);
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
        stencil: true,
        depth: true,
    });
    renderer.logarithmicDepthBuffer = false;
    scene.background = new THREE.Color(0x122626);
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);
    window.addEventListener("resize", onWindowResize, false);

    fogcolor = 0x122626;
    // fogcolor = 0x26171e;  //autumn fog
    scene.fog = new THREE.Fog(fogcolor, 8, 18.5);


    
    //Light
    const light = new THREE.AmbientLight(0xffffff, 0.1);
   
    

   
    scene.add(light);
    
    scene.add(mesh);
    
    //Water
    const water = new Water(watergeo, {
        textureWidth: 512,
        textureHeight: 512,
        // color: 0xffffff,
        scale: 2.5,
        flowDirection: new THREE.Vector2(0, -10),
       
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
    const renderTarget = new THREE.WebGLRenderTarget( window.innerWidth,window.innerHeight,parameters);
    composer = new EffectComposer(renderer, renderTarget);
    composer.setSize(window.innerWidth, window.innerHeight);
    composer.addPass(renderpass);
    const dof = new DepthOfFieldEffect(camera, {
        focusDistance: 0.15,
        focusRange: 0.5,
        // worldFocusDistance: 10,
        // worldFocusRange: 20,
        bokehScale: 4,
        height: 480,
        
    });
    composer.addPass(new EffectPass(camera, dof));
    composer.addPass(
        new EffectPass(camera, new BloomEffect({ intensity: 1.3, radius: 1.5 }))
    );
    composer.addPass(
        new EffectPass(
            camera,
            new GodRaysEffect(camera, lightsource, { decay: 0.9, weight: 0.3, samples: 128 })
        )
    );
    composer.addPass(
        new EffectPass(
            camera,
            new BrightnessContrastEffect({ brightness: 0.05, contrast: 0.1 })
        )
    );
    composer.addPass(
        new EffectPass(camera, new HueSaturationEffect({ saturation: 0.35 }))
    );
    composer.addPass(
        new EffectPass(camera, new SMAAEffect())
    );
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
            new VignetteEffect({ darkness: 1, offset: 0.2 })
        )
    );
    scene.add(water);

    const geizer = new Water(geizergeo, {
        textureWidth: 128,
        textureHeight: 128,
        color: 0xfffff,
        scale: 0.2,
        flowDirection: new THREE.Vector2(0, 7),
      
    
    });
    scene.add(geizer);

    //change particles
    changeParticles(100);
}

// particles
function changeParticles(count){
    if(particleSystem) scene.remove(particleSystem)
    particleSystem = initParticles(count);
    scene.add(particleSystem);
}


function initParticles(count){
    const particleTexture = new THREE.TextureLoader().load(
        "/textures/particle.png"
    );
    particleMaterial = new THREE.PointsMaterial({
        size: 0.1,
        map: particleTexture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        color: 0xffffff,
        opacity: 0.2,
    });
    particleGeometry = new THREE.BufferGeometry();
    const vertices = new Float32Array(1000 * 2);
    for (let i = 0; i < count; i++) {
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

    return particleSystem
}

let animating = false;
let currentIndex = 0;
let wrap = gsap.utils.wrap(0, camerapositions.length);


Observer.create({
    type: "wheel,touch,pointer",
    wheelSpeed: -1,
    onDown: () => !animating && changeCameraDown(currentIndex - 1, -1),
    onUp: () => !animating && changeCameraDown(currentIndex + 1, 1),
    tolerance: 10,
    preventDefault: true
});

function changeCameraDown(index,direction) {
    if(direction > 0 && index !== camerapositions.length ||  direction < 0 && index >= 0){
        index = wrap(index);
        animating = true;
        
        let currentPos = camerapositions[index].positions;
        let currentRot = camerapositions[index].rotations;

        gsap.to(camera.position, {
            x: currentPos.x,
            y: currentPos.y,
            z: currentPos.z,
            duration: 1,
        });
        gsap.to(camera.rotation, {
            x: currentRot.x,
            y: currentRot.y,
            z: currentRot.z,
            duration: 1,
            onComplete: () => {
                setTimeout(() => {
                    currentIndex = index;
                    animating = false;
                }, 1000);
            },
        });
    }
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

function animate() {
    const deltaTime = clock.getDelta();

    waterfallmat.uniforms.uTime.value += deltaTime;
    geizermat.uniforms.uTime.value += deltaTime / 2;
    geizermat2.uniforms.uTime.value += deltaTime / 2.5;
    waterfallmat2.uniforms.time.value += deltaTime / 5;
    mixer.update(deltaTime);

    //particleanimation
    const positions = particleGeometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 4) {
        positions[i] += (Math.random() - 1.5) * 0.02; // Randomly move the x position
        positions[i + 1] += (Math.random() - 1.5) * 0.5; // Randomly move the y position
        positions[i + 2] += (Math.random() - 0.5) * 0.02; // Randomly move the z position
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
