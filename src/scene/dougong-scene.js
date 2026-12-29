/**
 * GuanGou (观构) 3D Stage Engine (`mountDougongAtlas`)
 * Powers both the standalone Song-Lacquer Museum Web App and the `<dougong-3d-atlas>` Web Component.
 */
import * as T from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import {
  buildDougongAssembly,
  buildRoofAssembly,
  buildJointAssembly,
  ROOF_VARIANTS,
  JOINT_VARIANTS,
} from './timber-assemblies.js';
import { itemsById, getComponent, UI_STRINGS, localizeItem } from '../data/index.js';
import { createTimberAudio } from './timber-audio.js';

export const MATERIAL_MODES = ['timber', 'palace', 'ink-line', 'load-xray'];
export const ASSEMBLY_MODES = ['dougong', 'roof', 'joint'];
export const CAMERA_VIEWS = ['iso', 'worm', 'front', 'side', 'top'];
export { ROOF_VARIANTS, JOINT_VARIANTS };

function createProceduralWoodTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#b98852';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 1) {
    const wave = Math.sin(y * 0.16) * 10 + Math.cos(y * 0.05) * 6;
    const shade = Math.floor(155 + wave + ((y * 17) % 13));
    ctx.fillStyle = `rgba(${shade}, ${Math.floor(shade * 0.69)}, ${Math.floor(shade * 0.41)}, 0.34)`;
    ctx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 42; i += 1) {
    const y = (i * 29) % 256;
    ctx.strokeStyle = 'rgba(72, 42, 18, 0.18)';
    ctx.lineWidth = 1 + (i % 2);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + 4, 170, y - 4, 256, y + 1);
    ctx.stroke();
  }

  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function createSnowflakeTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(232, 244, 255, 0.72)');
  grad.addColorStop(1, 'rgba(232, 244, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new T.CanvasTexture(canvas);
  return tex;
}

const CAMERA_PRESET_VECTORS = {
  dougong: {
    iso: { pos: [5.55, 2.75, 6.05], target: [0, 0.36, 0.42] },
    worm: { pos: [2.65, -1.35, 4.15], target: [0, 0.58, 0.65] },
    front: { pos: [0.0, 0.42, 6.65], target: [0, 0.32, 0.35] },
    side: { pos: [6.45, 0.45, 0.42], target: [0, 0.32, 0.42] },
    top: { pos: [0.0, 6.85, 1.45], target: [0, 0.25, 0.35] },
  },
  roof: {
    iso: { pos: [5.35, 3.15, 4.95], target: [0, 0.55, 0] },
    worm: { pos: [3.45, -0.35, 3.35], target: [0.85, 0.95, 0.45] },
    front: { pos: [0.0, 1.15, 6.45], target: [0, 0.55, 0] },
    side: { pos: [6.35, 1.25, 0.0], target: [0, 0.62, 0] },
    top: { pos: [0.0, 7.35, 0.85], target: [0, 0.55, 0] },
  },
  joint: {
    iso: { pos: [3.45, 2.25, 3.65], target: [0, 0.15, 0] },
    worm: { pos: [2.45, -0.95, 2.95], target: [0, 0.18, 0] },
    front: { pos: [0.0, 0.45, 4.65], target: [0, 0.15, 0] },
    side: { pos: [4.65, 0.45, 0.0], target: [0, 0.15, 0] },
    top: { pos: [0.0, 4.95, 0.65], target: [0, 0.15, 0] },
  },
};

const ROLE_PALETTES = {
  timber: {
    'timber-warm': { color: 0xb9854c, roughness: 0.62, metalness: 0.06, useWoodMap: true },
    'timber-dark': { color: 0x8d5f34, roughness: 0.68, metalness: 0.06, useWoodMap: true },
    'timber-light': { color: 0xd3a56c, roughness: 0.58, metalness: 0.05, useWoodMap: true },
    cinnabar: { color: 0xb53727, roughness: 0.46, metalness: 0.08, useWoodMap: false },
    stone: { color: 0x7b756d, roughness: 0.84, metalness: 0.04, useWoodMap: false },
    'tile-roof': { color: 0x3b464b, roughness: 0.52, metalness: 0.16, useWoodMap: false },
    'ridge-glaze': { color: 0x5c9689, roughness: 0.34, metalness: 0.20, useWoodMap: false },
    'gold-accent': { color: 0xdfb160, roughness: 0.36, metalness: 0.42, useWoodMap: false },
  },
  palace: {
    'timber-warm': { color: 0xa62c1e, roughness: 0.38, metalness: 0.12, useWoodMap: false },
    'timber-dark': { color: 0x26655a, roughness: 0.42, metalness: 0.14, useWoodMap: false },
    'timber-light': { color: 0xd99f43, roughness: 0.35, metalness: 0.25, useWoodMap: false },
    cinnabar: { color: 0xc83223, roughness: 0.32, metalness: 0.12, useWoodMap: false },
    stone: { color: 0xdcd4c6, roughness: 0.68, metalness: 0.05, useWoodMap: false },
    'tile-roof': { color: 0xdca024, roughness: 0.22, metalness: 0.32, useWoodMap: false },
    'ridge-glaze': { color: 0xf0b938, roughness: 0.20, metalness: 0.38, useWoodMap: false },
    'gold-accent': { color: 0xf7ce68, roughness: 0.24, metalness: 0.56, useWoodMap: false },
  },
  'ink-line': {
    'timber-warm': { color: 0xe6d7bc, roughness: 0.92, metalness: 0.0, useWoodMap: false },
    'timber-dark': { color: 0xd8c6a6, roughness: 0.92, metalness: 0.0, useWoodMap: false },
    'timber-light': { color: 0xf0e4cd, roughness: 0.92, metalness: 0.0, useWoodMap: false },
    cinnabar: { color: 0xdfc8b4, roughness: 0.90, metalness: 0.0, useWoodMap: false },
    stone: { color: 0xcfc2ab, roughness: 0.94, metalness: 0.0, useWoodMap: false },
    'tile-roof': { color: 0xd2c3a8, roughness: 0.92, metalness: 0.0, useWoodMap: false },
    'ridge-glaze': { color: 0xc8bca2, roughness: 0.90, metalness: 0.0, useWoodMap: false },
    'gold-accent': { color: 0xe2be96, roughness: 0.88, metalness: 0.0, useWoodMap: false },
  },
  'load-xray': {
    'timber-warm': { color: 0x568980, roughness: 0.28, metalness: 0.1, transparent: true, opacity: 0.28 },
    'timber-dark': { color: 0x3f6f68, roughness: 0.28, metalness: 0.1, transparent: true, opacity: 0.26 },
    'timber-light': { color: 0x74aba0, roughness: 0.28, metalness: 0.1, transparent: true, opacity: 0.30 },
    cinnabar: { color: 0x9c4838, roughness: 0.32, metalness: 0.1, transparent: true, opacity: 0.32 },
    stone: { color: 0x505a5c, roughness: 0.50, metalness: 0.08, transparent: true, opacity: 0.34 },
    'tile-roof': { color: 0x466b68, roughness: 0.30, metalness: 0.12, transparent: true, opacity: 0.22 },
    'ridge-glaze': { color: 0x7ab8a8, roughness: 0.25, metalness: 0.2, transparent: true, opacity: 0.36 },
    'gold-accent': { color: 0xffca63, roughness: 0.22, metalness: 0.45, transparent: true, opacity: 0.68 },
  },
};

export function mountDougongAtlas(container, options = {}) {
  if (!container) {
    throw new Error('mountDougongAtlas requires a valid container HTMLElement.');
  }

  let destroyed = false;
  let rafId = 0;

  // State
  let assemblyMode = ASSEMBLY_MODES.includes(options.assembly) ? options.assembly : 'dougong';
  let roofVariant = options.roofVariant || 'wudian';
  let jointVariant = options.jointVariant || 'yanwei';
  let materialMode = MATERIAL_MODES.includes(options.material) ? options.material : 'timber';
  let currentView = CAMERA_VIEWS.includes(options.view) ? options.view : 'iso';
  let targetExplode = T.MathUtils.clamp(Number(options.explode) || 0, 0, 1);
  let currentExplode = targetExplode;
  let lastGuideExplode = -1;
  let showLabels = options.showLabels !== false;
  let showLines = options.showLines !== false;
  let showLoadFlow = Boolean(options.showLoadFlow || materialMode === 'load-xray');
  let snowEnabled = Boolean(options.snow);
  let autoRotate = Boolean(options.autoRotate);
  let lang = options.lang === 'en' ? 'en' : 'zh';
  let seismicMagnitude = T.MathUtils.clamp(Number(options.seismic) || 0, 0, 8.5);
  let roofLoad = T.MathUtils.clamp(Number(options.roofLoad) || 1, 1, 3);

  const audio = createTimberAudio();
  if (options.muted) audio.setMuted(true);

  let selectedId = options.componentId || 'DG-XIAANG-1';
  let hoveredId = null;

  // Assembly step-by-step build player state
  let buildPlayActive = false;
  let buildStepOrder = 999;
  let buildStepProgress = 1;
  let buildTimer = 0;

  // Hands-on Snap-Build Joinery Game state
  let snapBuildActive = false;
  let snapStages = [];
  let snapCurrentIdx = 0;
  let snapAnimatingIdx = -1;
  let snapAnimProgress = 1;
  let snapShakePartId = null;
  let snapShakeTimer = 0;

  // Quiz state
  let quizActive = false;
  let quizTargetId = null;

  const overlays = options.overlays || {};

  // Scene, Camera, Renderer
  const scene = new T.Scene();
  const woodTex = createProceduralWoodTexture();
  const snowTex = createSnowflakeTexture();

  const width = Math.max(container.clientWidth || 800, 280);
  const height = Math.max(container.clientHeight || 600, 260);

  const camera = new T.PerspectiveCamera(39, width / height, 0.1, 120);
  const presetInit = CAMERA_PRESET_VECTORS[assemblyMode][currentView] || CAMERA_PRESET_VECTORS.dougong.iso;
  camera.position.set(...presetInit.pos);

  let renderer = null;
  try {
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
  } catch (err) {
    options.onError?.(err);
  }

  const controls = renderer ? new OrbitControls(camera, renderer.domElement) : null;
  if (controls) {
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.minDistance = 1.8;
    controls.maxDistance = 16.5;
    controls.maxPolarAngle = Math.PI * 0.84;
    controls.target.set(...presetInit.target);
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.85;
  }

  let cameraLerpActive = false;
  const desiredCamPos = new T.Vector3(...presetInit.pos);
  const desiredTarget = new T.Vector3(...presetInit.target);

  if (controls) {
    controls.addEventListener('start', () => {
      cameraLerpActive = false;
    });
  }

  // Museum Stage Lighting (Warm Palace Lantern Key + Celadon Fill + Rim Light)
  const ambientLight = new T.HemisphereLight(0xf6e6cc, 0x241811, 0.92);
  scene.add(ambientLight);

  const keyLight = new T.DirectionalLight(0xffe6bf, 1.75);
  keyLight.position.set(5.5, 8.2, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 25;
  const d = 5.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  scene.add(keyLight);

  const rimLight = new T.DirectionalLight(0x7fc4b8, 0.78);
  rimLight.position.set(-5.2, 3.6, -4.8);
  scene.add(rimLight);

  const underLanternLight = new T.PointLight(0xe57c44, 0.65, 12);
  underLanternLight.position.set(0, -1.6, 2.8);
  scene.add(underLanternLight);

  // Subtle Song Architectural Compass Floor Grid
  const stageFloorGroup = new T.Group();
  const ring1 = new T.Mesh(
    new T.RingGeometry(2.55, 2.58, 64),
    new T.MeshBasicMaterial({ color: 0xdfb160, transparent: true, opacity: 0.22, side: T.DoubleSide })
  );
  ring1.rotation.x = -Math.PI / 2;
  const ring2 = new T.Mesh(
    new T.RingGeometry(3.65, 3.67, 64),
    new T.MeshBasicMaterial({ color: 0xc83e2b, transparent: true, opacity: 0.16, side: T.DoubleSide })
  );
  ring2.rotation.x = -Math.PI / 2;
  const gridHelper = new T.GridHelper(7.2, 18, 0x6b4f35, 0x35261c);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.26;
  stageFloorGroup.add(ring1, ring2, gridHelper);
  stageFloorGroup.position.y = -3.72;
  scene.add(stageFloorGroup);

  // Falling Snow Particle System (`❄️ 瑞雪落檐`)
  const SNOW_COUNT = 720;
  const snowPositions = new Float32Array(SNOW_COUNT * 3);
  const snowSpeeds = new Float32Array(SNOW_COUNT);
  for (let i = 0; i < SNOW_COUNT; i += 1) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 11;
    snowPositions[i * 3 + 1] = Math.random() * 8 - 3;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 11;
    snowSpeeds[i] = 0.45 + Math.random() * 0.75;
  }
  const snowGeo = new T.BufferGeometry();
  snowGeo.setAttribute('position', new T.BufferAttribute(snowPositions, 3));
  const snowMat = new T.PointsMaterial({
    color: 0xf4f9ff,
    size: 0.11,
    map: snowTex || null,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const snowPoints = new T.Points(snowGeo, snowMat);
  snowPoints.visible = snowEnabled;
  scene.add(snowPoints);

  // Active Assembly Holders
  let activeBundle = null;
  const guideLinesGroup = new T.Group();
  const loadFlowGroup = new T.Group();
  let loadPulses = [];
  scene.add(guideLinesGroup, loadFlowGroup);

  // Overlay Label Pool
  const labelElsByPartKey = new Map();

  function clearGroup(grp) {
    while (grp.children.length > 0) {
      const child = grp.children[0];
      grp.remove(child);
      child.traverse?.((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material) {
          if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
          else node.material.dispose();
        }
      });
    }
  }

  function buildLoadFlowVisuals(curves) {
    clearGroup(loadFlowGroup);
    loadPulses = [];
    if (!curves || curves.length === 0) return;

    const tubeMat = new T.MeshBasicMaterial({
      color: 0xffc857,
      transparent: true,
      opacity: 0.46,
      depthTest: false,
    });
    const orbGeo = new T.SphereGeometry(0.068, 12, 10);
    const orbMat = new T.MeshBasicMaterial({
      color: 0xfff0b8,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
    });

    curves.forEach((curve, cIdx) => {
      const tubeGeo = new T.TubeGeometry(curve, 44, 0.022, 8, false);
      const tubeMesh = new T.Mesh(tubeGeo, tubeMat);
      tubeMesh.renderOrder = 10;
      loadFlowGroup.add(tubeMesh);

      for (let p = 0; p < 3; p += 1) {
        const orb = new T.Mesh(orbGeo, orbMat.clone());
        orb.renderOrder = 11;
        loadFlowGroup.add(orb);
        loadPulses.push({ mesh: orb, curve, offset: (p / 3 + cIdx * 0.17) % 1 });
      }
    });

    loadFlowGroup.visible = showLoadFlow || materialMode === 'load-xray';
  }

  function rebuildGuideLines() {
    clearGroup(guideLinesGroup);
    if (!activeBundle) return;

    const lineMat = new T.LineDashedMaterial({
      color: materialMode === 'ink-line' ? 0xc83e2b : 0xf2c46d,
      dashSize: 0.08,
      gapSize: 0.05,
      transparent: true,
      opacity: 0.78,
    });

    for (const part of activeBundle.parts) {
      const pts = [part.basePos.clone(), part.group.position.clone()];
      const geo = new T.BufferGeometry().setFromPoints(pts);
      const line = new T.Line(geo, lineMat);
      line.computeLineDistances();
      line.userData.partRef = part;
      guideLinesGroup.add(line);
    }
  }

  function applyMaterialsAndHighlights() {
    if (!activeBundle) return;
    const palette = ROLE_PALETTES[materialMode] || ROLE_PALETTES.timber;
    const isInk = materialMode === 'ink-line';
    const isXray = materialMode === 'load-xray';

    // Adjust scene lighting slightly for Ink Scroll blueprint mode & Snow mode
    if (isInk) {
      ambientLight.intensity = 1.45;
      keyLight.intensity = 0.95;
      rimLight.color.setHex(0xd4b48c);
    } else {
      ambientLight.intensity = snowEnabled ? 1.08 : 0.92;
      keyLight.intensity = snowEnabled ? 1.55 : 1.75;
      rimLight.color.setHex(snowEnabled ? 0xb8dcff : 0x7fc4b8);
    }

    const effectiveSelectedId =
      itemsById[selectedId]?.category === 'landmark'
        ? itemsById[selectedId]?.linkedPartId || selectedId
        : selectedId;

    for (const part of activeBundle.parts) {
      const isSelected = !quizActive && part.id === effectiveSelectedId;
      const isHovered = part.id === hoveredId;

      for (const mesh of part.meshes) {
        if (mesh.userData.isSnowCap) {
          const loadSnow = roofLoad > 1.18 && !isInk && !isXray;
          const snowAlpha = snowEnabled ? 0.86 : loadSnow ? Math.min(0.88, (roofLoad - 1.1) * 0.5) : 0;
          mesh.material.opacity = !isInk && !isXray ? snowAlpha : 0;
          mesh.visible = snowAlpha > 0.02;
          mesh.scale.y = 1 + Math.max(0, roofLoad - 1) * 1.4;
          continue;
        }

        const role = mesh.userData.role || 'timber-warm';
        const spec = palette[role] || palette['timber-warm'];
        const mat = mesh.material;

        mat.color.setHex(spec.color);
        mat.roughness = spec.roughness;
        mat.metalness = spec.metalness;
        mat.map = spec.useWoodMap && woodTex ? woodTex : null;
        mat.transparent = Boolean(spec.transparent);
        mat.opacity = spec.opacity !== undefined ? spec.opacity : 1.0;
        mat.depthWrite = !spec.transparent;

        // Selection & hover warm lacquer / gold emissive highlight
        if (isSelected) {
          mat.emissive.setHex(isInk ? 0xb83423 : 0x5c3610);
          mat.emissiveIntensity = isInk ? 0.42 : 0.62;
          if (isXray) {
            mat.opacity = 0.82;
          }
        } else if (isHovered) {
          mat.emissive.setHex(0x4a3214);
          mat.emissiveIntensity = 0.45;
        } else {
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
        mat.needsUpdate = true;

        // Manage Song《营造法式》Ink-Line EdgesGeometry overlay
        let edgeLine = mesh.userData.edgeLine;
        if (isInk) {
          if (!edgeLine) {
            const edgesGeo = new T.EdgesGeometry(mesh.geometry, 22);
            const edgesMat = new T.LineBasicMaterial({
              color: 0x231912,
              transparent: true,
              opacity: 0.78,
            });
            edgeLine = new T.LineSegments(edgesGeo, edgesMat);
            edgeLine.raycast = () => {}; // Do not intercept raycaster
            mesh.add(edgeLine);
            mesh.userData.edgeLine = edgeLine;
          }
          edgeLine.visible = true;
          edgeLine.material.color.setHex(isSelected ? 0xc83e2b : 0x231912);
          edgeLine.material.opacity = isSelected ? 0.98 : 0.72;
        } else if (edgeLine) {
          edgeLine.visible = false;
        }
      }
    }

    loadFlowGroup.visible = showLoadFlow || isXray || seismicMagnitude > 0.12 || roofLoad > 1.08;
  }

  function rebuildOverlayLabels() {
    labelElsByPartKey.clear();
    if (overlays.labelsEl) overlays.labelsEl.innerHTML = '';
    if (overlays.leaderSvgEl) overlays.leaderSvgEl.innerHTML = '';
    if (!activeBundle || !overlays.labelsEl) return;

    // Deduplicate parts by id (for joints with multiple members, attach pin to primary member)
    const seen = new Set();
    activeBundle.parts.forEach((part, idx) => {
      if (assemblyMode === 'joint' && !part.isPrimary && seen.has(part.id)) {
        // Create member sub-badge instead
        const key = `${part.id}_${idx}`;
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'pin-label sub-member';
        const subText =
          lang === 'en'
            ? `${part.item?.enName?.split('(')[0]?.trim() || part.id} · #${part.buildOrder}`
            : part.subLabel || part.item?.name || part.id;
        el.innerHTML = `<span>${subText}</span>`;
        el.onclick = () => handlePartClick(part.id);
        overlays.labelsEl.appendChild(el);
        const pathEl = overlays.leaderSvgEl
          ? document.createElementNS('http://www.w3.org/2000/svg', 'path')
          : null;
        const dotEl = overlays.leaderSvgEl
          ? document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          : null;
        if (pathEl && overlays.leaderSvgEl) {
          pathEl.setAttribute('class', 'leader-path');
          overlays.leaderSvgEl.appendChild(pathEl);
        }
        if (dotEl && overlays.leaderSvgEl) {
          dotEl.setAttribute('class', 'leader-dot');
          dotEl.setAttribute('r', '2.6');
          overlays.leaderSvgEl.appendChild(dotEl);
        }
        labelElsByPartKey.set(key, { part, el, pathEl, dotEl });
        return;
      }

      if (seen.has(part.id)) return;
      seen.add(part.id);

      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'pin-label';
      if (lang === 'en') {
        const shortEn = part.item?.enName ? part.item.enName.split('(')[0].trim() : part.id;
        el.innerHTML = `<span>${shortEn}</span><small>${part.item?.pinyin || part.id}</small>`;
      } else {
        const shortSong = part.item?.songTerm ? part.item.songTerm.split(/[（·]/)[0].trim() : '';
        const subText = part.subLabel || (shortSong && shortSong !== part.item?.name ? `宋·${shortSong}` : part.id);
        el.innerHTML = `<span>${part.item?.name || part.id}</span><small>${subText}</small>`;
      }
      el.onclick = () => handlePartClick(part.id, idx);
      overlays.labelsEl.appendChild(el);

      const pathEl = overlays.leaderSvgEl
        ? document.createElementNS('http://www.w3.org/2000/svg', 'path')
        : null;
      const dotEl = overlays.leaderSvgEl
        ? document.createElementNS('http://www.w3.org/2000/svg', 'circle')
        : null;
      if (pathEl && overlays.leaderSvgEl) {
        pathEl.setAttribute('class', 'leader-path');
        overlays.leaderSvgEl.appendChild(pathEl);
      }
      if (dotEl && overlays.leaderSvgEl) {
        dotEl.setAttribute('class', 'leader-dot');
        dotEl.setAttribute('r', '2.8');
        overlays.leaderSvgEl.appendChild(dotEl);
      }

      labelElsByPartKey.set(part.id, { part, el, pathEl, dotEl });
    });
  }

  function loadAssembly(mode, subVariant = null) {
    if (activeBundle) {
      scene.remove(activeBundle.root);
      clearGroup(activeBundle.root);
    }

    assemblyMode = ASSEMBLY_MODES.includes(mode) ? mode : 'dougong';
    if (assemblyMode === 'dougong') {
      activeBundle = buildDougongAssembly();
      stageFloorGroup.position.y = -3.68;
    } else if (assemblyMode === 'roof') {
      if (subVariant && ROOF_VARIANTS.some((v) => v.id === subVariant)) {
        roofVariant = subVariant;
      }
      activeBundle = buildRoofAssembly(roofVariant);
      stageFloorGroup.position.y = -1.43;
    } else {
      if (subVariant && JOINT_VARIANTS.some((v) => v.id === subVariant)) {
        jointVariant = subVariant;
      }
      activeBundle = buildJointAssembly(jointVariant);
      stageFloorGroup.position.y = -1.68;
    }

    scene.add(activeBundle.root);
    activeBundle.parts.forEach((p, idx) => {
      p._idx = idx;
      p.baseRotY = p.group.rotation.y;
    });
    rebuildGuideLines();
    buildLoadFlowVisuals(activeBundle.loadCurves);
    rebuildOverlayLabels();
    applyExplodeAndBuildPositions(true);
    applyMaterialsAndHighlights();

    options.onAssemblyChange?.({
      assembly: assemblyMode,
      roofVariant,
      jointVariant,
      partCount: activeBundle.parts.length,
    });
  }

  function getPartSnapFactor(part, nowMs = 0) {
    if (!snapBuildActive || snapStages.length === 0) return currentExplode;
    const sIdx = snapStages.findIndex((st) => st.partIndexes.includes(part._idx));
    if (sIdx === -1) return 0; // Pre-planted base (e.g. DG-COL or mortise socket)
    if (sIdx < snapCurrentIdx) {
      if (sIdx === snapAnimatingIdx && snapAnimProgress < 1) {
        return (1 - easeOutCubic(snapAnimProgress)) * 0.86;
      }
      return 0;
    }
    // Floating unplaced stage! Gentle hover bob
    const bob = Math.sin(nowMs * 0.0034 + sIdx * 1.3) * 0.045;
    return 0.86 + bob;
  }

  function applyExplodeAndBuildPositions(immediate = false, nowMs = 0) {
    if (!activeBundle) return;
    if (immediate) currentExplode = targetExplode;

    const showGuides = (currentExplode > 0.015 || snapBuildActive) && !buildPlayActive;
    guideLinesGroup.visible = showGuides;

    const normQuake = seismicMagnitude / 8.5;
    const loadExtra = Math.max(0, roofLoad - 1);
    const groundX =
      normQuake > 0.005
        ? (Math.sin(nowMs * 0.0155) * 0.65 + Math.sin(nowMs * 0.027) * 0.35) * normQuake * 0.25
        : 0;
    const groundZ =
      normQuake > 0.005
        ? (Math.cos(nowMs * 0.0135) * 0.6 + Math.sin(nowMs * 0.023) * 0.4) * normQuake * 0.16
        : 0;
    const groundY = normQuake > 0.005 ? Math.sin(nowMs * 0.038) * normQuake * 0.038 : 0;

    stageFloorGroup.position.x = groundX;
    stageFloorGroup.position.z = groundZ;

    activeBundle.parts.forEach((part, idx) => {
      part._idx = idx;
      const visibleInBuild = !buildPlayActive || part.buildOrder <= buildStepOrder;
      part.group.visible = visibleInBuild;

      const dropLift =
        buildPlayActive && part.buildOrder === buildStepOrder ? (1 - easeOutCubic(buildStepProgress)) * 1.45 : 0;

      const expFactor = getPartSnapFactor(part, nowMs);
      const targetPos = part.basePos
        .clone()
        .addScaledVector(part.explodeVec, expFactor)
        .add(new T.Vector3(0, dropLift, 0));

      // Roof Load elastic deflection on levers & upper purlin tiers
      let rotX = 0;
      let rotZ = 0;
      if (loadExtra > 0.01 && expFactor < 0.35) {
        if (part.id === 'DG-XIAANG-1' || part.id === 'DG-XIAANG-2') {
          rotX += loadExtra * 0.068;
          targetPos.y -= loadExtra * 0.028;
        } else if (
          part.id === 'DG-LIAOYAN' ||
          part.id === 'DG-TIMU' ||
          part.id === 'DG-QIXINDOU' ||
          part.id === 'DG-LINGGONG' ||
          part.id.startsWith('RF-') ||
          part.id.startsWith('RB-')
        ) {
          targetPos.y -= loadExtra * 0.072;
        }
      }

      // Seismic Shake Table Base-Isolation & Tiered Friction Damping Physics
      if (normQuake > 0.005) {
        const tierNorm = Math.min(1, Math.max(0, (part.buildOrder - 1) / 14));
        const phaseWave = Math.sin(nowMs * 0.0155 - tierNorm * 1.55) * normQuake * 0.075;
        const interBlockSlip = ((idx % 2 === 0 ? 1 : -1) * Math.sin(nowMs * 0.029 + idx)) * normQuake * 0.018;
        targetPos.x += groundX * (1 - tierNorm * 0.66) + phaseWave + interBlockSlip;
        targetPos.z += groundZ * (1 - tierNorm * 0.62) + interBlockSlip * 0.6;
        targetPos.y += groundY * (1 - tierNorm * 0.5);
        rotZ += -groundX * (0.30 - tierNorm * 0.15);
        rotX += groundZ * (0.20 - tierNorm * 0.10);
      }

      // Wrong-order snap nudge shake
      if (snapShakePartId && part.id === snapShakePartId && snapShakeTimer > 0) {
        targetPos.x += Math.sin(nowMs * 0.065) * 0.09;
      }

      part.group.position.copy(targetPos);
      if (!part.group.userData.seismicRocking) {
        part.group.rotation.set(rotX, part.baseRotY || 0, rotZ);
      }

      const line = guideLinesGroup.children[idx];
      if (line && line.geometry) {
        line.visible = visibleInBuild && expFactor > 0.02 && part.explodeVec.lengthSq() > 0.001;
        if (line.visible && (immediate || snapBuildActive || Math.abs(expFactor - lastGuideExplode) > 0.0015)) {
          const posAttr = line.geometry.getAttribute('position');
          if (posAttr) {
            posAttr.setXYZ(0, part.basePos.x, part.basePos.y, part.basePos.z);
            posAttr.setXYZ(1, targetPos.x, targetPos.y, targetPos.z);
            posAttr.needsUpdate = true;
            line.computeLineDistances();
          }
        }
      }
    });
    lastGuideExplode = currentExplode;
  }

  function easeOutCubic(x) {
    return 1 - Math.pow(1 - T.MathUtils.clamp(x, 0, 1), 3);
  }

  function moveCameraTo(posArr, targetArr) {
    desiredCamPos.set(posArr[0], posArr[1], posArr[2]);
    desiredTarget.set(targetArr[0], targetArr[1], targetArr[2]);
    cameraLerpActive = true;
  }

  function setView(viewName) {
    const v = CAMERA_VIEWS.includes(viewName) ? viewName : 'iso';
    currentView = v;
    const preset = CAMERA_PRESET_VECTORS[assemblyMode]?.[v] || CAMERA_PRESET_VECTORS.dougong.iso;
    moveCameraTo(preset.pos, preset.target);
    options.onViewChange?.(v);
  }

  function focusSelectedPart() {
    if (!activeBundle) return;
    const effectiveId =
      itemsById[selectedId]?.category === 'landmark'
        ? itemsById[selectedId]?.linkedPartId || selectedId
        : selectedId;
    const part = activeBundle.parts.find((p) => p.id === effectiveId && (p.isPrimary || assemblyMode !== 'joint')) ||
      activeBundle.parts.find((p) => p.id === effectiveId);
    if (!part) return;

    const center = part.group.position.clone();
    const offset = assemblyMode === 'roof' ? new T.Vector3(2.35, 1.25, 2.55) : new T.Vector3(2.25, 0.95, 2.65);
    const camDest = center.clone().add(offset);
    moveCameraTo([camDest.x, camDest.y, camDest.z], [center.x, center.y, center.z]);
  }

  function selectComponent(idOrQuery, { focus = false } = {}) {
    const item = getComponent(idOrQuery);
    if (!item) return null;

    selectedId = item.id;

    // Automatically switch 3D scene & variant if component belongs to another assembly or subVariant!
    const needAssembly = item.assembly || 'dougong';
    const needVariant = item.subVariant || null;
    const variantChanged =
      (needAssembly === 'roof' && needVariant && needVariant !== roofVariant) ||
      (needAssembly === 'joint' && needVariant && needVariant !== jointVariant);

    if (needAssembly !== assemblyMode || variantChanged) {
      loadAssembly(needAssembly, needVariant);
      const preset = CAMERA_PRESET_VECTORS[assemblyMode]?.[currentView] || CAMERA_PRESET_VECTORS[assemblyMode].iso;
      moveCameraTo(preset.pos, preset.target);
    }

    if (item.category === 'landmark' && item.preferredMaterial && MATERIAL_MODES.includes(item.preferredMaterial)) {
      setMaterialMode(item.preferredMaterial);
    }

    applyMaterialsAndHighlights();
    if (focus) focusSelectedPart();

    options.onSelect?.(item, { assembly: assemblyMode, roofVariant, jointVariant });
    return item;
  }

  function handlePartClick(partId, partIdx = -1) {
    if (!partId) return;

    // Hands-On Snap-Build Joinery Game Click
    if (snapBuildActive && snapStages.length > 0 && snapCurrentIdx < snapStages.length) {
      const targetStage = snapStages[snapCurrentIdx];
      const matchesTarget =
        (partIdx >= 0 && targetStage.partIndexes.includes(partIdx)) || targetStage.partIds.includes(partId);

      // Ignore clicks on already-snapped foundation parts
      const alreadyPlaced =
        snapStages.slice(0, snapCurrentIdx).some((st) => st.partIds.includes(partId)) ||
        !snapStages.some((st) => st.partIds.includes(partId));
      if (!matchesTarget && alreadyPlaced) {
        return;
      }

      if (matchesTarget) {
        snapAnimatingIdx = snapCurrentIdx;
        snapAnimProgress = 0;
        snapCurrentIdx += 1;
        selectedId = targetStage.heroId;
        applyMaterialsAndHighlights();
        audio.playMortiseSnap(0.85 + snapCurrentIdx * 0.09);

        if (snapCurrentIdx >= snapStages.length) {
          setTimeout(() => audio.playCompletionBell(), 220);
          options.onSnapBuildChange?.({
            active: true,
            completed: true,
            step: snapStages.length,
            total: snapStages.length,
            targetName: getSnapStageLabel(targetStage),
          });
        } else {
          const nextStage = snapStages[snapCurrentIdx];
          options.onSnapBuildChange?.({
            active: true,
            completed: false,
            step: snapCurrentIdx + 1,
            total: snapStages.length,
            targetName: getSnapStageLabel(nextStage),
          });
        }
      } else {
        snapShakePartId = partId;
        snapShakeTimer = 0.45;
        audio.playWrongOrderTap();
        options.onSnapBuildChange?.({
          active: true,
          completed: false,
          wrongOrder: true,
          step: snapCurrentIdx + 1,
          total: snapStages.length,
          targetName: getSnapStageLabel(targetStage),
        });
      }
      return;
    }

    if (quizActive && quizTargetId) {
      const correct = partId === quizTargetId;
      if (correct) audio.playMortiseSnap(1.1);
      else audio.playWrongOrderTap();
      const clickedItem = itemsById[partId] || null;
      const targetItem = itemsById[quizTargetId] || null;
      options.onQuizAttempt?.({
        correct,
        clickedId: partId,
        clickedItem,
        targetId: quizTargetId,
        targetItem,
      });
      return;
    }

    audio.playMortiseSnap(1.0);
    selectComponent(partId, { focus: false });
  }

  // Pointer Raycasting (Click vs Orbit Drag discrimination)
  const raycaster = new T.Raycaster();
  const pointer = new T.Vector2();
  let downXY = null;

  function pickPartAtEvent(ev) {
    if (!renderer || !activeBundle) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const meshes = [];
    for (const p of activeBundle.parts) {
      if (!p.group.visible) continue;
      for (const m of p.meshes) {
        if (!m.userData.isSnowCap) meshes.push(m);
      }
    }
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return null;
    let hitPartIdx = -1;
    activeBundle.parts.forEach((p, idx) => {
      if (p.meshes.includes(hits[0].object)) hitPartIdx = idx;
    });
    return {
      partId: hits[0].object.userData.partId,
      partIdx: hitPartIdx,
      clientX: ev.clientX - rect.left,
      clientY: ev.clientY - rect.top,
    };
  }

  function onPointerMove(ev) {
    const hit = pickPartAtEvent(ev);
    const nextHover = hit?.partId || null;
    if (nextHover !== hoveredId) {
      hoveredId = nextHover;
      if (renderer) renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
      applyMaterialsAndHighlights();
      options.onHover?.(hoveredId ? itemsById[hoveredId] || null : null);
    }

    if (overlays.hoverTipEl) {
      if (hit && hoveredId) {
        const item = itemsById[hoveredId];
        overlays.hoverTipEl.hidden = false;
        overlays.hoverTipEl.style.left = `${hit.clientX}px`;
        overlays.hoverTipEl.style.top = `${hit.clientY}px`;
        if (quizActive) {
          const ui = UI_STRINGS[lang] || UI_STRINGS.zh;
          overlays.hoverTipEl.innerHTML = `<strong>${ui.quizHoverTitle}</strong><div class="hover-sub">${ui.quizHoverSub}</div>`;
        } else if (item) {
          const loc = localizeItem(item, lang);
          const title = lang === 'en' ? item.enName.split('(')[0].trim() : item.name;
          const badge = lang === 'en' ? item.name : item.songTerm.split('（')[0];
          overlays.hoverTipEl.innerHTML = `<strong>${title}</strong><small>${badge}</small><div class="hover-sub">${loc.tierLabel}</div>`;
        }
      } else {
        overlays.hoverTipEl.hidden = true;
      }
    }
  }

  function onPointerDown(ev) {
    downXY = [ev.clientX, ev.clientY];
  }

  function onPointerUp(ev) {
    if (!downXY) return;
    const dist = Math.hypot(ev.clientX - downXY[0], ev.clientY - downXY[1]);
    downXY = null;
    if (dist > 6) return;
    const hit = pickPartAtEvent(ev);
    if (hit?.partId) {
      handlePartClick(hit.partId, hit.partIdx);
    }
  }

  function onPointerLeave() {
    hoveredId = null;
    if (overlays.hoverTipEl) overlays.hoverTipEl.hidden = true;
    applyMaterialsAndHighlights();
  }

  if (renderer) {
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointerleave', onPointerLeave);
  }

  // 2D SVG Leader Lines & Anti-Collision Callout Layout
  const projVec = new T.Vector3();

  function update2DOverlays(w, h) {
    if (!activeBundle || labelElsByPartKey.size === 0) return;
    if (overlays.leaderSvgEl) {
      overlays.leaderSvgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
    }

    const hideForQuiz = quizActive || snapBuildActive;
    const shouldShow = showLabels && !hideForQuiz;

    const effectiveSelectedId =
      itemsById[selectedId]?.category === 'landmark'
        ? itemsById[selectedId]?.linkedPartId || selectedId
        : selectedId;

    const leftItems = [];
    const rightItems = [];

    for (const [key, entry] of labelElsByPartKey.entries()) {
      const { part, el, pathEl, dotEl } = entry;
      if (!shouldShow || !part.group.visible) {
        el.hidden = true;
        if (pathEl) pathEl.style.display = 'none';
        if (dotEl) dotEl.style.display = 'none';
        continue;
      }

      // In dense Roof mode, show active roof, Juzhe, Chiwen, Xianren, Xingshi, plus currently selected/hovered beast so screen stays crisp!
      const isMinorBeast =
        assemblyMode === 'roof' &&
        part.id.startsWith('RB-') &&
        part.id !== 'RB-CHIWEN' &&
        part.id !== 'RB-XIANREN' &&
        part.id !== 'RB-XINGSHI' &&
        part.id !== effectiveSelectedId &&
        part.id !== hoveredId;

      if (isMinorBeast) {
        el.hidden = true;
        if (pathEl) pathEl.style.display = 'none';
        if (dotEl) dotEl.style.display = 'none';
        continue;
      }

      projVec.copy(part.group.position).add(part.labelOffset);
      projVec.project(camera);

      if (projVec.z > 1 || projVec.z < -1) {
        el.hidden = true;
        if (pathEl) pathEl.style.display = 'none';
        if (dotEl) dotEl.style.display = 'none';
        continue;
      }

      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;

      if (sx < 20 || sx > w - 20 || sy < 20 || sy > h - 20) {
        el.hidden = true;
        if (pathEl) pathEl.style.display = 'none';
        if (dotEl) dotEl.style.display = 'none';
        continue;
      }

      const side = sx < w * 0.5 ? 'left' : 'right';
      const bucket = side === 'left' ? leftItems : rightItems;
      bucket.push({ key, entry, sx, sy, side, isSelected: part.id === effectiveSelectedId });
    }

    const layoutColumn = (list, isLeft) => {
      list.sort((a, b) => a.sy - b.sy);
      const minGap = 26;
      let prevY = 112;
      for (const node of list) {
        node.ly = Math.max(node.sy, prevY);
        prevY = node.ly + minGap;
      }
      // Clamp bottom overflow upward above the bottom Explode/Shader dock
      let maxY = h - 122;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].ly > maxY) {
          list[i].ly = maxY;
          maxY -= minGap;
        }
      }

      for (const node of list) {
        const { entry, sx, sy, ly, isSelected } = node;
        const { el, pathEl, dotEl } = entry;
        const margin = Math.min(148, w * 0.22);
        const elbowX = isLeft ? Math.max(margin + 10, sx - 32) : Math.min(w - margin - 10, sx + 32);
        const labelX = isLeft ? Math.max(margin, elbowX - 10) : Math.min(w - margin, elbowX + 10);

        el.hidden = false;
        el.dataset.align = isLeft ? 'left' : 'right';
        el.classList.toggle('selected', isSelected);
        el.style.left = `${labelX}px`;
        el.style.top = `${ly}px`;

        if (pathEl && dotEl) {
          if (showLines) {
            pathEl.style.display = '';
            dotEl.style.display = '';
            pathEl.setAttribute('d', `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${elbowX.toFixed(1)} ${ly.toFixed(1)} L ${labelX.toFixed(1)} ${ly.toFixed(1)}`);
            pathEl.setAttribute('class', `leader-path${isSelected ? ' selected' : ''}`);
            dotEl.setAttribute('cx', sx.toFixed(1));
            dotEl.setAttribute('cy', sy.toFixed(1));
            dotEl.setAttribute('class', `leader-dot${isSelected ? ' selected' : ''}`);
          } else {
            pathEl.style.display = 'none';
            dotEl.style.display = 'none';
          }
        }
      }
    };

    layoutColumn(leftItems, true);
    layoutColumn(rightItems, false);
  }

  // Resize observer
  const handleResize = () => {
    if (!renderer || destroyed) return;
    const w = Math.max(container.clientWidth || 800, 200);
    const h = Math.max(container.clientHeight || 500, 200);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    controls?.update();
    renderer.render(scene, camera);
    update2DOverlays(w, h);
  };

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
  }

  // Public Control Helpers
  function setMaterialMode(mode) {
    if (!MATERIAL_MODES.includes(mode)) return;
    materialMode = mode;
    applyMaterialsAndHighlights();
    options.onMaterialChange?.(materialMode);
  }

  function setExplode(val, { immediate = false } = {}) {
    targetExplode = T.MathUtils.clamp(Number(val) || 0, 0, 1);
    if (immediate) {
      currentExplode = targetExplode;
      applyExplodeAndBuildPositions(true);
    }
    options.onExplodeChange?.(targetExplode);
  }

  function setSnowEnabled(enabled) {
    snowEnabled = Boolean(enabled);
    snowPoints.visible = snowEnabled;
    applyMaterialsAndHighlights();
    options.onSnowChange?.(snowEnabled);
  }

  function setShowLoadFlow(enabled) {
    showLoadFlow = Boolean(enabled);
    loadFlowGroup.visible = showLoadFlow || materialMode === 'load-xray' || seismicMagnitude > 0.12 || roofLoad > 1.08;
  }

  function setSeismicMagnitude(val) {
    seismicMagnitude = T.MathUtils.clamp(Number(val) || 0, 0, 8.5);
    audio.setSeismicRumble(seismicMagnitude);
    loadFlowGroup.visible = showLoadFlow || materialMode === 'load-xray' || seismicMagnitude > 0.12 || roofLoad > 1.08;
    if (seismicMagnitude <= 0.02) {
      applyExplodeAndBuildPositions(false, 0);
      applyMaterialsAndHighlights();
    }
    options.onSeismicChange?.(seismicMagnitude);
  }

  function setRoofLoad(val) {
    roofLoad = T.MathUtils.clamp(Number(val) || 1, 1, 3);
    applyMaterialsAndHighlights();
    applyExplodeAndBuildPositions(false, performance.now());
    options.onRoofLoadChange?.(roofLoad);
  }

  function getSnapStageLabel(stage) {
    if (!stage) return '';
    return lang === 'en' ? stage.enLabel : stage.zhLabel;
  }

  function buildSnapStagesForCurrentAssembly() {
    if (!activeBundle) return [];
    if (assemblyMode === 'dougong') {
      // 5 iconic hands-on Dougong stages atop the pre-planted Yanzhu column!
      const specs = [
        {
          ids: ['DG-LUDOU'],
          heroId: 'DG-LUDOU',
          zhLabel: '栌斗（万钧受力底座）',
          enLabel: 'Ludou (Master Cap Block)',
        },
        {
          ids: ['DG-HUAGONG-1', 'DG-NIDAO', 'DG-HUAGONG-2', 'DG-GUAZI'],
          heroId: 'DG-HUAGONG-1',
          zhLabel: '双抄华栱与泥道栱十字层',
          enLabel: 'Huagong & Nidaogong Cross Cantilevers',
        },
        {
          ids: ['DG-JIAOHU', 'DG-MANGONG', 'DG-SANDOU'],
          heroId: 'DG-JIAOHU',
          zhLabel: '交互斗、散斗与慢栱展翼',
          enLabel: 'Jiaohudou Bearing Blocks & Mangong',
        },
        {
          ids: ['DG-XIAANG-1', 'DG-XIAANG-2', 'DG-SHUATOU'],
          heroId: 'DG-XIAANG-1',
          zhLabel: '双下昂大杠杆与蚂蚱耍头',
          enLabel: "Twin Xia'ang Seesaw Levers & Shuatou",
        },
        {
          ids: ['DG-LINGGONG', 'DG-QIXINDOU', 'DG-TIMU', 'DG-LIAOYAN'],
          heroId: 'DG-LIAOYAN',
          zhLabel: '令栱、替木与橑檐槫飞椽',
          enLabel: 'Linggong, Timu Pad & Eave Purlin',
        },
      ];
      return specs.map((sp) => {
        const idxs = [];
        activeBundle.parts.forEach((p, i) => {
          if (sp.ids.includes(p.id)) idxs.push(i);
        });
        return { partIds: sp.ids, partIndexes: idxs, heroId: sp.heroId, zhLabel: sp.zhLabel, enLabel: sp.enLabel };
      });
    }

    // Joint or Roof: pre-plant lowest buildOrder member, snap remaining groups in order!
    const orders = [...new Set(activeBundle.parts.map((p) => p.buildOrder))].sort((a, b) => a - b);
    const snapOrders = orders.length > 1 ? orders.slice(1) : orders;
    return snapOrders.map((ord) => {
      const matching = activeBundle.parts
        .map((p, i) => ({ p, i }))
        .filter(({ p }) => p.buildOrder === ord);
      const first = matching[0]?.p;
      return {
        partIds: [...new Set(matching.map(({ p }) => p.id))],
        partIndexes: matching.map(({ i }) => i),
        heroId: first?.id || selectedId,
        zhLabel: first?.subLabel || first?.item?.name || `第 ${ord} 层`,
        enLabel: first?.item?.enName?.split('(')[0]?.trim() || `Tier #${ord}`,
      };
    });
  }

  function startSnapBuild() {
    if (!activeBundle) return null;
    stopAssemblyPlay();
    clearQuiz();
    snapStages = buildSnapStagesForCurrentAssembly();
    if (snapStages.length === 0) return null;
    snapBuildActive = true;
    snapCurrentIdx = 0;
    snapAnimatingIdx = -1;
    snapAnimProgress = 1;
    applyExplodeAndBuildPositions(true, performance.now());
    applyMaterialsAndHighlights();
    const first = snapStages[0];
    const status = {
      active: true,
      completed: false,
      step: 1,
      total: snapStages.length,
      targetName: getSnapStageLabel(first),
    };
    options.onSnapBuildChange?.(status);
    return status;
  }

  function stopSnapBuild() {
    if (!snapBuildActive) return;
    snapBuildActive = false;
    snapStages = [];
    snapCurrentIdx = 0;
    snapAnimatingIdx = -1;
    applyExplodeAndBuildPositions(true, performance.now());
    applyMaterialsAndHighlights();
    options.onSnapBuildChange?.({ active: false });
  }

  function startAssemblyPlay() {
    if (!activeBundle) return;
    const orders = [...new Set(activeBundle.parts.map((p) => p.buildOrder))].sort((a, b) => a - b);
    buildPlayActive = true;
    buildStepOrder = orders[0] || 1;
    buildStepProgress = 0;
    buildTimer = 0;
    targetExplode = 0;
    currentExplode = 0;
    notifyBuildStep(orders);
  }

  function stopAssemblyPlay() {
    if (!buildPlayActive) return;
    buildPlayActive = false;
    buildStepOrder = 999;
    buildStepProgress = 1;
    applyExplodeAndBuildPositions(true);
    options.onBuildStep?.({ active: false });
  }

  function notifyBuildStep(orders) {
    const stepIdx = orders.indexOf(buildStepOrder);
    const activePart = activeBundle?.parts.find((p) => p.buildOrder === buildStepOrder);
    audio.playMortiseSnap(0.82 + (stepIdx / Math.max(1, orders.length)) * 0.42);
    if (activePart?.item) {
      selectedId = activePart.id;
      applyMaterialsAndHighlights();
    }
    options.onBuildStep?.({
      active: true,
      step: stepIdx + 1,
      total: orders.length,
      part: activePart?.item || null,
      subLabel: activePart?.subLabel || null,
    });
  }

  function startQuizQuestion(targetId) {
    const item = itemsById[targetId];
    if (!item) return null;
    stopAssemblyPlay();

    const needAssembly = item.assembly || 'dougong';
    const needVariant = item.subVariant || null;
    if (
      needAssembly !== assemblyMode ||
      (needAssembly === 'roof' && needVariant && needVariant !== roofVariant) ||
      (needAssembly === 'joint' && needVariant && needVariant !== jointVariant)
    ) {
      loadAssembly(needAssembly, needVariant);
    }

    quizActive = true;
    quizTargetId = item.id;
    // Gently explode Dougong to 36% so internal Ang/Gong/Dou blocks are distinct and easy to pick!
    setExplode(needAssembly === 'dougong' ? 0.36 : needAssembly === 'joint' ? 0.45 : 0.22);
    applyMaterialsAndHighlights();
    return item;
  }

  function clearQuiz() {
    quizActive = false;
    quizTargetId = null;
    applyMaterialsAndHighlights();
  }

  // Initial build + synchronous first-frame WebGL render so initial paint & headless screenshots are never blank
  loadAssembly(assemblyMode, assemblyMode === 'roof' ? roofVariant : jointVariant);
  if (options.componentId) {
    selectComponent(options.componentId, { focus: Boolean(options.focusOnInit) });
  } else {
    options.onMaterialChange?.(materialMode);
    options.onViewChange?.(currentView);
  }
  if (seismicMagnitude > 0.02) {
    applyExplodeAndBuildPositions(true, 320);
    if (activeBundle && materialMode !== 'ink-line') {
      const normQ = seismicMagnitude / 8.5;
      for (const part of activeBundle.parts) {
        const wave = 0.5 + 0.5 * Math.sin(320 * 0.014 - part.buildOrder * 0.65);
        for (const m of part.meshes) {
          if (m.userData.isSnowCap) continue;
          m.material.emissive.setHex(0xb84a18);
          m.material.emissiveIntensity = normQ * (0.22 + wave * 0.58);
        }
      }
    }
  }
  if (loadFlowGroup.visible && loadPulses.length > 0) {
    for (const pulse of loadPulses) {
      pulse.curve.getPointAt(pulse.offset, pulse.mesh.position);
    }
  }
  controls?.update();
  if (renderer) {
    renderer.render(scene, camera);
    update2DOverlays(renderer.domElement.clientWidth || width, renderer.domElement.clientHeight || height);
  }

  // Animation Loop
  let lastTime = performance.now();

  function tick(now) {
    if (destroyed) return;
    const dt = Math.min((now - lastTime) / 1000, 0.08);
    lastTime = now;

    // Smooth camera preset glide
    if (cameraLerpActive && controls) {
      const alpha = 1 - Math.exp(-dt * 5.8);
      camera.position.lerp(desiredCamPos, alpha);
      controls.target.lerp(desiredTarget, alpha);
      if (camera.position.distanceToSquared(desiredCamPos) < 0.0008) {
        cameraLerpActive = false;
      }
    }

    // Smooth Explode Slider, Seismic Shake Table, Roof Load Lever & Snap-Build positions
    if (
      Math.abs(currentExplode - targetExplode) > 0.0006 ||
      buildPlayActive ||
      snapBuildActive ||
      seismicMagnitude > 0.02 ||
      roofLoad > 1.01
    ) {
      currentExplode = T.MathUtils.lerp(currentExplode, targetExplode, 1 - Math.exp(-dt * 9.5));
      if (snapAnimatingIdx >= 0 && snapAnimProgress < 1) {
        snapAnimProgress = Math.min(1, snapAnimProgress + dt * 3.4);
      }
      if (snapShakeTimer > 0) {
        snapShakeTimer = Math.max(0, snapShakeTimer - dt);
      }
      applyExplodeAndBuildPositions(false, now);
    }

    // Dynamic glowing seismic friction-damping stress wave across interlocking blocks
    if (seismicMagnitude > 0.05 && activeBundle && materialMode !== 'ink-line') {
      const normQ = seismicMagnitude / 8.5;
      for (const part of activeBundle.parts) {
        const wave = 0.5 + 0.5 * Math.sin(now * 0.014 - part.buildOrder * 0.65);
        for (const m of part.meshes) {
          if (m.userData.isSnowCap) continue;
          m.material.emissive.setHex(0xb84a18);
          m.material.emissiveIntensity = normQ * (0.22 + wave * 0.58);
        }
      }
    }

    // Step-by-Step Assembly Player advancement
    if (buildPlayActive && activeBundle) {
      const orders = [...new Set(activeBundle.parts.map((p) => p.buildOrder))].sort((a, b) => a - b);
      buildStepProgress = Math.min(1, buildStepProgress + dt * 1.65);
      buildTimer += dt;
      if (buildTimer >= 1.35) {
        buildTimer = 0;
        const idx = orders.indexOf(buildStepOrder);
        if (idx >= 0 && idx < orders.length - 1) {
          buildStepOrder = orders[idx + 1];
          buildStepProgress = 0;
          notifyBuildStep(orders);
        } else {
          stopAssemblyPlay();
        }
      }
    }

    // Seismic rocking animation on Guanjiao Column-Foot Tenon when in load-xray or joint guanjiao mode
    if (activeBundle && assemblyMode === 'joint' && jointVariant === 'guanjiao') {
      for (const part of activeBundle.parts) {
        if (part.group.userData.seismicRocking) {
          const rockAmp = (materialMode === 'load-xray' || showLoadFlow) && currentExplode < 0.15 ? 0.055 : 0.018;
          part.group.rotation.z = Math.sin(now * 0.0032) * rockAmp * (1 - currentExplode);
        }
      }
    }

    // Animate golden gravity & seismic force-transfer pulses
    if (loadFlowGroup.visible && loadPulses.length > 0) {
      const loadExtra = Math.max(0, roofLoad - 1);
      const quakeBoost = (seismicMagnitude / 8.5) * 0.55;
      const speed = 0.36 + loadExtra * 0.32 + quakeBoost;
      const scaleBoost = 1 + loadExtra * 0.58 + quakeBoost * 0.45;
      for (const pulse of loadPulses) {
        pulse.offset = (pulse.offset + dt * speed) % 1;
        pulse.curve.getPointAt(pulse.offset, pulse.mesh.position);
        const s = (0.75 + Math.sin(pulse.offset * Math.PI) * 0.55) * scaleBoost;
        pulse.mesh.scale.setScalar(s);
      }
    }

    // Animate falling snow particles (`❄️ 瑞雪落檐`)
    if (snowEnabled) {
      const posAttr = snowGeo.getAttribute('position');
      for (let i = 0; i < SNOW_COUNT; i += 1) {
        let y = posAttr.getY(i) - snowSpeeds[i] * dt * 1.25;
        let x = posAttr.getX(i) + Math.sin(now * 0.001 + i) * dt * 0.22;
        if (y < -3.6) {
          y = 4.6;
          x = (Math.random() - 0.5) * 11;
        }
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
    }

    controls?.update();
    if (renderer) {
      renderer.render(scene, camera);
      update2DOverlays(renderer.domElement.clientWidth, renderer.domElement.clientHeight);
    }

    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick);
    }
  }

  if (renderer && typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(tick);
  }

  return {
    selectComponent,
    setAssembly(mode, subVariant = null) {
      stopAssemblyPlay();
      stopSnapBuild();
      loadAssembly(mode, subVariant);
      const preset = CAMERA_PRESET_VECTORS[assemblyMode]?.[currentView] || CAMERA_PRESET_VECTORS[assemblyMode].iso;
      moveCameraTo(preset.pos, preset.target);
      // Auto-select canonical hero component of the chosen assembly
      const heroId =
        assemblyMode === 'dougong'
          ? 'DG-XIAANG-1'
          : assemblyMode === 'roof'
          ? ROOF_VARIANTS.find((v) => v.id === roofVariant)?.itemId || 'RF-WUDIAN'
          : JOINT_VARIANTS.find((v) => v.id === jointVariant)?.itemId || 'MT-YANWEI';
      selectComponent(heroId, { focus: false });
    },
    setRoofVariant(v) {
      loadAssembly('roof', v);
      const heroId = ROOF_VARIANTS.find((rv) => rv.id === roofVariant)?.itemId || 'RF-WUDIAN';
      selectComponent(heroId, { focus: false });
    },
    setJointVariant(v) {
      loadAssembly('joint', v);
      const heroId = JOINT_VARIANTS.find((jv) => jv.id === jointVariant)?.itemId || 'MT-YANWEI';
      selectComponent(heroId, { focus: false });
    },
    setMaterialMode,
    setView,
    focusSelectedPart,
    setExplode,
    getExplode: () => targetExplode,
    setSnowEnabled,
    isSnowEnabled: () => snowEnabled,
    setShowLabels(v) {
      showLabels = Boolean(v);
    },
    setShowLines(v) {
      showLines = Boolean(v);
    },
    setShowLoadFlow,
    setAutoRotate(v) {
      autoRotate = Boolean(v);
      if (controls) controls.autoRotate = autoRotate;
      options.onAutoRotateChange?.(autoRotate);
    },
    startAssemblyPlay,
    stopAssemblyPlay,
    isAssemblyPlaying: () => buildPlayActive,
    startSnapBuild,
    stopSnapBuild,
    isSnapBuildActive: () => snapBuildActive,
    setSeismicMagnitude,
    getSeismicMagnitude: () => seismicMagnitude,
    setRoofLoad,
    getRoofLoad: () => roofLoad,
    setAudioMuted: (m) => audio.setMuted(m),
    isAudioMuted: () => audio.isMuted(),
    startQuizQuestion,
    clearQuiz,
    isQuizActive: () => quizActive,
    zoom(factor = 0.85) {
      if (!controls) return;
      const dir = camera.position.clone().sub(controls.target).multiplyScalar(factor);
      if (dir.length() >= controls.minDistance && dir.length() <= controls.maxDistance) {
        camera.position.copy(controls.target).add(dir);
      }
    },
    getSelected: () => itemsById[selectedId] || null,
    getAssembly: () => assemblyMode,
    getMaterialMode: () => materialMode,
    getLanguage: () => lang,
    setLanguage(nextLang) {
      lang = nextLang === 'en' ? 'en' : 'zh';
      rebuildOverlayLabels();
      if (renderer) {
        controls?.update();
        renderer.render(scene, camera);
        update2DOverlays(renderer.domElement.clientWidth || width, renderer.domElement.clientHeight || height);
      }
      if (snapBuildActive && snapStages[snapCurrentIdx]) {
        options.onSnapBuildChange?.({
          active: true,
          completed: false,
          step: snapCurrentIdx + 1,
          total: snapStages.length,
          targetName: getSnapStageLabel(snapStages[snapCurrentIdx]),
        });
      }
      options.onLanguageChange?.(lang);
    },
    renderFrameToCanvas() {
      if (!renderer) return null;
      controls?.update();
      renderer.render(scene, camera);
      return renderer.domElement;
    },
    getExportRoot() {
      return activeBundle ? activeBundle.root : null;
    },
    destroy() {
      destroyed = true;
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      controls?.dispose();
      if (activeBundle) clearGroup(activeBundle.root);
      clearGroup(guideLinesGroup);
      clearGroup(loadFlowGroup);
      snowGeo.dispose();
      snowMat.dispose();
      woodTex?.dispose();
      snowTex?.dispose();
      audio.destroy();
      renderer?.dispose();
    },
  };
}
