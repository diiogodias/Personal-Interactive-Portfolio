import * as THREE from 'three';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(10, 20, 10);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.6));

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({ color: 0x6aa84f })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

const player = new THREE.Mesh(
  new THREE.BoxGeometry(1, 2, 1),
  new THREE.MeshStandardMaterial({ color: 0xff6b35 })
);
player.position.y = 1;
scene.add(player);

const keys = {};
addEventListener('keydown', (e) => (keys[e.code] = true));
addEventListener('keyup', (e) => (keys[e.code] = false));

const clock = new THREE.Clock();
const speed = 6; // units per second

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta(); // time since last frame, so speed is the same on any computer


  const dir = new THREE.Vector3();
  if (keys.KeyW || keys.ArrowUp) dir.z -= 1;
  if (keys.KeyS || keys.ArrowDown) dir.z += 1;
  if (keys.KeyA || keys.ArrowLeft) dir.x -= 1;
  if (keys.KeyD || keys.ArrowRight) dir.x += 1;
  if (dir.lengthSq() > 0) {
    dir.normalize(); // stops diagonal movement being faster
    player.position.addScaledVector(dir, speed * dt);
    player.rotation.y = Math.atan2(dir.x, dir.z); // face the way you walk
  }

  const target = player.position.clone().add(new THREE.Vector3(0, 6, 10));
  camera.position.lerp(target, 0.08);
  camera.lookAt(player.position);

  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});