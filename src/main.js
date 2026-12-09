import * as THREE from 'three';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 40, 90);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(15, 30, 10);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 });
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.6));

const colliders = [];
const R = 0.5;

function flat(w, d, color, x, z, y) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

function box(w, h, d, color, x, z, collide = true, y = h / 2) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  if (collide) colliders.push(new THREE.Box3().setFromObject(m));
  return m;
}

function makeLabel(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#111111'; g.font = 'bold 56px sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
  s.scale.set(4, 1, 1);
  scene.add(s);
  return s;
}

flat(120, 120, 0x6aa84f, 0, 0, 0);
flat(8, 60, 0x555555, 0, 0, 0.01);
flat(3, 60, 0xcccccc, -5.5, 0, 0.02);
flat(3, 60, 0xcccccc, 5.5, 0, 0.02);
for (let z = -26; z <= 26; z += 4) flat(0.2, 2, 0xffffff, 0, z, 0.03);

const LEFT = -10, RIGHT = 10;
function shop(side, z, h, color, name) {
  box(6, h, 7, color, side, z);
  const face = side < 0 ? -6.95 : 6.95;
  box(0.1, 2.4, 1.4, 0x3b2f2f, face, z, false);
  if (name) makeLabel(name).position.set(face + (side < 0 ? 0.6 : -0.6), h * 0.6, z);
}
shop(LEFT, 18, 7, 0xd6d3d1); shop(LEFT, 9, 6, 0xe7e5e4); shop(LEFT, -12, 8, 0xd6d3d1);
shop(RIGHT, 20, 6, 0xe7e5e4); shop(RIGHT, 0, 7, 0xd6d3d1); shop(RIGHT, -12, 6, 0xe7e5e4);
shop(LEFT, 0, 7, 0xb91c1c, "Butcher's");
shop(RIGHT, 10, 6, 0x8d6e63, 'Dijo Coffee');
box(24, 12, 8, 0x64748b, 0, -33);
box(2.4, 3, 0.1, 0x0d9488, 0, -28.95, false);
makeLabel('Dias Digital').position.set(0, 9, -28.5);

function tree(x, z) {
  box(0.4, 2, 0.4, 0x8b5a2b, x, z);
  const top = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x2e7d32 }));
  top.position.set(x, 2.8, z);
  top.castShadow = true;
  scene.add(top);
}
[[-6.2, 22], [-6.2, 4.5], [-6.2, -20], [6.2, 15], [6.2, -6], [6.2, -20]].forEach(([x, z]) => tree(x, z));

function car(x, z, color, angle) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), new THREE.MeshStandardMaterial({ color }));
  body.position.y = 0.6;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 2), new THREE.MeshStandardMaterial({ color: 0xdddddd }));
  cabin.position.y = 1.5;
  body.castShadow = cabin.castShadow = true;
  g.add(body, cabin);
  g.position.set(x, 0, z);
  g.rotation.y = angle;
  scene.add(g);
  colliders.push(new THREE.Box3().setFromObject(g));
}
car(-2.2, 12, 0xdc2626, 0.1);
car(2.2, -14, 0x2563eb, -0.08);

const player = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1),
  new THREE.MeshStandardMaterial({ color: 0xff6b35 }));
player.position.set(0, 1, 25);
player.castShadow = true;
scene.add(player);

const help = Object.assign(document.createElement('div'), { id: 'help', textContent: 'WASD / arrows to move · E to interact' });
const prompt = Object.assign(document.createElement('div'), { id: 'prompt', textContent: 'Press E' });
const panel = Object.assign(document.createElement('div'), { id: 'panel' });
panel.innerHTML = '<h2></h2><p></p><small>Press Esc to close</small>';
document.body.append(help, prompt, panel);

const interactables = [
  { pos: new THREE.Vector3(-6.5, 0, 0), title: "Butcher's",
    body: 'Client website I built through Dias Digital. Screenshots and a link to the live site will go here once the client approves.' },
  { pos: new THREE.Vector3(6.5, 0, 10), title: 'Coffee Shop',
    body: 'Client website I built through Dias Digital. Screenshots and a link to the live site will go here once the client approves.' },
  { pos: new THREE.Vector3(0, 0, -28.2), title: 'Dias Digital Office',
    body: 'Coming soon: the lobby and lift to the Dias Digital and University floors.' },
];
let nearby = null;
let panelOpen = false;

function openPanel(item) {
  panel.querySelector('h2').textContent = item.title;
  panel.querySelector('p').textContent = item.body;
  panel.style.display = 'block';
  prompt.style.display = 'none';
  panelOpen = true;
}
function closePanel() { panel.style.display = 'none'; panelOpen = false; }

const keys = {};
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyE' && nearby && !panelOpen) openPanel(nearby);
  if (e.code === 'Escape' && panelOpen) closePanel();
});
addEventListener('keyup', (e) => (keys[e.code] = false));

function blocked(x, z) {
  return colliders.some(b =>
    x > b.min.x - R && x < b.max.x + R && z > b.min.z - R && z < b.max.z + R);
}

const clock = new THREE.Clock();
const speed = 7;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (!panelOpen) {
    const dir = new THREE.Vector3();
    if (keys.KeyW || keys.ArrowUp) dir.z -= 1;
    if (keys.KeyS || keys.ArrowDown) dir.z += 1;
    if (keys.KeyA || keys.ArrowLeft) dir.x -= 1;
    if (keys.KeyD || keys.ArrowRight) dir.x += 1;
    if (dir.lengthSq() > 0) {
      dir.normalize();
      const step = speed * dt;
      const nx = THREE.MathUtils.clamp(player.position.x + dir.x * step, -6.6, 6.6);
      if (!blocked(nx, player.position.z)) player.position.x = nx;
      const nz = THREE.MathUtils.clamp(player.position.z + dir.z * step, -28.4, 28);
      if (!blocked(player.position.x, nz)) player.position.z = nz;
      player.rotation.y = Math.atan2(dir.x, dir.z);
    }

    nearby = interactables.find(i =>
      Math.hypot(i.pos.x - player.position.x, i.pos.z - player.position.z) < 2.5) || null;
    prompt.style.display = nearby ? 'block' : 'none';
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