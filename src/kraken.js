import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import * as TWEEN from "@tweenjs/tween.js";


let scene, renderer, camera, camcontrols;
let kraken, mar;
let tentaculos = [];
let agitacion = 1.0;

init();
animationLoop();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a192f);
  scene.fog = new THREE.FogExp2(0x0a192f, 0.015); 
  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 12, 32);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  camcontrols = new OrbitControls(camera, renderer.domElement);
  camcontrols.maxPolarAngle = Math.PI / 2 - 0.05;


  const ambientLight = new THREE.AmbientLight(0x224466, 1.5);
  scene.add(ambientLight);

  const moonLight = new THREE.DirectionalLight(0xaaccff, 2.5);
  moonLight.position.set(30, 50, 20);
  scene.add(moonLight);

  creaMar();
  creaKraken();
  iniciarCoreografiaTween();

  window.addEventListener("pointerdown", lanzarAtaqueTween);
  window.addEventListener("resize", onWindowResize);
}

function creaMar() {
  const geoMar = new THREE.PlaneGeometry(250, 250, 128, 128);
  geoMar.rotateX(-Math.PI / 2);

  const matMar = new THREE.MeshStandardMaterial({
    color: 0x0b4f6c,
    roughness: 0.15, 
    metalness: 0.35,  
    flatShading: true
  });

  mar = new THREE.Mesh(geoMar, matMar);
  scene.add(mar);
}

function creaKraken() {
  const radioCabeza = 3.5;
  const ntent = 8; 

  kraken = new THREE.Group();

  const geoCabeza = new THREE.SphereGeometry(radioCabeza, 32, 24);
  geoCabeza.scale(1, 1.4, 1);
  const matKraken = new THREE.MeshPhongMaterial({
    color: 0x8b1e3f,
    emissive: 0x2a0812,
    shininess: 30,
  });
  const cabeza = new THREE.Mesh(geoCabeza, matKraken);
  cabeza.position.y = 1.5;
  kraken.add(cabeza);

  const geoOjo = new THREE.SphereGeometry(0.45, 16, 16);
  const matOjo = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
  const ojoIzq = new THREE.Mesh(geoOjo, matOjo);
  const ojoDer = new THREE.Mesh(geoOjo, matOjo);
  ojoIzq.position.set(-1.4, 1.2, 3.0);
  ojoDer.position.set(1.4, 1.2, 3.0);
  kraken.add(ojoIzq, ojoDer);


  const ejeX = new THREE.Vector3(1, 0, 0);

  for (let k = 0; k < ntent; k++) {
    const angulo = (k / ntent) * Math.PI * 2;
    const tentaculo = creaTentaculo(matKraken);
    tentaculo.userData.fase = k * 0.8;

    const pivote = new THREE.Group();
    const dir = new THREE.Vector3(
      Math.cos(angulo) * 0.75,
      0.65,
      Math.sin(angulo) * 0.75
    ).normalize();

    pivote.position.y = -6
    pivote.quaternion.setFromUnitVectors(ejeX, dir);
    tentaculo.position.x = radioCabeza * 0.7 + tentaculo.userData.longitud / 2;

    pivote.add(tentaculo);
    kraken.add(pivote);
    tentaculos.push(tentaculo);
  }

  kraken.position.y = -4;
  scene.add(kraken);
}

function creaTentaculo(material) {
  const grosortentaculos = 2;
  const largotentaculos = 9;
  const longitud = grosortentaculos * largotentaculos;
  const longitud2 = longitud * 0.5;
  

  const bones = [];
  let prevBone = new THREE.Bone();
  bones.push(prevBone);
  prevBone.position.x = -longitud2;

  for (let i = 0; i < largotentaculos; i++) {
    const bone = new THREE.Bone();
    bone.position.x = grosortentaculos;
    bones.push(bone);
    prevBone.add(bone);
    prevBone = bone;
  }

  const skeleton = new THREE.Skeleton(bones);
  const geometry = new THREE.CylinderGeometry(0.12, 0.75, longitud, 10, largotentaculos * 3, true);

  const position = geometry.attributes.position;
  const vertex = new THREE.Vector3();
  const skinIndices = [];
  const skinWeights = [];

  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i);
    const y = vertex.y + longitud2;
    const skinIndex = Math.min(Math.floor(y / grosortentaculos), largotentaculos);
    const skinWeight = ((y -6) % grosortentaculos) / grosortentaculos;

    skinIndices.push(skinIndex, Math.min(skinIndex + 1, largotentaculos), 0, 0);
    skinWeights.push(1 - skinWeight, skinWeight, 0, 0);
  }

  geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndices, 4));
  geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeights, 4));

  const tentaculo = new THREE.SkinnedMesh(geometry, material);
  tentaculo.add(bones[0]);
  tentaculo.bind(skeleton);
  tentaculo.geometry.rotateZ(-Math.PI / 2);
  tentaculo.userData.longitud = longitud;

  return tentaculo;
}

function iniciarCoreografiaTween() {
  const estado = { y: -3, rotY: 0, x: 0, z: 0 };

  const emerger = new TWEEN.Tween(estado)
    .to({ y: 1.5, rotY: Math.PI * 0.5, x: 3, z: 2 }, 4000)
    .easing(TWEEN.Easing.Sinusoidal.InOut)
    .onUpdate(() => {
      kraken.position.set(estado.x, estado.y, estado.z);
      kraken.rotation.y = estado.rotY;
    });

  const patrullar = new TWEEN.Tween(estado)
    .to({ y: 0.5, rotY: Math.PI * 1.3, x: -4, z: -3 }, 4500)
    .easing(TWEEN.Easing.Quadratic.InOut)
    .onUpdate(() => {
      kraken.position.set(estado.x, estado.y, estado.z);
      kraken.rotation.y = estado.rotY;
    });

  const sumergir = new TWEEN.Tween(estado)
    .to({ y: -3, rotY: Math.PI * 2, x: 0, z: 0 }, 4000)
    .easing(TWEEN.Easing.Sinusoidal.InOut)
    .onUpdate(() => {
      kraken.position.set(estado.x, estado.y, estado.z);
      kraken.rotation.y = estado.rotY;
    });

  emerger.chain(patrullar);
  patrullar.chain(sumergir);
  sumergir.chain(emerger);

  emerger.start();
}

function lanzarAtaqueTween() {
  new TWEEN.Tween({ impulso: 1.0, escala: 1.0 })
    .to({ impulso: 2.6, escala: 1.18 }, 450)
    .easing(TWEEN.Easing.Back.Out)
    .yoyo(true)
    .repeat(1)
    .onUpdate((obj) => {
      agitacion = obj.impulso;
      kraken.scale.setScalar(obj.escala);
    })
    .start();
}

function degreesToRadians(degrees) {
  return degrees * (Math.PI / 180);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animationLoop() {
  requestAnimationFrame(animationLoop);
  const time = Date.now() * 0.001;

  TWEEN.update();

  const posMar = mar.geometry.attributes.position;
  for (let i = 0; i < posMar.count; i++) {
    const x = posMar.getX(i);
    const z = posMar.getZ(i);
    const ola =
      Math.sin(x * 0.35 + time * 2.2) * 0.45 +
      Math.cos(z * 0.35 + time * 1.8) * 0.45 +
      Math.sin((x + z) * 0.7 - time * 3.0) * 0.2;
    posMar.setY(i, ola);
  }
  posMar.needsUpdate = true;
  mar.geometry.computeVertexNormals();


  for (const tentaculo of tentaculos) {
    const fase = tentaculo.userData.fase;
    const bones = tentaculo.skeleton.bones;

    for (let i = 0; i < bones.length; i++) {
      bones[i].rotation.z = degreesToRadians(
        5.5 * agitacion * i * Math.sin(2.0 * time * Math.sqrt(agitacion) - i * 0.8 + fase)
      );
      bones[i].rotation.x = degreesToRadians(
        1.5 * i * Math.cos(0.5 * time + i + fase)
      );
    }
  }

  renderer.render(scene, camera);
}