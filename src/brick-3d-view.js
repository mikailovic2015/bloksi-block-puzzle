import * as THREE from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';

const COLORS = [0x2986ff, 0xff685c, 0x24c990, 0xffb52b, 0xa26cff, 0x34c6dc];
const CRYSTALS = [0x53e5ff, 0x6c8cff, 0xc56aff];

function cellMaterials(color, empty = false) {
  const base = new THREE.Color(color);
  const makeFace = shade => new THREE.MeshStandardMaterial({
    color: base.clone().multiplyScalar(shade),
    roughness: empty ? 0.58 : 0.27,
    metalness: empty ? 0.04 : 0.13,
    transparent: false,
    opacity: 1,
    depthWrite: true
  });
  // BoxGeometry order: +X, -X, +Y, -Y, +Z, -Z.
  return empty
    ? [makeFace(0.68), makeFace(0.86), makeFace(1.12), makeFace(0.54), makeFace(0.76), makeFace(0.62)]
    : [makeFace(0.72), makeFace(0.91), makeFace(1.34), makeFace(0.48), makeFace(0.82), makeFace(0.64)];
}

export class Brick3DView {
  constructor(host, { onCell = () => {}, onReset = () => {} } = {}) {
    this.host = host;
    this.onCell = onCell;
    this.onReset = onReset;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xeaf4ff);
    this.scene.fog = new THREE.Fog(0xeaf4ff, 28, 70);
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 220);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'default' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = 'brick3dCanvas';
    this.renderer.domElement.setAttribute('aria-label', '3D обзор игровой доски');
    this.renderer.domElement.style.touchAction = 'none';
    host.append(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x526987, 1.55));
    const key = new THREE.DirectionalLight(0xffffff, 2.7);
    key.position.set(-8, 17, 11);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 90;
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -16;
    key.shadow.bias = -0.00035;
    key.shadow.normalBias = 0.025;
    key.shadow.radius = 5;
    this.scene.add(key);
    this.scene.add(new THREE.AmbientLight(0xc9dcff, 0.32));

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.minPolarAngle = 0.18;
    this.controls.maxPolarAngle = Math.PI - 0.18;
    this.controls.target.set(0, 0, 0);
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.cellMeshes = [];
    this.frame = 0;
    this.snapshot = null;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.renderer.domElement.addEventListener('pointerup', event => this.hitTest(event));
    this.keyHandler = event => {
      if (event.key.toLowerCase() === 'r' && !event.repeat && this.host.isConnected) {
        event.preventDefault();
        this.resetCamera();
      }
    };
    window.addEventListener('keydown', this.keyHandler);
    this.resize();
    this.animate();
  }

  setSnapshot(snapshot) {
    this.snapshot = snapshot;
    for (const object of this.cellMeshes) {
      this.scene.remove(object);
      object.geometry.dispose();
      if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
      else object.material.dispose();
    }
    this.cellMeshes = [];
    const { w, h, board = [] } = snapshot;
    const offsetX = (w - 1) / 2;
    const offsetZ = (h - 1) / 2;
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x213b59, transparent: false, opacity: 1 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w + 7, h + 7), new THREE.ShadowMaterial({ color: 0x172b48, opacity: 0.26 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.53;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.cellMeshes.push(floor);
    for (let index = 0; index < w * h; index++) {
      const x = index % w;
      const z = Math.floor(index / w);
      const cell = board[index];
      const filled = Boolean(cell);
      const blockHeight = cell?.active ? 1.02 : 1.08;
      const cellHeight = filled ? blockHeight : 0.8;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1, cellHeight, 1),
        cellMaterials(filled ? (COLORS[cell.color % COLORS.length] || COLORS[0]) : 0x91aaca, !filled)
      );
      // Every cell shares the same bottom plane and exactly meets its neighbors.
      mesh.position.set(x - offsetX, -0.5 + cellHeight / 2, z - offsetZ);
      mesh.castShadow = Boolean(cell);
      mesh.receiveShadow = true;
      mesh.userData.cell = { x, y: z, index };
      this.scene.add(mesh);
      this.cellMeshes.push(mesh);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry),
        edgeMaterial
      );
      edges.position.copy(mesh.position);
      edges.renderOrder = 2;
      this.scene.add(edges);
      this.cellMeshes.push(edges);
      if (Number.isInteger(cell?.gem)) {
        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 0),
          new THREE.MeshPhysicalMaterial({ color: CRYSTALS[cell.gem % CRYSTALS.length], roughness: 0.12, metalness: 0.18, transmission: 0.25, transparent: true, opacity: 0.94, clearcoat: 1 })
        );
        crystal.position.set(x - offsetX, (cell ? (cell.active ? 0.52 : 0.58) : 0.3) + 0.27, z - offsetZ);
        crystal.userData.cell = { x, y: z, index };
        crystal.castShadow = true;
        this.scene.add(crystal);
        this.cellMeshes.push(crystal);
      }
      if (cell?.ice) {
        const ice = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.02, 0.98), new THREE.MeshPhysicalMaterial({ color: 0xb8f5ff, roughness: 0.14, transmission: 0.45, transparent: true, opacity: 0.2, depthWrite: false }));
        ice.position.set(x - offsetX, 0.02, z - offsetZ);
        ice.userData.cell = { x, y: z, index };
        this.scene.add(ice);
        this.cellMeshes.push(ice);
      }
    }
    // A single outline marks the full outside perimeter of the connected grid.
    const perimeter = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 1.08, h)),
      edgeMaterial
    );
    perimeter.position.set(0, 0.04, 0);
    perimeter.renderOrder = 3;
    this.scene.add(perimeter);
    this.cellMeshes.push(perimeter);
    this.scene.userData.boardSize = { w, h };
    this.scene.userData.boardCenter = new THREE.Vector3(0, 0, 0);
    this.resize(true);
  }

  resize(reframe = false) {
    if (!this.host.isConnected) return;
    const width = Math.max(1, this.host.clientWidth);
    const height = Math.max(1, this.host.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    if ((reframe || this.snapshot) && this.snapshot) this.frameBoard();
  }

  frameBoard() {
    const { w, h } = this.snapshot;
    const center = this.scene.userData.boardCenter;
    this.controls.target.copy(center);
    const halfWidth = w / 2 + 0.8;
    const halfDepth = h / 2 + 0.8;
    const halfHeight = 1.45;
    const verticalFov = THREE.MathUtils.degToRad(this.camera.fov / 2);
    const horizontalFov = Math.atan(Math.tan(verticalFov) * this.camera.aspect);
    const distance = Math.max(halfDepth / Math.sin(verticalFov), halfWidth / Math.sin(horizontalFov)) + halfHeight;
    // Start at a raised diagonal angle so block tops, tall sides and deep wells are visible.
    const elevation = THREE.MathUtils.degToRad(40);
    const direction = new THREE.Vector3(-Math.cos(elevation) * 0.66, Math.sin(elevation), Math.cos(elevation) * 0.75).normalize();
    this.camera.position.copy(center).addScaledVector(direction, Math.max(distance * 1.08, Math.max(w, h) * 1.65));
    this.camera.near = 0.1;
    this.camera.far = Math.max(160, distance * 5);
    this.camera.updateProjectionMatrix();
    this.controls.update();
  }

  resetCamera() {
    if (this.snapshot) this.frameBoard();
    this.onReset();
  }

  hitTest(event) {
    if (!this.snapshot || event.button > 0) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    this.camera.updateMatrixWorld(true);
    this.scene.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObjects(this.cellMeshes, false).find(item => item.object.userData.cell);
    if (hit) this.onCell(hit.object.userData.cell, this.snapshot);
  }

  animate() {
    this.frame = requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.keyHandler);
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
