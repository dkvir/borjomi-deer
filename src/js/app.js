import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { gsap } from 'gsap';
import { BloomEffect, SMAAEffect, EffectComposer, VignetteEffect,
EffectPass, RenderPass, ChromaticAberrationEffect, GodRaysEffect } from 'postprocessing';
import {Water} from 'three/examples/jsm/objects/Water2.js';
import {NodeToyMaterial} from '@nodetoy/three-nodetoy';
import {data} from './Forestshader'
import vertexShader from '../shaders/vertex.glsl'
import splashshader1 from '../shaders/splash1.glsl'
import splashshader2 from '../shaders/splash2.glsl'
import geizerfrag from '../shaders/splashgeizer.glsl'

let camerapositions = [
{
  positions:{
    x: 4.1,
    y: 1.7,
    z: 9.6
  },
  rotations: {
    x: 0,
    y: 0.42,
    z: 0 
  }
},
{
  positions:{
    x: 1.5,
    y: 3.2,
    z: 3.8
  },
  rotations: {
    x: -0.3,
    y: 0.66,
    z: 0.19
  }
},
{
  positions:{
    x: -4.9,
    y: 2,
    z: 9.1
  },
  rotations: {
    x: -0.06,
    y: -0.65,
    z: -0.06
  }
},
{
  positions:{
    x: 6.3,
    y: 1.9,
    z: 6.6
  },
  rotations: {
    x: -0.12,
    y: 0.77,
    z: 0.08
  }
},
];



//variables
let scene,camera,renderer,composer,controls,mixer,watergeo,mesh,particleGeometry, bgmaterial;
let manager = new THREE.LoadingManager;
let sceneloader = new GLTFLoader(manager);
let textureLoader = new THREE.TextureLoader();
const clock = new THREE.Clock();
//textures
let matcap1 = textureLoader.load('textures/Matcap_07.png');
let matcap2 = textureLoader.load('textures/Matcap_05.jpg');
let matcapeye = textureLoader.load('textures/matcapeye.jpg');
let rocknorm = textureLoader.load('textures/rock_main_normal.png');
let groundnorm = textureLoader.load('textures/all_normals.jpg');
let groundmap = textureLoader.load('textures/all_map.jpg');
let deernorm = textureLoader.load('textures/Deer_normal.jpg');
let splash = textureLoader.load('textures/water_01.png');
let waterfallmat,waterfallmat2,geizermat,geizergeo,lightsource;


//loaders

manager.onLoad = function (){
  godswork();
  animate();
  
};


sceneloader.load('mesh/Deer.gltf', function(gltf){

const hornsMaterial = new THREE.MeshStandardMaterial({ color: 0x00c3b5, emissive: 0xffffff, emissiveIntensity: 1});


//import mesh
gltf.scene.traverse((child) => {
  if (child.isMesh) {

    if (child.name === 'Horns3') {

      child.material = hornsMaterial;
      
   
    } else if (child.name == 'rock_main'){
      const rockmain = new THREE.MeshMatcapMaterial({ matcap: matcap1, normalMap: rocknorm,})
      rockmain.normalScale.set(0.2, 0.2)
      child.material = rockmain;
    } else if(child.name == 'ground'){
        const groundmaterial = new THREE.MeshMatcapMaterial({matcap: matcap1, map: groundmap,
          normalMap: groundnorm,
        })
        groundmaterial.normalScale.set(0.2, 0.2)
        child.material = groundmaterial;
    } else if(child.name == 'water'){ watergeo = child.geometry;
    } else if(child.name == 'waterfall'){

      waterfallmat =  new THREE.ShaderMaterial({
          uniforms: {
            uTexture: { value: splash },
            uTime: { value: 0 },
            umaxscale: {value: 10.}
          },
          vertexShader: vertexShader,
          fragmentShader: splashshader1,
          transparent: true,
         
          })     
          child.material = waterfallmat
    } else if(child.name == 'waterfall2'){
      waterfallmat2 =  new THREE.ShaderMaterial({
        uniforms: {
          time:    {value: 0.1 },
          resolution: {value: new THREE.Vector3()}
        },
        vertexShader: vertexShader,
        fragmentShader: splashshader2,
        transparent: true
        })
        waterfallmat2.uniforms.resolution.value.x = window.innerWidth;
        waterfallmat2.uniforms.resolution.value.y = window.innerHeight;

        child.material = waterfallmat2;

    } else if(child.name == 'rocks'){

      const waterrockmat = new THREE.ShaderMaterial({
      
      vertexShader: vertexShader,
      fragmentShader: splashshader2,
      transparent: true
      
    })
      
      child.material = waterrockmat;
     
      
    } else if(child.name == 'BG'){
      bgmaterial = new NodeToyMaterial({
        data
      })
    
      child.material = bgmaterial;  
      bgmaterial.depthWrite = false;
      bgmaterial.side = THREE.DoubleSide;
     
    } else if(child.name == 'rays'){
    lightsource = child
    const lightmaterial = new THREE.MeshBasicMaterial({color: 0x1D5461 });
    lightsource.material = lightmaterial;
    
    }else if(child.name == 'geizer2'){
      geizermat =  new THREE.ShaderMaterial({
        uniforms: {
          uTexture: { value: splash },
          uTime: { value: 0 },
          umaxscale: {value: 7}
        },
        vertexShader: vertexShader,
        fragmentShader: geizerfrag,
        transparent: true,
       
        })  
      
        child.material = geizermat;
    }else if(child.name == 'geizer3'){
        geizergeo = child.geometry

    }else if(child.name == 'eye3'){
      child.material = new THREE.MeshMatcapMaterial({
        matcap: matcapeye
      })
    }else {
    const deermaterial = new THREE.MeshMatcapMaterial({matcap: matcap2, normalMap: deernorm});
    child.material = deermaterial;
  }
  }})
  mesh = gltf.scene;

  const animations = gltf.animations;
  mixer = new THREE.AnimationMixer(gltf.scene);

    // // Add all animations to the mixer
  for (let i = 0; i < animations.length; i++) {
      const action = mixer.clipAction(animations[i]);
      action.play();  
  }

});


function godswork(){


scene = new THREE.Scene();
camera = new THREE.PerspectiveCamera(35,window.innerWidth / window.innerHeight,0.1,2000);
camera.position.set(camerapositions[0].positions.x, camerapositions[0].positions.y, camerapositions[0].positions.z);
camera.rotation.set(camerapositions[0].rotations.x,camerapositions[0].rotations.y,camerapositions[0].rotations.z)
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
renderer = new THREE.WebGLRenderer({  antialias: true, alpha: false });
scene.background = new THREE.Color( 0x122626 );
THREE.ColorManagement.enabled = true;
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
window.addEventListener("resize", onWindowResize, false);

scene.fog = new THREE.Fog(0x122626, 6, 17);


// controls = new OrbitControls(camera, renderer.domElement)

//PP
const renderpass = new RenderPass(scene, camera);
const parameters = {minFilter: THREE.LinearFilter,magFilter: THREE.LinearFilter,format: THREE.RGBAFormat,type: THREE.FloatType};
const renderTarget = new THREE.WebGLRenderTarget( window.innerWidth, window.innerHeight, parameters );
composer = new EffectComposer(renderer, renderTarget);
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(renderpass)
composer.addPass(new EffectPass(camera, new BloomEffect({intensity: 1.3, radius: 1.5})));
composer.addPass(new EffectPass(camera, new SMAAEffect()));
composer.addPass(new EffectPass(camera, new GodRaysEffect(camera, lightsource,{decay: 0.9, weight: 0.3} )));
composer.addPass(new EffectPass(camera, new ChromaticAberrationEffect({offset: new THREE.Vector2(0.0005, 0.0005)})));
composer.addPass(new EffectPass(camera, new VignetteEffect({darkness: 0.6, offset: 0.3,})));





//Lights
const light = new THREE.PointLight(0xffffff, 1);
light.position.set(0,5,0);
scene.add(light);



scene.add(mesh);

//Water
const water = new Water( watergeo,{textureWidth: 128,textureHeight: 128,color: 0xfffff,scale: 5,flowDirection: new THREE.Vector2(0,-10),});
water.position.y = 0.01;
scene.add(water);

const geizer = new Water(geizergeo,{textureWidth: 128,textureHeight: 128,color: 0xfffff,scale: 0.2,flowDirection: new THREE.Vector2(0,7), transparent: true});
scene.add(geizer);

//particles
const particleTexture = new THREE.TextureLoader().load('/textures/particle.png');
const particleMaterial = new THREE.PointsMaterial({size: 0.2, map: particleTexture,transparent: true, blending: THREE.AdditiveBlending,depthWrite: false, color: 0xffffff,opacity: 0.5});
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
particleGeometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
particleSystem.scale.set(0.005,0.005,0.005);
particleSystem.position.set(0,5,2);
scene.add(particleSystem);

};


function animate(){
  requestAnimationFrame(animate);
  waterfallmat.uniforms.uTime.value += clock.getDelta();
  geizermat.uniforms.uTime.value += 0.02;
  waterfallmat2.uniforms.time.value += 0.003;
  // geizermat.uniforms.time.value += 0.003;
  // geizermat2.uniforms.iTime.value += 0.003;
  mixer.update(0.01);
  NodeToyMaterial.tick();
  
  composer.render();


const positions = particleGeometry.attributes.position.array;
for (let i = 0; i < positions.length; i += 4) {
    positions[i] += (Math.random() - 1.5) * 0.2; // Randomly move the x position
    positions[i + 1] += (Math.random() - 1.5) * 0.5; // Randomly move the y position
    positions[i + 2] += (Math.random() - 0.5) * 0.2; // Randomly move the z position
}
particleGeometry.attributes.position.needsUpdate = true;


}


function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
};


let startStep = 1;
let endStep = 0;
let animating = false;


document.body.addEventListener('wheel', ()=>{
  if (event.deltaY > 0 && !animating && startStep !== endStep){
    animating = true

    changeCameraDown(camerapositions[endStep + 1].positions, camerapositions[endStep + 1].rotations)
    endStep = startStep;
    if(startStep + 1 < camerapositions.length) startStep +=1

  }  else if (event.deltaY < 0 && !animating && endStep) {
    animating = true
    if(startStep == endStep){
      endStep -= 1
    } else {
      startStep -= 1
      endStep -= 1
    }

    changeCameraDown(camerapositions[endStep].positions, camerapositions[endStep].rotations)

  }
})

function changeCameraDown(position, rotation){
  animating = true
  gsap.to(camera.position, {
    x: position.x,
    y:position.y,
    z:position.z,
    duration: 1,
  })
  gsap.to(camera.rotation, {
    x: rotation.x, 
    y: rotation.y, 
    z: rotation.z,
    duration: 1,
    onComplete: ()=>{
      // console.log('enter');
      setTimeout(() => {
        animating = false;
      }, 1200);
    },
  })   
}
