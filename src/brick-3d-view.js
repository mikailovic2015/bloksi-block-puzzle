import * as THREE from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';

const COLORS = [0x2986ff, 0xff685c, 0x24c990, 0xffb52b, 0xa26cff, 0x34c6dc];
const CRYSTALS = [0x53e5ff, 0x6c8cff, 0xc56aff];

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
    this.controls.minPolarAngle = 0.12;
    this.controls.maxPolarAngle = Math.PI * 0.48;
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
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.28, 0.42, h + 0.28),
      new THREE.MeshStandardMaterial({ color: 0x27446f, roughness: 0.48, metalness: 0.08 })
    );
    base.position.set(0, -0.26, 0);
    base.receiveShadow = true;
    this.scene.add(base);
    this.cellMeshes.push(base);
    for (let index = 0; index < w * h; index++) {
      const x = index % w;
      const z = Math.floor(index / w);
      const cell = board[index];
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.91, cell ? 0.58 : 0.07, 0.91),
        new THREE.MeshStandardMaterial({ color: cell ? (COLORS[cell.color % COLORS.length] || COLORS[0]) : 0x8298b9, roughness: cell ? 0.31 : 0.74, metalness: cell ? 0.12 : 0.02 })
      );
      mesh.position.set(x - offsetX, cell ? 0.08 : -0.015, z - offsetZ);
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
        crystal.position.set(x - offsetX, 0.58, z - offsetZ);
        crystal.castShadow = true;
        this.scene.add(crystal);
        this.cellMeshes.push(crystal);
      }
      if (cell?.ice) {
        const ice = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.65, 0.96), new THREE.MeshPhysicalMaterial({ color: 0xb8f5ff, roughness: 0.14, transmission: 0.45, transparent: true, opacity: 0.24 }));
        ice.position.set(x - offsetX, 0.14, z - offsetZ);
        this.scene.add(ice);
        this.cellMeshes.push(ice);
      }
    }
    const grid = new THREE.GridHelper(maxSide + 0.3, maxSide + 1, 0x6e8db9, 0x54739f);
    grid.position.y = 0.02;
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
    const direction = new THREE.Vector3(-0.62, 0.82, 0.76).normalize();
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
