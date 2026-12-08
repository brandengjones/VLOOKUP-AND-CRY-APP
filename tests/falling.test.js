import * as THREE from "three";
import { moveSectionInFront, updateFallingSection } from "../src/falling.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function checkFallingSection(height, depth, centerY) {
  const root = new THREE.Group();
  root.position.set(0, 1.65, -9);
  const group = new THREE.Group();
  group.position.y = centerY;
  group.add(new THREE.Mesh(new THREE.BoxGeometry(2, height, depth)));
  root.add(group);
  const section = { mesh: group, velocity: new THREE.Vector3(0, 0, 0.8), settled: false };
  let wallFront = root.position.z + depth / 2 + 0.03;
  const bounds = new THREE.Box3();

  moveSectionInFront(group, wallFront);
  assert(bounds.setFromObject(group).min.z >= wallFront - 1e-6, "section must start in front of wall");
  for (let frame = 0; frame < 600 && !section.settled; frame += 1) {
    if (frame === 10) {
      root.position.z = -18;
      wallFront = root.position.z + depth / 2 + 0.03;
    }
    updateFallingSection(section, 1 / 60, wallFront);
    bounds.setFromObject(group);
    assert(bounds.min.z >= wallFront - 1e-6, "section must not intersect the wall while falling");
    assert(bounds.min.y >= -1e-6, "section must not pass through the floor");
  }
  assert(section.settled, "section must settle");
  assert(Math.abs(bounds.min.y) < 1e-6, "section must rest on the floor");
  assert(group.rotation.x === Math.PI / 2, "section must settle flat");
}

checkFallingSection(1.5, 0.32, 0);
checkFallingSection(0.35, 0.48, -1.35);
