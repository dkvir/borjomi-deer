import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { CopyShader } from 'three/examples/jsm/shaders/CopyShader.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { BrightnessContrastShader } from 'three/examples/jsm/shaders/BrightnessContrastShader.js'
import {Water} from 'three/examples/jsm/objects/Water2.js';

import vertexShader from '../shaders/vertex.glsl'
import splashshader1 from '../shaders/splash1.glsl'
import splashshader2 from '../shaders/splash2.glsl'



//variables
let scene,camera,renderer,composer,controls,mixer,watergeo,mesh,particleGeometry;
let manager = new THREE.LoadingManager;
let sceneloader = new GLTFLoader(manager);
let textureLoader = new THREE.TextureLoader();
let cameraanim = [];
const clock = new THREE.Clock();
//textures
let matcap1 = textureLoader.load('textures/Matcap_07.png');
let matcap2 = textureLoader.load('textures/Matcap_05.png');
let rocknorm = textureLoader.load('textures/rock_main_normal.png');
let groundnorm = textureLoader.load('textures/all_normals.png');
let deernorm = textureLoader.load('textures/Deer_normal_01.png');
let bgtex = textureLoader.load('textures/bg_tex.png');
let splash = textureLoader.load('textures/water_01.png')
let waterfallmat,waterfallmat2




let startStep = 1;
let endStep = 0;
let animating = false;





//loaders

manager.onLoad = function (){
  godswork()
  animate()
  
};


sceneloader.load('mesh/Deer.gltf', function(gltf){

camera = gltf.cameras[0];

const hornsMaterial = new THREE.MeshPhysicalMaterial({ color: 0xffffff,metalness: 0,roughness: 0,emissive: 0x00c3b5,emissiveIntensity: 2,
// matcap: matcaptex2,
});

//import mesh
gltf.scene.traverse((child) => {
  if (child.isMesh) {
    //horns
    if (child.name === 'Horns3') {

      child.material = hornsMaterial;
      
   
    } else if (child.name == 'rock_main'){
      const rockmain = new THREE.MeshMatcapMaterial({ matcap: matcap1, normalMap: rocknorm,})
      rockmain.normalScale.set(0.2, 0.2)
      child.material = rockmain;
    } else if(child.name == 'ground'){
        const groundmaterial = new THREE.MeshMatcapMaterial({matcap: matcap1, normalMap: groundnorm,})
        groundmaterial.normalScale.set(0.2, 0.2)
        child.material = groundmaterial;
    } else if(child.name == 'water'){ watergeo = child.geometry;
    } else if(child.name == 'BG'){
      const bgmaterial = new THREE.MeshBasicMaterial({map: bgtex,
        // metalness: 0, roughness: 1
      });
      child.material = bgmaterial;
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
     
      
      
    }else {
    const deermaterial = new THREE.MeshMatcapMaterial({matcap: matcap2, normalMap: deernorm});
    child.material = deermaterial;
  }
  }})
  mesh = gltf.scene;
  

  //import animations
  const animations = gltf.animations;
  mixer = new THREE.AnimationMixer(gltf.scene);

  cameraanim[0] = mixer.clipAction(THREE.AnimationUtils.subclip(gltf.animations[1], "page1", 10, 50, 24));
  cameraanim[1] = mixer.clipAction(THREE.AnimationUtils.subclip(gltf.animations[1], "page2", 80, 120, 24));
  cameraanim[2] = mixer.clipAction(THREE.AnimationUtils.subclip(gltf.animations[1], "page3", 150, 190, 24));


    // // Add all animations to the mixer
  for (let i = 0; i < animations.length; i++) {
    if(gltf.animations[i].name !== "camera_anim") {
      const action = mixer.clipAction(animations[i]);
      action.play();  
    }
  }

});


function godswork(){


scene = new THREE.Scene();
// camera = new THREE.PerspectiveCamera(35,window.innerWidth / window.innerHeight,0.1,2000);
// camera.position.set(0, 3, 20);
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
renderer = new THREE.WebGLRenderer({ precision: "highp", antialias: true, alpha: false });
scene.background = new THREE.Color( 0x02101f );
THREE.ColorManagement.enabled = false;
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
window.addEventListener("resize", onWindowResize, false);

scene.fog = new THREE.Fog(0x02101f, 7, 20);

// controls = new OrbitControls(camera, renderer.domElement)

//PP
const renderpass = new RenderPass(scene, camera)
const parameters = {
	minFilter: THREE.LinearFilter,
	magFilter: THREE.LinearFilter,
	format: THREE.RGBAFormat,
	type: THREE.FloatType,

};
const renderTarget = new THREE.WebGLRenderTarget( window.innerWidth, window.innerHeight, parameters );
composer = new EffectComposer(renderer, renderTarget);
composer.setSize(window.innerWidth, window.innerHeight);
const bokehPass = new BokehPass(scene, camera, {
  focus: 5, 
  aperture: 0.001,
  maxblur: 0.005,
  width: window.innerWidth,
  height: window.innerHeight,
});
const brightnessContrastPass = new ShaderPass(BrightnessContrastShader);
brightnessContrastPass.uniforms.brightness.value = 0.01;
brightnessContrastPass.uniforms.contrast.value = 0.1; 
composer.addPass(renderpass)
composer.addPass(brightnessContrastPass);
// composer.addPass(bokehPass);

//Lights
const rimlight = new THREE.PointLight(0x00c3b5, 2, 100);
const rightlight = new THREE.PointLight(0xff0072, 1, 100);
const leftlight = new THREE.PointLight(0xffffff, 2, 100);
rimlight.position.set(0, 3, -5);
rightlight.position.set(5, 0, 0);
leftlight.position.set(-3, 0, 5);
scene.add(rimlight, rightlight, leftlight);





scene.add(mesh)

//Water
const water = new Water( watergeo,{textureWidth: 1024,textureHeight: 1024,color: 0xfffff,scale: 5,flowDirection: new THREE.Vector2(0,-10),});
water.position.y = 0.01;
scene.add(water);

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
  waterfallmat2.uniforms.time.value += 0.003;
  mixer.update(0.01);
  // controls.update();
  composer.render();
  // renderer.render(scene, camera);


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


function playScroll(index) {
  cameraanim[index].reset()
  cameraanim[index].timeScale = 1;
  cameraanim[index].setLoop(THREE.LoopOnce);
  cameraanim[index].clampWhenFinished = true;
  cameraanim[index].play();
}

function playScrollReverse(index) {
  cameraanim[index].paused = false;
  cameraanim[index].timeScale = -1;
  cameraanim[index].setLoop(THREE.LoopOnce);
  cameraanim[index].clampWhenFinished = true;
  cameraanim[index].play();
}


window.addEventListener('wheel', ()=>{
  if (event.deltaY > 0 && !animating && startStep !== endStep){
    animating = true
    setTimeout(() => {
      animating = false
    },cameraanim[endStep]._clip.duration * 1000 + 500 );
    playScroll(endStep)
    
    endStep = startStep;
    if(startStep < cameraanim.length) startStep +=1

  }  else if (event.deltaY < 0 && !animating && endStep) {
    animating = true

    if(endStep == startStep){
      endStep -= 1;
    } else if(endStep < startStep ){
      startStep -= 1;
      endStep -= 1;
    }

    setTimeout(() => {
      animating = false
    },cameraanim[endStep]._clip.duration * 1000 + 500  );
    console.log(cameraanim[endStep]._clip.duration)
    playScrollReverse(endStep)

  }
})

