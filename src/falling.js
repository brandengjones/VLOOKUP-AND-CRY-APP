import * as THREE from "three";

const bounds = new THREE.Box3();
const flatAngle = Math.PI / 2;

export function moveSectionInFront(group, wallFront) {
  bounds.setFromObject(group);
  group.position.z += Math.max(0, wallFront - bounds.min.z);
}

export function updateFallingSection(section, delta, wallFront) {
  section.velocity.y -= 5 * delta;
  section.mesh.position.addScaledVector(section.velocity, delta);
  section.mesh.rotation.x = Math.min(flatAngle, section.mesh.rotation.x + 2.8 * delta);
  bounds.setFromObject(section.mesh);

  section.mesh.position.z += Math.max(0, wallFront - bounds.min.z);
  if (bounds.min.y <= 0) {
    section.mesh.position.y -= bounds.min.y;
    section.velocity.y = 0;
    section.settled = section.mesh.rotation.x === flatAngle;
  }
}
