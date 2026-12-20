import * as THREE from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';

const COLORS = [0x2986ff, 0xff685c, 0x24c990, 0xffb52b, 0xa26cff, 0x34c6dc];
const CRYSTALS = [0x53e5ff, 0x6c8cff, 0xc56aff];

function bevelledCell(height) {
  const half = 0.405;
  const corner = 0.055;
  const shape = new THREE.Shape();
  shape.moveTo(-half + corner, -half);
  shape.lineTo(half - corner, -half);
  shape.quadraticCurveTo(half, -half, half, -half + corner);
  shape.lineTo(half, half - corner);
  shape.quadraticCurveTo(half, half, half - corner, half);
  shape.lineTo(-half + corner, half);
  shape.quadraticCurveTo(-half, half, -half, half - corner);
  shape.lineTo(-half, -half + corner);
  shape.quadraticCurveTo(-half, -half, -half + corner, -half);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.045, bevelThickness: 0.045, curveSegments: 3 });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

export class Brick3DView {
  constructor(host, { onCell = () => {}, onReset = () => {} } = {}) {
    this.host = host;
    this.onCell = onCell;
    this.onReset = onReset;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xeaf4ff);
    this.scene.fog = new THREE.Fog(0xeaf4ff, 28, 70);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 160);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'default' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = 'brick3dCanvas';
    this.renderer.domElement.setAttribute('aria-label', '3D обзор игровой доски');
    this.renderer.domElement.style.touchAction = 'none';
    host.append(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x7188ad, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.7);
    key.position.set(-7, 14, 9);
    key.castShadow = true;
    this.scene.add(key);
    this.scene.add(new THREE.AmbientLight(0xc9dcff, 0.45));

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
    const maxSide = Math.max(w, h);
    const offsetX = (w - 1) / 2;
    const offsetZ = (h - 1) / 2;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.22, h + 0.3), new THREE.MeshStandardMaterial({ color: 0x233d63, roughness: 0.48, metalness: 0.1 }));
    base.position.set(0, -0.19, 0);
    base.receiveShadow = true;
    this.scene.add(base);
    this.cellMeshes.push(base);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w + 7, h + 7), new THREE.ShadowMaterial({ color: 0x244367, opacity: 0.19 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.31;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.cellMeshes.push(floor);
    for (let index = 0; index < w * h; index++) {
      const x = index % w;
      const z = Math.floor(index / w);
      const cell = board[index];
      const mesh = new THREE.Mesh(
        bevelledCell(cell ? (cell.active ? 0.42 : 0.5) : 0.11),
        new THREE.MeshStandardMaterial({ color: cell ? (COLORS[cell.color % COLORS.length] || COLORS[0]) : 0x6682a8, roughness: cell ? 0.29 : 0.72, metalness: cell ? 0.14 : 0.05 })
      );
      mesh.position.set(x - offsetX, -0.08, z - offsetZ);
      mesh.castShadow = Boolean(cell);
      mesh.receiveShadow = true;
      mesh.userData.cell = { x, y: z, index };
      this.scene.add(mesh);
      this.cellMeshes.push(mesh);
      if (Number.isInteger(cell?.gem)) {
        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 0),
          new THREE.MeshPhysicalMaterial({ color: CRYSTALS[cell.gem % CRYSTALS.length], roughness: 0.12, metalness: 0.18, transmission: 0.25, transparent: true, opacity: 0.94, clearcoat: 1 })
        );
        crystal.position.set(x - offsetX, 0.61, z - offsetZ);
        crystal.userData.cell = { x, y: z, index };
        crystal.castShadow = true;
        this.scene.add(crystal);
        this.cellMeshes.push(crystal);
      }
      if (cell?.ice) {
        const ice = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.78, 0.96), new THREE.MeshPhysicalMaterial({ color: 0xb8f5ff, roughness: 0.14, transmission: 0.45, transparent: true, opacity: 0.24 }));
        ice.position.set(x - offsetX, 0.3, z - offsetZ);
        ice.userData.cell = { x, y: z, index };
        this.scene.add(ice);
        this.cellMeshes.push(ice);
      }
    }
    const grid = new THREE.GridHelper(maxSide + 0.3, maxSide + 1, 0x6e8db9, 0x54739f);
    grid.position.y = -0.075;
    if (w !== h) grid.scale.set(w / maxSide, 1, h / maxSide);
    this.scene.add(grid);
    this.cellMeshes.push(grid);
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
    const vertical = Math.max(halfDepth / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)), halfWidth / (Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect));
    const distance = vertical * 1.32;
    // Keep an isometric starting angle so the cell extrusion and board layers are visible immediately.
    const direction = new THREE.Vector3(-0.72, 0.9, 0.82).normalize();
    this.camera.position.copy(center).addScaledVector(direction, Math.max(distance, Math.max(w, h) * 1.5));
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
