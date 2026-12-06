import * as THREE from "three";

const targets = [
  { id: "plywood", name: "Plywood panel", durability: 90, pattern: "plywood", color: "#b8783f", shape: "panel" },
  { id: "brick", name: "Brick panel", durability: 120, pattern: "brick", color: "#a7513b", shape: "panel" },
  { id: "concrete", name: "Concrete panel", durability: 135, pattern: "concrete", color: "#7d8582", shape: "panel" },
  { id: "two-by-four", name: "2x4 in. bundle", durability: 82, pattern: "wood", color: "#bd8d54", shape: "two-by-four" },
  { id: "two-by-six", name: "2x6 in. bundle", durability: 105, pattern: "wood", color: "#a87845", shape: "two-by-six" },
  { id: "steel", name: "Steel panel", durability: 150, pattern: "steel", color: "#667e87", shape: "panel" },
];

const devices = [
  { id: "ar15", name: "AR-15 inspired", damage: 14, energy: 140, speed: 45, interval: 250, capacity: 12, reload: 1800 },
  { id: "m16", name: "M16 inspired", damage: 18, energy: 180, speed: 50, interval: 180, capacity: 16, reload: 2000 },
  { id: "rocket", name: "Rocket launcher", damage: 55, energy: 550, speed: 16, interval: 1100, capacity: 1, reload: 2400, explosive: true },
  { id: "grenade", name: "Grenade launcher", damage: 38, energy: 380, speed: 20, interval: 650, capacity: 4, reload: 2200, explosive: true },
];

const canvas = document.querySelector("#range-canvas");
const targetSelect = document.querySelector("#target-select");
const distanceInput = document.querySelector("#range-distance");
const distanceOutput = document.querySelector("#distance-value");
const deviceSelect = document.querySelector("#device-select");
const damageOutput = document.querySelector("#device-damage");
const energyOutput = document.querySelector("#device-energy");
const ammoOutput = document.querySelector("#ammo-status");
const targetTitle = document.querySelector("#scene-target-name");
const targetReadout = document.querySelector("#readout-target");
const durabilityOutput = document.querySelector("#durability-value");
const durabilityMeter = document.querySelector("#durability-meter");
const meter = document.querySelector(".meter");
const shotOutput = document.querySelector("#shot-count");
const impactOutput = document.querySelector("#impact-result");
const statusMessage = document.querySelector("#status-message");
const rangeState = document.querySelector("#range-state-text");
const disabledBanner = document.querySelector("#disabled-banner");
const enterRangeButton = document.querySelector("#enter-range");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#8bdcff");
scene.fog = new THREE.Fog("#b7edff", 18, 38);

const camera = new THREE.PerspectiveCamera(66, 1, 0.1, 80);
camera.position.set(0, 1.65, 6);
camera.rotation.order = "YXZ";
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const raycaster = new THREE.Raycaster();
const targetRoot = new THREE.Group();
targetRoot.position.set(0, 1.65, -9);
scene.add(targetRoot);
const targetFrame = new THREE.Group();
scene.add(targetFrame);
const builderRoot = new THREE.Group();
builderRoot.visible = false;
scene.add(builderRoot);

const loadoutRoot = new THREE.Group();
loadoutRoot.position.set(0.5, -0.32, -1.45);
loadoutRoot.scale.setScalar(0.72);
camera.add(loadoutRoot);
const loadoutRestPosition = loadoutRoot.position.clone();
let reloadPart = null;
let reloadPartHome = null;

let targetMeshes = [];
let targetIndex = 0;
let deviceIndex = 0;
let durability = targets[targetIndex].durability;
let shots = 0;
let yaw = 0;
let pitch = 0;
let recoilPitch = 0;
let lastFrameTime = performance.now();
let lastShotAt = 0;
let ammo = devices[0].capacity;
let reloadUntil = 0;
let reloadStartedAt = 0;
let generation = 0;
let buildStartedAt = 0;
let buildUntil = 0;
let builderArms = [];
let builderLegs = [];
let builderToolParts = [];
let builderThumb = null;
let builderRightGlove = null;
let builderPhase = "hidden";
let walkStartedAt = 0;
let walkDuration = 0;
let thumbsUpStartedAt = 0;
const builderWalkStart = new THREE.Vector3();
const builderWalkEnd = new THREE.Vector3(-1.25, 0, 1.2);
const projectiles = [];
const effects = [];
const movementKeys = new Set();
const movementSpeed = 4;
const buildDuration = 850;
const builderWalkSpeed = 4;
const thumbsUpDuration = 3000;
let dragPointerId = null;
let lastPointerX = 0;
let lastPointerY = 0;
let draggedThisPointer = false;

function addBox(parent, size, position, material, options = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (options.target) {
    mesh.userData.isTarget = true;
    mesh.userData.targetSize = { width: size[0], height: size[1], depth: size[2] };
    mesh.userData.damageHoles = [];
    targetMeshes.push(mesh);
  }
  parent.add(mesh);
  return mesh;
}

function createSurfaceTexture(pattern, baseColor) {
  const surface = document.createElement("canvas");
  surface.width = 512;
  surface.height = 512;
  const context = surface.getContext("2d");
  context.fillStyle = baseColor;
  context.fillRect(0, 0, surface.width, surface.height);

  if (pattern === "brick") {
    context.fillStyle = "#b9a493";
    for (let row = 0; row < 8; row += 1) {
      const offset = row % 2 === 0 ? 0 : 64;
      context.fillRect(0, row * 64, 512, 7);
      for (let column = -1; column < 8; column += 1) {
        context.fillRect(column * 128 + offset, row * 64, 7, 64);
      }
    }
  } else if (pattern === "steel") {
    context.strokeStyle = "rgb(226 244 243 / 17%)";
    context.lineWidth = 3;
    for (let offset = -512; offset < 1024; offset += 44) {
      context.beginPath();
      context.moveTo(offset, 0);
      context.lineTo(offset - 512, 512);
      context.stroke();
    }
  } else if (pattern === "concrete") {
    let seed = 41;
    for (let index = 0; index < 620; index += 1) {
      seed = (seed * 16807) % 2147483647;
      const x = seed % 512;
      seed = (seed * 16807) % 2147483647;
      const y = seed % 512;
      const shade = seed % 2 === 0 ? "rgb(231 235 224 / 12%)" : "rgb(23 34 36 / 13%)";
      context.fillStyle = shade;
      context.fillRect(x, y, 2 + (seed % 4), 2 + (seed % 4));
    }
  } else {
    context.strokeStyle = pattern === "plywood" ? "rgb(83 48 25 / 25%)" : "rgb(76 49 24 / 28%)";
    context.lineWidth = pattern === "plywood" ? 5 : 3;
    for (let y = 18; y < 512; y += pattern === "plywood" ? 29 : 38) {
      context.beginPath();
      context.moveTo(0, y);
      context.bezierCurveTo(145, y - 10, 350, y + 9, 512, y - 2);
      context.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function disposeTarget() {
  while (targetRoot.children.length > 0) {
    const object = targetRoot.children[0];
    targetRoot.remove(object);
    object.traverse((child) => {
      child.geometry?.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((material) => {
          material.map?.dispose();
          material.dispose();
        });
      } else if (child.material) {
        child.material.map?.dispose();
        child.material.dispose();
      }
    });
  }
}

function buildTarget() {
  disposeTarget();
  targetMeshes = [];
  targetRoot.visible = true;
  targetRoot.scale.setScalar(1);

  const target = targets[targetIndex];
  const texture = createSurfaceTexture(target.pattern, target.color);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: target.id === "steel" ? 0.34 : 0.78,
    metalness: target.id === "steel" ? 0.48 : 0.02,
  });

  if (target.shape === "panel") {
    addBox(targetRoot, [3.2, 2.35, 0.32], [0, 0, 0], material, { target: true });
  } else if (target.shape === "two-by-four") {
    for (const y of [-0.63, -0.21, 0.21, 0.63]) {
      addBox(targetRoot, [3.05, 0.46, 0.42], [0, y, 0], material, { target: true });
    }
  } else {
    for (const y of [-0.52, 0, 0.52]) {
      addBox(targetRoot, [3.05, 0.58, 0.48], [0, y, 0], material, { target: true });
    }
  }
  updateReadout();
  startConstruction();
}

function buildLoadoutModel() {
  for (const part of loadoutRoot.children) {
    part.geometry.dispose();
    part.material.dispose();
  }
  loadoutRoot.clear();
  reloadPart = null;
  reloadPartHome = null;

  const device = devices[deviceIndex];
  const shellColor = device.id === "grenade" ? 0x9b8968 : device.id === "rocket" ? 0x69796f : 0x68756b;
  const shell = new THREE.MeshStandardMaterial({ color: shellColor, roughness: 0.65, transparent: false });
  const accent = new THREE.MeshStandardMaterial({ color: 0xb0bec0, roughness: 0.48, metalness: 0.25, transparent: false });
  const dark = new THREE.MeshStandardMaterial({ color: 0x414a49, roughness: 0.6, transparent: false });
  const addPart = (geometry, material, position, rotation = [0, 0, 0]) => {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(...position);
    part.rotation.set(...rotation);
    loadoutRoot.add(part);
    return part;
  };

  addPart(new THREE.BoxGeometry(0.28, 0.23, 0.7), shell, [0, 0, 0]);
  addPart(new THREE.BoxGeometry(0.16, 0.29, 0.16), dark, [0, -0.22, 0.2], [0.18, 0, 0]);
  addPart(new THREE.BoxGeometry(0.22, 0.16, 0.48), shell, [0, 0.02, 0.5]);
  addPart(new THREE.BoxGeometry(0.25, 0.23, 0.12), dark, [0, 0.01, 0.73]);
  addPart(new THREE.BoxGeometry(0.18, 0.04, 0.65), dark, [0, 0.15, -0.15]);
  for (let z = -0.4; z <= 0.1; z += 0.1) {
    addPart(new THREE.BoxGeometry(0.22, 0.025, 0.035), accent, [0, 0.18, z]);
  }
  addPart(new THREE.TorusGeometry(0.1, 0.014, 6, 12, Math.PI), dark, [0, -0.13, 0.06], [0, Math.PI / 2, Math.PI]);
  if (device.id === "rocket") {
    addPart(new THREE.CylinderGeometry(0.18, 0.18, 1.35, 12), shell, [0, 0.08, -0.3], [Math.PI / 2, 0, 0]);
    addPart(new THREE.ConeGeometry(0.17, 0.38, 12), dark, [0, 0.08, -1.12], [-Math.PI / 2, 0, 0]);
    addPart(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), accent, [0, 0.08, -0.75], [Math.PI / 2, 0, 0]);
    addPart(new THREE.BoxGeometry(0.12, 0.23, 0.12), dark, [0, -0.16, -0.45], [0.2, 0, 0]);
    addPart(new THREE.BoxGeometry(0.12, 0.16, 0.2), dark, [0, 0.3, -0.15]);
  } else if (device.id === "grenade") {
    addPart(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 12), shell, [0, -0.12, -0.2], [Math.PI / 2, 0, 0]);
    addPart(new THREE.CylinderGeometry(0.12, 0.12, 0.75, 12), dark, [0, 0.04, -0.64], [Math.PI / 2, 0, 0]);
    addPart(new THREE.BoxGeometry(0.15, 0.12, 0.22), dark, [0, 0.23, -0.12]);
    for (const x of [-0.16, 0, 0.16]) {
      addPart(new THREE.CylinderGeometry(0.05, 0.05, 0.31, 8), accent, [x, -0.12, -0.2], [Math.PI / 2, 0, 0]);
    }
    addPart(new THREE.BoxGeometry(0.12, 0.2, 0.1), dark, [0, -0.15, -0.75]);
  } else {
    addPart(new THREE.BoxGeometry(0.18, 0.22, 0.16), dark, [0, -0.2, -0.08], [-0.16, 0, 0]);
    addPart(new THREE.BoxGeometry(0.2, 0.16, 0.67), shell, [0, 0.02, -0.62]);
    addPart(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), dark, [0, 0.02, -1.14], [Math.PI / 2, 0, 0]);
    addPart(new THREE.BoxGeometry(0.12, 0.1, device.id === "m16" ? 0.36 : 0.22), dark, [0, 0.17, 0]);
    for (const z of [-0.85, -0.7, -0.55, -0.4]) {
      addPart(new THREE.BoxGeometry(0.025, 0.06, 0.08), accent, [0.11, 0.02, z]);
    }
    addPart(new THREE.BoxGeometry(0.025, 0.08, 0.18), accent, [0.15, 0.04, 0.1]);
    addPart(new THREE.BoxGeometry(0.12, 0.14, 0.05), dark, [0, 0.16, -0.94]);
    addPart(new THREE.BoxGeometry(0.16, 0.05, 0.2), accent, [0, -0.32, -0.07]);
  }
  const reloadGeometry = device.id === "rocket" || device.id === "grenade"
    ? new THREE.CylinderGeometry(0.11, 0.11, 0.28, 10)
    : new THREE.BoxGeometry(0.17, 0.3, 0.18);
  reloadPart = addPart(
    reloadGeometry,
    accent,
    [0, -0.31, 0.18],
    device.id === "rocket" || device.id === "grenade" ? [Math.PI / 2, 0, 0] : [0.12, 0, 0],
  );
  reloadPartHome = reloadPart.position.clone();
  addPart(new THREE.BoxGeometry(0.08, 0.03, 0.2), accent, [0, 0.13, 0.12]);
}

function createRange() {
  const hemisphere = new THREE.HemisphereLight("#effbff", "#4472a1", 2.1);
  scene.add(hemisphere);

  const keyLight = new THREE.DirectionalLight("#fff2c2", 2.5);
  keyLight.position.set(-4, 8, 3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight("#ff8eb6", 28, 18);
  fillLight.position.set(4, 4, -5);
  scene.add(fillLight);

  const floorTexture = createFloorTexture();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 42),
    new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.94, metalness: 0.01 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.04, -8);
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMaterial = new THREE.MeshStandardMaterial({ color: "#5c8fc0", roughness: 0.82 });
  addBox(scene, [0.35, 5, 28], [-7.3, 2.45, -8], wallMaterial);
  addBox(scene, [0.35, 5, 28], [7.3, 2.45, -8], wallMaterial);

  const frameMaterial = new THREE.MeshStandardMaterial({ color: "#777f82", roughness: 0.7 });
  const roofMaterial = new THREE.MeshStandardMaterial({ color: "#626d73", roughness: 0.9 });
  addBox(scene, [14.9, 0.22, 28], [0, 5.05, -8], roofMaterial);
  for (const z of [-20, -14, -8, -2, 4]) {
    addBox(scene, [14.6, 0.18, 0.2], [0, 4.86, z], frameMaterial);
  }
  addBox(targetFrame, [0.16, 3.2, 0.18], [-1.86, 1.58, 0.28], frameMaterial);
  addBox(targetFrame, [0.16, 3.2, 0.18], [1.86, 1.58, 0.28], frameMaterial);
  addBox(targetFrame, [3.88, 0.16, 0.18], [0, 3.1, 0.28], frameMaterial);
  addBox(targetFrame, [4.6, 0.22, 1.2], [0, 0.1, 0.7], frameMaterial);

  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 8),
    new THREE.MeshStandardMaterial({ map: createRangeBackdropTexture(), roughness: 1, side: THREE.DoubleSide }),
  );
  backWall.position.set(0, 4, -23);
  scene.add(backWall);

  const backstop = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 12),
    new THREE.MeshStandardMaterial({ color: "#8a7560", roughness: 1 }),
  );
  backstop.scale.set(10, 0.7, 1.7);
  backstop.position.set(0, 0.25, -21.5);
  backstop.receiveShadow = true;
  scene.add(backstop);

  const lane = new THREE.MeshStandardMaterial({ color: "#535e60", roughness: 0.94 });
  const trim = new THREE.MeshStandardMaterial({ color: "#a1a8aa", roughness: 0.8 });
  addBox(scene, [10, 0.08, 25], [0, 0.01, -6], lane);
  for (const x of [-4.6, -2.3, 2.3, 4.6]) {
    addBox(scene, [0.06, 0.02, 24], [x, 0.07, -6], trim);
    addBox(scene, [0.09, 2.8, 4], [x, 1.4, 4], wallMaterial);
  }
  for (const z of [-3, -9, -15]) {
    addBox(scene, [9.4, 0.025, 0.08], [0, 0.07, z], trim);
  }
  addBox(scene, [10, 0.18, 1.1], [0, 0.58, 3.4], frameMaterial);
  addBox(scene, [10, 0.15, 0.3], [0, 4.4, -4], frameMaterial);
  for (const x of [-5, 5]) {
    for (const z of [-16, -10, -4, 2]) {
      addBox(scene, [0.22, 4.7, 0.22], [x, 2.35, z], frameMaterial);
    }
  }
  createBuilder();
}

function createFloorTexture() {
  const surface = document.createElement("canvas");
  surface.width = 512;
  surface.height = 512;
  const context = surface.getContext("2d");
  context.fillStyle = "#707574";
  context.fillRect(0, 0, surface.width, surface.height);

  let seed = 193;
  for (let index = 0; index < 900; index += 1) {
    seed = (seed * 16807) % 2147483647;
    const x = seed % 512;
    seed = (seed * 16807) % 2147483647;
    const y = seed % 512;
    const shade = seed % 2 === 0 ? "rgb(232 233 225 / 9%)" : "rgb(28 34 35 / 11%)";
    context.fillStyle = shade;
    context.fillRect(x, y, 2 + (seed % 5), 2 + (seed % 5));
  }

  context.strokeStyle = "rgb(39 46 47 / 35%)";
  context.lineWidth = 3;
  for (const offset of [128, 256, 384]) {
    context.beginPath();
    context.moveTo(offset, 0);
    context.lineTo(offset, 512);
    context.stroke();
    context.beginPath();
    context.moveTo(0, offset);
    context.lineTo(512, offset);
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createRangeBackdropTexture() {
  const surface = document.createElement("canvas");
  surface.width = 1024;
  surface.height = 512;
  const context = surface.getContext("2d");
  const sky = context.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#83c9e8");
  sky.addColorStop(0.58, "#d0e3d5");
  sky.addColorStop(1, "#b7ad88");
  context.fillStyle = sky;
  context.fillRect(0, 0, 1024, 512);

  context.fillStyle = "#9cae9c";
  context.beginPath();
  context.moveTo(0, 310);
  context.lineTo(0, 245);
  for (let x = 0; x <= 1024; x += 64) {
    context.lineTo(x, 210 + Math.sin(x * 0.018) * 38 + Math.sin(x * 0.043) * 17);
  }
  context.lineTo(1024, 330);
  context.closePath();
  context.fill();

  context.fillStyle = "#748b78";
  context.beginPath();
  context.moveTo(0, 345);
  for (let x = 0; x <= 1024; x += 48) {
    context.lineTo(x, 300 + Math.sin(x * 0.013 + 1.5) * 28 + Math.sin(x * 0.037) * 13);
  }
  context.lineTo(1024, 420);
  context.lineTo(0, 420);
  context.closePath();
  context.fill();

  context.fillStyle = "#526b5c";
  for (let x = 12; x < 1024; x += 34) {
    const baseY = 375 + Math.sin(x * 0.021) * 14;
    const height = 40 + ((x * 17) % 34);
    context.beginPath();
    context.moveTo(x, baseY - height);
    context.lineTo(x - 13, baseY - 5);
    context.lineTo(x - 5, baseY - 8);
    context.lineTo(x - 18, baseY + 9);
    context.lineTo(x + 18, baseY + 9);
    context.lineTo(x + 5, baseY - 8);
    context.lineTo(x + 13, baseY - 5);
    context.closePath();
    context.fill();
  }

  context.fillStyle = "#927a5e";
  context.fillRect(0, 414, 1024, 98);
  context.fillStyle = "#a58b68";
  context.beginPath();
  context.moveTo(0, 414);
  context.quadraticCurveTo(512, 385, 1024, 414);
  context.lineTo(1024, 512);
  context.lineTo(0, 512);
  context.closePath();
  context.fill();

  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createBuilder() {
  const materials = {
    pants: new THREE.MeshStandardMaterial({ color: "#35445b", roughness: 0.86 }),
    vest: new THREE.MeshStandardMaterial({ color: "#c9ef43", roughness: 0.72 }),
    reflective: new THREE.MeshStandardMaterial({ color: "#f5f5e8", roughness: 0.42, metalness: 0.12 }),
    helmet: new THREE.MeshStandardMaterial({ color: "#ffd447", roughness: 0.58 }),
    skin: new THREE.MeshStandardMaterial({ color: "#c98e67", roughness: 0.9 }),
    gloves: new THREE.MeshStandardMaterial({ color: "#ddd2b0", roughness: 0.86 }),
    boots: new THREE.MeshStandardMaterial({ color: "#30383b", roughness: 0.9 }),
    tool: new THREE.MeshStandardMaterial({ color: "#8b6340", roughness: 0.82 }),
    toolHead: new THREE.MeshStandardMaterial({ color: "#aeb7b8", roughness: 0.48, metalness: 0.28 }),
    glasses: new THREE.MeshStandardMaterial({ color: "#87d7e8", roughness: 0.24, metalness: 0.18 }),
  };
  const addPart = (parent, geometry, material, position) => {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(...position);
    part.castShadow = true;
    parent.add(part);
    return part;
  };

  builderRoot.scale.setScalar(0.58);
  builderRoot.rotation.y = 1.1;
  addPart(builderRoot, new THREE.BoxGeometry(0.42, 0.52, 0.28), materials.vest, [0, 0.98, 0]);
  addPart(builderRoot, new THREE.BoxGeometry(0.48, 0.05, 0.3), materials.reflective, [0, 0.81, 0]);
  addPart(builderRoot, new THREE.BoxGeometry(0.48, 0.05, 0.3), materials.reflective, [0, 1.13, 0]);
  addPart(builderRoot, new THREE.SphereGeometry(0.16, 12, 8), materials.skin, [0, 1.42, 0]);
  const helmet = addPart(
    builderRoot,
    new THREE.SphereGeometry(0.19, 12, 8),
    materials.helmet,
    [0, 1.59, 0],
  );
  helmet.scale.set(1.12, 0.52, 1.02);
  addPart(builderRoot, new THREE.BoxGeometry(0.44, 0.035, 0.34), materials.helmet, [0, 1.54, 0]);
  addPart(builderRoot, new THREE.BoxGeometry(0.31, 0.06, 0.04), materials.glasses, [0, 1.44, 0.15]);

  builderLegs = [];
  for (const x of [-0.12, 0.12]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.75, 0);
    builderRoot.add(leg);
    addPart(leg, new THREE.BoxGeometry(0.17, 0.56, 0.18), materials.pants, [0, -0.28, 0]);
    addPart(leg, new THREE.BoxGeometry(0.22, 0.14, 0.3), materials.boots, [0, -0.63, 0.045]);
    builderLegs.push(leg);
  }

  builderArms = [];
  builderToolParts = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.25, 1.19, 0);
    builderRoot.add(arm);
    addPart(arm, new THREE.BoxGeometry(0.15, 0.35, 0.16), materials.vest, [0, -0.17, 0]);
    addPart(arm, new THREE.BoxGeometry(0.13, 0.32, 0.13), materials.pants, [0, -0.48, 0.035]);
    const glove = addPart(arm, new THREE.SphereGeometry(0.075, 8, 6), materials.gloves, [0, -0.67, 0.08]);
    builderArms.push(arm);
    if (side > 0) {
      builderRightGlove = glove;
      builderThumb = new THREE.Group();
      builderThumb.position.set(0, -0.67, 0.08);
      builderThumb.visible = false;
      arm.add(builderThumb);
      const palm = addPart(
        builderThumb,
        new THREE.SphereGeometry(0.1, 12, 8),
        materials.gloves,
        [0, 0, 0],
      );
      palm.scale.set(0.82, 1, 0.68);
      for (let finger = 0; finger < 4; finger += 1) {
        const x = (finger - 1.5) * 0.045;
        addPart(
          builderThumb,
          new THREE.CapsuleGeometry(0.022, 0.055, 4, 8),
          materials.gloves,
          [x, 0.055, 0.035],
        );
        addPart(
          builderThumb,
          new THREE.SphereGeometry(0.022, 8, 6),
          materials.gloves,
          [x, 0.012, 0.085],
        );
      }
      addPart(
        builderThumb,
        new THREE.CapsuleGeometry(0.03, 0.08, 4, 8),
        materials.gloves,
        [0.09, -0.09, 0.035],
      );
      addPart(
        builderThumb,
        new THREE.CapsuleGeometry(0.028, 0.1, 4, 8),
        materials.gloves,
        [0.1, -0.18, 0.035],
      );
      addPart(
        builderThumb,
        new THREE.SphereGeometry(0.03, 8, 6),
        materials.gloves,
        [0.1, -0.25, 0.035],
      );
    }
    if (side > 0) {
      builderToolParts.push(addPart(arm, new THREE.BoxGeometry(0.045, 0.38, 0.045), materials.tool, [0.09, -0.58, 0.1]));
      builderToolParts.push(addPart(arm, new THREE.BoxGeometry(0.2, 0.075, 0.08), materials.toolHead, [0.09, -0.39, 0.1]));
    }
  }
}

function startConstruction() {
  buildStartedAt = performance.now();
  buildUntil = buildStartedAt + buildDuration;
  builderPhase = "building";
  builderRoot.position.set(-2.25, 0, targetRoot.position.z + 0.7);
  builderRoot.visible = true;
  builderArms.forEach((arm) => arm.rotation.set(0, 0, 0));
  builderLegs.forEach((leg) => leg.rotation.set(0, 0, 0));
  builderToolParts.forEach((part) => {
    part.visible = true;
  });
  builderRightGlove.visible = true;
  builderThumb.visible = false;
  targetMeshes.forEach((mesh) => {
    const height = mesh.geometry.parameters.height;
    const restY = mesh.userData.buildRestY ?? mesh.position.y;
    mesh.userData.buildRestY = restY;
    mesh.scale.y = 0.025;
    mesh.position.y = restY - (height * (1 - mesh.scale.y)) / 2;
  });
  rangeState.textContent = "BUILDING";
  impactOutput.textContent = "Worker assembling target";
  statusMessage.textContent = "A PPE-equipped worker is rapidly assembling the target.";
}

function updateConstruction(now) {
  if (buildUntil) {
    const elapsed = now - buildStartedAt;
    const lastDelay = Math.min((targetMeshes.length - 1) * 0.1, buildDuration * 0.45);
    targetMeshes.forEach((mesh, index) => {
      const delay = Math.min(index * 0.1, lastDelay);
      const progress = THREE.MathUtils.clamp((elapsed - delay) / (buildDuration - delay), 0, 1);
      const eased = 1 - (1 - progress) ** 3;
      mesh.scale.y = 0.025 + eased * 0.975;
      mesh.position.y = mesh.userData.buildRestY
        - (mesh.geometry.parameters.height * (1 - mesh.scale.y)) / 2;
    });
    const workTime = elapsed / 1000;
    builderRoot.position.y = Math.abs(Math.sin(workTime * 34)) * 0.035;
    builderArms[0].rotation.x = Math.sin(workTime * 28) * 0.72;
    builderArms[1].rotation.x = Math.sin(workTime * 28 + Math.PI) * 0.95;

    if (now >= buildUntil) {
      targetMeshes.forEach((mesh) => {
        mesh.scale.y = 1;
        mesh.position.y = mesh.userData.buildRestY;
      });
      buildUntil = 0;
      builderPhase = "walking";
      builderRoot.position.y = 0;
      builderWalkStart.copy(builderRoot.position);
      builderWalkStart.y = 0;
      builderWalkEnd.set(
        camera.position.x - 1.25 * Math.cos(yaw) - 4.5 * Math.sin(yaw),
        0,
        camera.position.z + 1.25 * Math.sin(yaw) - 4.5 * Math.cos(yaw),
      );
      walkStartedAt = now;
      walkDuration = Math.max(850, (builderWalkStart.distanceTo(builderWalkEnd) / builderWalkSpeed) * 1000);
      rangeState.textContent = document.pointerLockElement === canvas ? "AIMING" : "READY";
      impactOutput.textContent = "Target ready";
      statusMessage.textContent = "Target assembled. The worker is walking over.";
    }
    return;
  }

  if (builderPhase === "walking") {
    const elapsed = now - walkStartedAt;
    const progress = THREE.MathUtils.clamp(elapsed / walkDuration, 0, 1);
    builderRoot.position.lerpVectors(builderWalkStart, builderWalkEnd, progress);
    const walkTime = elapsed / 1000;
    builderRoot.position.y += Math.abs(Math.sin(walkTime * 10)) * 0.025;
    builderLegs[0].rotation.x = Math.sin(walkTime * 10) * 0.55;
    builderLegs[1].rotation.x = Math.sin(walkTime * 10 + Math.PI) * 0.55;
    builderArms[0].rotation.x = Math.sin(walkTime * 10 + Math.PI) * 0.2;
    builderArms[1].rotation.x = Math.sin(walkTime * 10) * 0.2;

    if (progress === 1) {
      builderPhase = "thumbs-up";
      thumbsUpStartedAt = now;
      builderRoot.position.copy(builderWalkEnd);
      builderArms.forEach((arm) => arm.rotation.set(0, 0, 0));
      builderArms[1].rotation.z = 2.4;
      builderThumb.rotation.z = Math.PI - builderArms[1].rotation.z;
      builderLegs.forEach((leg) => leg.rotation.set(0, 0, 0));
      builderToolParts.forEach((part) => {
        part.visible = false;
      });
      builderRightGlove.visible = false;
      builderThumb.visible = true;
      statusMessage.textContent = "The worker gives you a thumbs-up.";
    }
    return;
  }

  if (builderPhase === "thumbs-up") {
    builderRoot.position.y = Math.abs(Math.sin((now - thumbsUpStartedAt) / 1000 * 3)) * 0.02;
    if (now - thumbsUpStartedAt >= thumbsUpDuration) {
      builderPhase = "hidden";
      builderRoot.visible = false;
      builderArms[1].rotation.set(0, 0, 0);
      builderRightGlove.visible = true;
      builderThumb.visible = false;
      builderToolParts.forEach((part) => {
        part.visible = true;
      });
    }
  }
}

function updateReadout() {
  const target = targets[targetIndex];
  const device = devices[deviceIndex];
  targetTitle.textContent = target.name;
  targetReadout.textContent = target.name;
  damageOutput.textContent = `${device.damage} GP`;
  energyOutput.textContent = `${device.energy} J fictional energy`;
  ammoOutput.textContent = reloadUntil ? "Reloading..." : `${ammo} / ${device.capacity} rounds`;
  durabilityOutput.textContent = `${durability} GP`;
  shotOutput.textContent = `${shots} ${shots === 1 ? "shot" : "shots"}`;
  const ratio = Math.max(0, Math.min(1, durability / target.durability));
  durabilityMeter.style.width = `${ratio * 100}%`;
  meter.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
  meter.setAttribute("aria-valuetext", `${durability} game points remaining`);
  disabledBanner.hidden = durability > 0;
  disabledBanner.textContent = "TARGET WORN OUT";
  impactOutput.textContent = durability > 0 ? impactOutput.textContent : "Target worn out";
}

function setTarget(index) {
  generation += 1;
  targetIndex = (index + targets.length) % targets.length;
  targetSelect.value = targets[targetIndex].id;
  durability = targets[targetIndex].durability;
  impactOutput.textContent = "Target reset";
  statusMessage.textContent = `${targets[targetIndex].name} selected. Fictional durability restored.`;
  buildTarget();
}

function setDistance() {
  const feet = Number(distanceInput.value);
  const targetZ = camera.position.z - feet / 3.28084;
  targetRoot.position.z = targetZ;
  targetFrame.position.z = targetZ;
  if (buildUntil) builderRoot.position.z = targetZ + 0.7;
  targetRoot.updateMatrixWorld(true);
  const aimPoint = new THREE.Vector3(0, 0, -feet / 3.28084);
  const aimDirection = aimPoint.sub(loadoutRoot.position).normalize();
  loadoutRoot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), aimDirection);
  distanceOutput.textContent = `${feet} ft`;
  distanceInput.setAttribute("aria-valuetext", `${feet} feet`);
}

function setDevice(index) {
  deviceIndex = (index + devices.length) % devices.length;
  deviceSelect.value = devices[deviceIndex].id;
  ammo = devices[deviceIndex].capacity;
  reloadUntil = 0;
  lastShotAt = 0;
  updateReadout();
  buildLoadoutModel();
  statusMessage.textContent = `${devices[deviceIndex].name} selected. Damage is a fictional game value.`;
}

function clearImpacts() {
  for (const impact of targetRoot.children.filter((child) => child.userData.isImpact)) {
    targetRoot.remove(impact);
    impact.geometry.dispose();
    impact.material.map?.dispose();
    impact.material.dispose();
  }
  for (const mesh of targetMeshes) {
    const { width, height, depth } = mesh.userData.targetSize;
    mesh.userData.damageHoles = [];
    mesh.geometry.dispose();
    mesh.geometry = new THREE.BoxGeometry(width, height, depth);
  }
}

function resetTarget() {
  generation += 1;
  durability = targets[targetIndex].durability;
  targetRoot.visible = true;
  clearImpacts();
  impactOutput.textContent = "Target reset";
  updateReadout();
  startConstruction();
}

function addTargetHole(hit, explosive) {
  const mesh = hit.object;
  const { width, height, depth } = mesh.userData.targetSize;
  const maxRadius = Math.min(width, height) * 0.4;
  const impactRadius = Math.min(maxRadius, explosive ? 0.17 : 0.12);
  const localHit = mesh.worldToLocal(hit.point.clone());
  const holes = mesh.userData.damageHoles;
  let hole = holes.find((existing) => Math.hypot(existing.x - localHit.x, existing.y - localHit.y) < existing.radius + impactRadius);

  if (hole) {
    hole.radius = Math.min(maxRadius, hole.radius + impactRadius * 0.38);
    for (let index = holes.length - 1; index >= 0; index -= 1) {
      const other = holes[index];
      if (other === hole) continue;
      const distance = Math.hypot(other.x - hole.x, other.y - hole.y);
      if (distance < other.radius + hole.radius) {
        hole.radius = Math.min(maxRadius, Math.max(hole.radius, distance + other.radius));
        holes.splice(index, 1);
      }
    }
  } else {
    hole = { x: localHit.x, y: localHit.y, radius: impactRadius };
    holes.push(hole);
  }
  hole.x = THREE.MathUtils.clamp(hole.x, -width / 2 + hole.radius, width / 2 - hole.radius);
  hole.y = THREE.MathUtils.clamp(hole.y, -height / 2 + hole.radius, height / 2 - hole.radius);

  const outline = new THREE.Shape();
  outline.moveTo(-width / 2, -height / 2);
  outline.lineTo(width / 2, -height / 2);
  outline.lineTo(width / 2, height / 2);
  outline.lineTo(-width / 2, height / 2);
  outline.closePath();

  for (const opening of holes) {
    const path = new THREE.Path();
    const segments = 16;
    for (let index = 0; index < segments; index += 1) {
      const angle = -(index / segments) * Math.PI * 2;
      const roughness = 0.84 + ((index * 7) % 5) * 0.045;
      const x = opening.x + Math.cos(angle) * opening.radius * roughness;
      const y = opening.y + Math.sin(angle) * opening.radius * roughness;
      if (index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    path.closePath();
    outline.holes.push(path);
  }

  const geometry = new THREE.ExtrudeGeometry(outline, { depth, bevelEnabled: false, curveSegments: 12 });
  geometry.translate(0, 0, -depth / 2);
  mesh.geometry.dispose();
  mesh.geometry = geometry;
  return hole.radius;
}

function addImpactMark(hit, holeRadius) {
  const target = targets[targetIndex];
  const wood = ["plywood", "two-by-four", "two-by-six"].includes(target.id);
  const surface = document.createElement("canvas");
  surface.width = 256;
  surface.height = 256;
  const context = surface.getContext("2d");
  const metal = target.id === "steel";
  const shardColors = wood
    ? ["#d9ad75", "#ae7544", "#75502f", "#e7c894"]
    : target.id === "brick"
      ? ["#6e382e", "#c1775a", "#875042", "#d19a76"]
      : target.id === "concrete"
      ? ["#686e6c", "#b6b7ad", "#888983", "#d3d0c4"]
      : ["#aebabc", "#dce1dc", "#68767a", "#f0d48b"];
  const edgeColor = wood ? "#754b2d" : target.id === "brick" ? "#744438" : target.id === "concrete" ? "#747671" : "#b7c1c1";
  context.fillStyle = edgeColor;
  context.beginPath();
  for (let index = 0; index < 24; index += 1) {
    const angle = (index / 24) * Math.PI * 2;
    const radius = 72 + Math.sin(index * 2.7) * 5;
    const x = 128 + Math.cos(angle) * radius;
    const y = 128 + Math.sin(angle) * radius;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fill();
  context.globalCompositeOperation = "destination-out";
  context.beginPath();
  context.arc(128, 128, 53, 0, Math.PI * 2);
  context.fill();
  context.globalCompositeOperation = "source-over";

  const innerRadius = 53;
  const fragments = wood ? 20 : metal ? 18 : 15;
  for (let index = 0; index < fragments; index += 1) {
    const angle = (index / fragments) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
    const outerRadius = innerRadius + 12 + Math.random() * 25;
    context.fillStyle = shardColors[index % shardColors.length];
    context.beginPath();
    context.moveTo(128 + Math.cos(angle - 0.08) * innerRadius, 128 + Math.sin(angle - 0.08) * innerRadius);
    context.lineTo(128 + Math.cos(angle) * outerRadius, 128 + Math.sin(angle) * outerRadius);
    context.lineTo(128 + Math.cos(angle + 0.08) * innerRadius, 128 + Math.sin(angle + 0.08) * innerRadius);
    context.closePath();
    context.fill();

    if (!wood && !metal && index % 3 === 0) {
      context.strokeStyle = shardColors[(index + 1) % shardColors.length];
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(128 + Math.cos(angle) * (outerRadius - 2), 128 + Math.sin(angle) * (outerRadius - 2));
      context.lineTo(128 + Math.cos(angle + 0.11) * (outerRadius + 15), 128 + Math.sin(angle + 0.11) * (outerRadius + 15));
      context.stroke();
    }

    if (wood) {
      const length = 32 + Math.random() * 48;
      context.strokeStyle = shardColors[index % shardColors.length];
      context.lineWidth = 1 + Math.random() * 2;
      context.beginPath();
      context.moveTo(128 + Math.cos(angle) * (outerRadius - 2), 128 + Math.sin(angle) * (outerRadius - 2));
      context.lineTo(128 + Math.cos(angle) * (outerRadius + length), 128 + Math.sin(angle) * (outerRadius + length));
      context.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  const size = holeRadius * 5.8;
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, transparent: true, depthWrite: false }),
  );
  targetRoot.updateMatrixWorld(true);
  mark.position.copy(targetRoot.worldToLocal(hit.point.clone()));
  const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  normal.transformDirection(targetRoot.matrixWorld.clone().invert());
  mark.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
  const markCount = targetRoot.children.filter((child) => child.userData.isImpact).length;
  mark.position.addScaledVector(normal, 0.006 + markCount * 0.001);
  mark.userData.isImpact = true;
  targetRoot.add(mark);
}

function spawnEffects(point, materialId, explosive) {
  const wood = ["plywood", "two-by-four", "two-by-six"].includes(materialId);
  const colors = explosive
    ? [0xffa43b, 0xffd06a]
    : materialId === "steel"
      ? [0xffe07a, 0xfff0b0, 0x9caeb2]
      : wood
        ? [0xc28b52, 0xe2ba78, 0x80552f]
        : materialId === "brick"
          ? [0xa85a43, 0x75463b, 0xd18a65]
          : [0xaaa49a, 0xd1cfc3, 0x737976];
  const count = explosive ? 18 : wood ? 12 : materialId === "steel" ? 14 : 11;
  for (let i = 0; i < count; i += 1) {
    const size = materialId === "steel" ? 0.045 : 0.06;
    const geometry = wood
      ? new THREE.BoxGeometry(size * (2 + Math.random() * 2), size * 0.22, size * 0.5)
      : materialId === "brick"
        ? new THREE.DodecahedronGeometry(size * 1.2, 0)
        : materialId === "concrete"
          ? new THREE.IcosahedronGeometry(size * 1.2, 0)
          : new THREE.BoxGeometry(size, size * 0.2, size * 0.35);
    const color = colors[i % colors.length];
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true }));
    mesh.position.copy(point);
    scene.add(mesh);
    effects.push({
      mesh,
      velocity: new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 3, Math.random() * 3),
      age: 0,
      life: explosive ? 1.4 : 0.7,
    });
  }
  if (explosive) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffa02e, transparent: true, opacity: 0.6 }));
    mesh.position.copy(point);
    scene.add(mesh);
    effects.push({ mesh, velocity: new THREE.Vector3(), age: 0, life: 0.4, blast: true });
  }
}

function reload() {
  if (reloadUntil || ammo === devices[deviceIndex].capacity) return;
  reloadStartedAt = performance.now();
  reloadUntil = reloadStartedAt + devices[deviceIndex].reload;
  statusMessage.textContent = "Reloading...";
  updateReadout();
}

function createProjectile(device) {
  const projectile = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({
    color: device.id === "rocket" ? 0x58625c : device.id === "grenade" ? 0x586047 : 0xb39259,
    roughness: 0.52,
    metalness: 0.42,
  });
  const detail = new THREE.MeshStandardMaterial({ color: 0x343b3c, roughness: 0.65, metalness: 0.25 });
  const addPart = (geometry, material, position, rotation = [0, 0, 0]) => {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(...position);
    part.rotation.set(...rotation);
    projectile.add(part);
  };
  if (device.id === "rocket") {
    addPart(new THREE.CylinderGeometry(0.11, 0.11, 0.44, 12), body, [0, 0, 0], [Math.PI / 2, 0, 0]);
    addPart(new THREE.ConeGeometry(0.11, 0.21, 12), detail, [0, 0, -0.325], [-Math.PI / 2, 0, 0]);
    addPart(new THREE.CylinderGeometry(0.12, 0.12, 0.045, 12), detail, [0, 0, 0.2], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i += 1) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.15), detail);
      fin.position.set(Math.cos(i * Math.PI / 2) * 0.13, Math.sin(i * Math.PI / 2) * 0.13, 0.14);
      fin.rotation.z = i * Math.PI / 2;
      projectile.add(fin);
    }
  } else if (device.id === "grenade") {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), body);
    shell.scale.z = 1.45;
    projectile.add(shell);
    addPart(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12), detail, [0, 0, 0.13], [Math.PI / 2, 0, 0]);
    addPart(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 12), detail, [0, 0, -0.16], [Math.PI / 2, 0, 0]);
  } else {
    addPart(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 10), body, [0, 0, 0], [Math.PI / 2, 0, 0]);
    addPart(new THREE.ConeGeometry(0.04, 0.09, 10), detail, [0, 0, -0.125], [-Math.PI / 2, 0, 0]);
  }
  return projectile;
}

function fire() {
  const now = performance.now();
  const device = devices[deviceIndex];
  if (buildUntil) {
    statusMessage.textContent = "The worker is finishing the target. Fire in a moment.";
    return;
  }
  if (reloadUntil || now - lastShotAt < device.interval) return;
  if (ammo === 0) {
    statusMessage.textContent = "Empty. Press R or select Reload.";
    return;
  }
  lastShotAt = now;
  ammo -= 1;
  shots += 1;
  recoilPitch = Math.min(recoilPitch + 0.045, 0.15);

  camera.updateMatrixWorld();
  const origin = camera.getWorldPosition(new THREE.Vector3());
  const direction = camera.getWorldDirection(new THREE.Vector3());
  const mesh = createProjectile(device);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), direction);
  const position = origin.clone().addScaledVector(direction, 0.7);
  const muzzle = loadoutRoot.localToWorld(new THREE.Vector3(0, device.id === "rocket" ? 0.08 : 0.02, device.id === "grenade" ? -1.02 : -1.3));
  const visualOffset = muzzle.sub(position);
  mesh.position.copy(position).add(visualOffset);
  scene.add(mesh);
  projectiles.push({ mesh, position, visualOffset, direction, device, distance: 0, generation });
  impactOutput.textContent = "Projectile in flight";
  statusMessage.textContent = "Projectile in flight.";
  updateReadout();
}

function updateSimulation(delta) {
  if (reloadUntil && performance.now() >= reloadUntil) {
    ammo = devices[deviceIndex].capacity;
    reloadUntil = 0;
    statusMessage.textContent = "Reload complete.";
    updateReadout();
  }
  for (let i = projectiles.length - 1; i >= 0; i -= 1) {
    const projectile = projectiles[i];
    const step = projectile.device.speed * delta;
    raycaster.set(projectile.position, projectile.direction);
    raycaster.far = step;
    const hit = projectile.generation === generation && durability > 0
      ? raycaster.intersectObjects(targetMeshes, false)[0] : null;
    projectile.distance += step;
    if (hit || projectile.distance >= 28) {
      const point = hit ? hit.point : projectile.position.clone().addScaledVector(projectile.direction, step);
      if (projectile.device.explosive || hit) spawnEffects(point, targets[targetIndex].id, projectile.device.explosive);
      if (hit && durability > 0) {
        durability = Math.max(0, durability - projectile.device.damage);
        const holeRadius = addTargetHole(hit, projectile.device.explosive);
        addImpactMark(hit, holeRadius);
        impactOutput.textContent = durability === 0 ? "Target worn out" : `Hit — ${projectile.device.damage} GP`;
        statusMessage.textContent = durability === 0
          ? "Target worn out with its material damage visible. Reset it or choose another target."
          : `Hit confirmed. ${projectile.device.damage} fictional GP removed.`;
      } else {
        impactOutput.textContent = "Miss";
        statusMessage.textContent = "Miss. Aim at the target and fire again.";
      }
      scene.remove(projectile.mesh);
      const materials = new Set();
      projectile.mesh.traverse((part) => {
        if (part.geometry) part.geometry.dispose();
        if (part.material) materials.add(part.material);
      });
      materials.forEach((material) => material.dispose());
      projectiles.splice(i, 1);
      updateReadout();
    } else {
      projectile.position.addScaledVector(projectile.direction, step);
      projectile.mesh.position.copy(projectile.position).addScaledVector(projectile.visualOffset, Math.max(0, 1 - projectile.distance / 5));
    }
  }
  for (let i = effects.length - 1; i >= 0; i -= 1) {
    const effect = effects[i];
    effect.age += delta;
    effect.mesh.position.addScaledVector(effect.velocity, delta);
    if (effect.debris && effect.mesh.position.y < 0.08) {
      effect.mesh.position.y = 0.08;
      effect.velocity.y = Math.abs(effect.velocity.y) * 0.25;
      effect.velocity.x *= 0.7;
      effect.velocity.z *= 0.7;
    }
    if (effect.spin) {
      effect.mesh.rotation.x += effect.spin.x * delta;
      effect.mesh.rotation.y += effect.spin.y * delta;
      effect.mesh.rotation.z += effect.spin.z * delta;
    }
    if (!effect.blast) effect.velocity.y -= 5 * delta;
    else effect.mesh.scale.setScalar(1 + effect.age * 3);
    effect.mesh.material.opacity = Math.max(0, 1 - effect.age / effect.life);
    if (effect.age >= effect.life) {
      scene.remove(effect.mesh);
      effect.mesh.geometry.dispose();
      effect.mesh.material.dispose();
      effects.splice(i, 1);
    }
  }
}

function resize() {
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(1, bounds.width);
  const height = Math.max(1, bounds.height);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function render(now = performance.now()) {
  const deltaTime = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;
  recoilPitch *= Math.exp(-9 * deltaTime);
  updateMovement(deltaTime);
  camera.rotation.set(pitch + recoilPitch, yaw, 0);
  updateConstruction(now);
  updateSimulation(deltaTime);
  updateReloadAnimation(now);
  renderer.render(scene, camera);
  window.requestAnimationFrame(render);
}

function updateReloadAnimation(now) {
  const progress = reloadUntil
    ? THREE.MathUtils.clamp((now - reloadStartedAt) / devices[deviceIndex].reload, 0, 1)
    : 0;
  const dip = Math.sin(progress * Math.PI) * 0.18;
  loadoutRoot.position.set(
    loadoutRestPosition.x,
    loadoutRestPosition.y - dip,
    loadoutRestPosition.z + dip * 0.4,
  );

  if (!reloadPart || !reloadPartHome) return;
  const ejectProgress = progress < 0.22
    ? progress / 0.22
    : progress < 0.68
      ? 1
      : (1 - progress) / 0.32;
  reloadPart.position.y = reloadPartHome.y - Math.max(0, ejectProgress) * 0.3;
}

function updateMovement(deltaTime) {
  const forward = Number(movementKeys.has("w")) - Number(movementKeys.has("s"));
  const strafe = Number(movementKeys.has("d")) - Number(movementKeys.has("a"));
  const magnitude = Math.hypot(forward, strafe);
  if (magnitude === 0) return;

  const step = (movementSpeed * deltaTime) / magnitude;
  camera.position.x = THREE.MathUtils.clamp(
    camera.position.x + (strafe * Math.cos(yaw) - forward * Math.sin(yaw)) * step,
    -6,
    6,
  );
  camera.position.z = THREE.MathUtils.clamp(
    camera.position.z + (-strafe * Math.sin(yaw) - forward * Math.cos(yaw)) * step,
    -18,
    10,
  );
}

function enterRange() {
  if (document.pointerLockElement === canvas) {
    document.exitPointerLock();
    return;
  }
  if (typeof canvas.requestPointerLock !== "function") {
    statusMessage.textContent = "Mouse capture is unavailable. Drag in the scene to aim, or use Fire and Space.";
    return;
  }
  try {
    const request = canvas.requestPointerLock();
    if (request && typeof request.catch === "function") {
      request.catch(() => {
        statusMessage.textContent = "Mouse capture is unavailable. Drag in the scene to aim, or use Fire and Space.";
      });
    }
  } catch {
    statusMessage.textContent = "Mouse capture is unavailable. Drag in the scene to aim, or use Fire and Space.";
  }
}

createRange();
setDistance();
buildTarget();
buildLoadoutModel();
resize();
render();

window.addEventListener("resize", resize);
targetSelect.addEventListener("change", () => {
  const nextIndex = targets.findIndex((target) => target.id === targetSelect.value);
  setTarget(nextIndex);
});
deviceSelect.addEventListener("change", () => {
  const nextIndex = devices.findIndex((device) => device.id === deviceSelect.value);
  setDevice(nextIndex);
});
distanceInput.addEventListener("input", setDistance);
document.querySelector("#fire-button").addEventListener("click", fire);
document.querySelector("#reload-button").addEventListener("click", reload);
document.querySelector("#reset-button").addEventListener("click", resetTarget);
enterRangeButton.addEventListener("click", enterRange);

canvas.addEventListener("click", () => {
  if (document.pointerLockElement === canvas) {
    fire();
  } else if (!draggedThisPointer) {
    enterRange();
  }
  draggedThisPointer = false;
});

canvas.addEventListener("pointerdown", (event) => {
  if (document.pointerLockElement === canvas || (event.pointerType === "mouse" && event.button !== 0)) return;
  dragPointerId = event.pointerId;
  draggedThisPointer = false;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
  event.preventDefault();
});

canvas.addEventListener("pointermove", (event) => {
  if (document.pointerLockElement === canvas || event.pointerId !== dragPointerId) return;
  const deltaX = event.clientX - lastPointerX;
  const deltaY = event.clientY - lastPointerY;
  if (Math.abs(deltaX) + Math.abs(deltaY) > 3) draggedThisPointer = true;
  applyAim(deltaX, deltaY);
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
});

function releaseDrag(event) {
  if (event.pointerId !== dragPointerId) return;
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  dragPointerId = null;
}

canvas.addEventListener("pointerup", releaseDrag);
canvas.addEventListener("pointercancel", releaseDrag);

document.addEventListener("pointerlockchange", () => {
  const isLocked = document.pointerLockElement === canvas;
  enterRangeButton.textContent = isLocked ? "Release mouse" : "Enter range";
  rangeState.textContent = isLocked ? "AIMING" : "READY";
  statusMessage.textContent = isLocked
    ? "Mouse captured. Move to aim; click or press Space to fire."
    : "Range ready. Select a target and device.";
});

document.addEventListener("pointerlockerror", () => {
  statusMessage.textContent = "Mouse capture is unavailable. Drag in the scene to aim, or use Fire and Space.";
});

function applyAim(deltaX, deltaY) {
  yaw -= deltaX * 0.002;
  pitch = THREE.MathUtils.clamp(pitch - deltaY * 0.002, -0.42, 0.42);
}

document.addEventListener("mousemove", (event) => {
  if (document.pointerLockElement !== canvas) return;
  applyAim(event.movementX, event.movementY);
});

document.addEventListener("keydown", (event) => {
  const focusedTag = document.activeElement?.tagName;
  if (focusedTag === "SELECT" || focusedTag === "INPUT" || focusedTag === "TEXTAREA") return;
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d"].includes(key)) {
    event.preventDefault();
    movementKeys.add(key);
    return;
  }
  if (event.repeat) return;
  if (event.code === "Space") {
    event.preventDefault();
    fire();
  } else if (key === "r") {
    reload();
  } else if (key === "e") {
    resetTarget();
  } else if (key === "t") {
    setTarget(targetIndex + 1);
  } else if (key === "q") {
    setDevice(deviceIndex + 1);
  }
});

document.addEventListener("keyup", (event) => {
  movementKeys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => movementKeys.clear());
