/**
 * Procedural 3D Architectural Geometry Builders for GuanGou (观构):
 *   1. `buildDougongAssembly()` — Tang-Song Five-Puzuo Double-Chao Double-Xia'ang Bracket Set (16 parts)
 *   2. `buildRoofAssembly(variant)` — 5 Imperial Roof Types + Juzhe Skeleton + Chiwen & 10 Ridge Beasts
 *   3. `buildJointAssembly(variant)` — 7 Interlocking Mortise-and-Tenon Workbench Models
 *
 * Pure Three.js BufferGeometry construction — safe to execute in Node.js tests as well as WebGL browsers.
 */
import * as T from '../vendor/three.module.js';
import { itemsById } from '../data/index.js';

export const ROOF_VARIANTS = [
  { id: 'wudian', name: '重檐庑殿顶', badge: '至尊五脊', itemId: 'RF-WUDIAN' },
  { id: 'xieshan', name: '九脊歇山顶', badge: '礼制九脊', itemId: 'RF-XIESHAN' },
  { id: 'xuanshan', name: '悬山顶', badge: '挑檩防雨', itemId: 'RF-XUANSHAN' },
  { id: 'yingshan', name: '硬山顶', badge: '封火山墙', itemId: 'RF-YINGSHAN' },
  { id: 'zanjian', name: '攒尖顶', badge: '宝顶归心', itemId: 'RF-ZANJIAN' },
];

export const JOINT_VARIANTS = [
  { id: 'yanwei', name: '燕尾榫', badge: '梯形抗拉', itemId: 'MT-YANWEI' },
  { id: 'zongjiao', name: '粽角榫', badge: '三面格肩', itemId: 'MT-ZONGJIAO' },
  { id: 'xieding', name: '透榫与楔钉榫', badge: '续梁神锁', itemId: 'MT-XIEDING' },
  { id: 'baojian', name: '抱肩榫', badge: '弧肩揽柱', itemId: 'MT-BAOJIAN' },
  { id: 'chuandai', name: '穿带榫', badge: '呼吸防裂', itemId: 'MT-CHUANDAI' },
  { id: 'guanjiao', name: '管脚榫与柱础', badge: '摇摆隔震', itemId: 'MT-GUANJIAO' },
  { id: 'kanawa', name: '金轮继ぎ 镰形对接', badge: '顺纹续梁', itemId: 'MT-KANAWA' },
];

/**
 * Tag every mesh inside a group with its architectural component ID and surface material role.
 */
function tagPartGroup(group, partId, defaultRole = 'timber-warm') {
  group.userData.partId = partId;
  const meshes = [];
  group.traverse((child) => {
    if (child.isMesh) {
      child.userData.partId = partId;
      if (!child.userData.role) child.userData.role = defaultRole;
      child.castShadow = true;
      child.receiveShadow = true;
      meshes.push(child);
    }
  });
  return meshes;
}

function makeMesh(geometry, role = 'timber-warm', pos = null, rot = null) {
  const mat = new T.MeshStandardMaterial({ color: 0xb5834d, roughness: 0.65, metalness: 0.08 });
  const mesh = new T.Mesh(geometry, mat);
  mesh.userData.role = role;
  if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
  return mesh;
}

/**
 * Creates an authentic Song《营造法式》carved Dou (斗) block:
 * - Concave chamfered lower Qi (斗欹)
 * - Middle Ping waist (斗平)
 * - Four corner Er ears (斗耳) separated by cross-shaped or single-axis mortise grooves (卯口)
 */
function createCarvedDouGeometry(width = 0.56, height = 0.34, crossGroove = true) {
  const grp = new T.Group();
  const qiH = height * 0.42;
  const pingH = height * 0.22;
  const erH = height * 0.36;

  // Lower Qi (斗欹) — tapered frustum
  const bottomW = width * 0.66;
  const qiGeo = new T.CylinderGeometry((width * 0.98) / Math.SQRT2, bottomW / Math.SQRT2, qiH, 4, 1);
  qiGeo.rotateY(Math.PI / 4);
  grp.add(makeMesh(qiGeo, 'timber-dark', [0, -height * 0.5 + qiH * 0.5, 0]));

  // Middle Ping (斗平) — solid square waist
  const pingGeo = new T.BoxGeometry(width, pingH, width);
  grp.add(makeMesh(pingGeo, 'timber-warm', [0, -height * 0.5 + qiH + pingH * 0.5, 0]));

  // Upper Er (斗耳) — slotted mortise ears
  const grooveW = width * 0.30;
  const earY = -height * 0.5 + qiH + pingH + erH * 0.5;
  if (crossGroove) {
    const earSize = (width - grooveW) * 0.5;
    const offset = (width - earSize) * 0.5;
    const earGeo = new T.BoxGeometry(earSize, erH, earSize);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        grp.add(makeMesh(earGeo, 'timber-warm', [sx * offset, earY, sz * offset]));
      }
    }
  } else {
    // Single groove along X axis (two broad cheeks front/back)
    const cheekD = (width - grooveW) * 0.5;
    const offsetZ = (width - cheekD) * 0.5;
    const cheekGeo = new T.BoxGeometry(width, erH, cheekD);
    grp.add(makeMesh(cheekGeo, 'timber-warm', [0, earY, -offsetZ]));
    grp.add(makeMesh(cheekGeo, 'timber-warm', [0, earY, offsetZ]));
  }
  return grp;
}

/**
 * Creates a Song bow-shaped Gong (栱) timber arm with curved Juansha (卷杀) ends
 * and central half-lap mortise notch. Along local X axis by default.
 */
function createGongGeometry({
  length = 1.65,
  height = 0.28,
  thickness = 0.18,
  notchTop = false,
  notchBottom = false,
  role = 'timber-warm',
} = {}) {
  const halfL = length * 0.5;
  const curveStart = halfL * 0.62;
  const endH = height * 0.58;

  const shape = new T.Shape();
  shape.moveTo(-halfL, height * 0.5 - endH);
  // Curved bottom Juansha left -> flat belly -> curved bottom Juansha right
  shape.quadraticCurveTo(-halfL * 0.85, -height * 0.5, -curveStart, -height * 0.5);
  if (notchBottom) {
    shape.lineTo(-0.11, -height * 0.5);
    shape.lineTo(-0.11, -height * 0.04);
    shape.lineTo(0.11, -height * 0.04);
    shape.lineTo(0.11, -height * 0.5);
  }
  shape.lineTo(curveStart, -height * 0.5);
  shape.quadraticCurveTo(halfL * 0.85, -height * 0.5, halfL, height * 0.5 - endH);

  // Top profile with slight Shengkou (升口) steps at ends and optional center notch
  shape.lineTo(halfL, height * 0.5);
  shape.lineTo(halfL - 0.22, height * 0.5);
  shape.lineTo(halfL - 0.22, height * 0.42);
  if (notchTop) {
    shape.lineTo(0.11, height * 0.42);
    shape.lineTo(0.11, -height * 0.02);
    shape.lineTo(-0.11, -height * 0.02);
    shape.lineTo(-0.11, height * 0.42);
  }
  shape.lineTo(-halfL + 0.22, height * 0.42);
  shape.lineTo(-halfL + 0.22, height * 0.5);
  shape.lineTo(-halfL, height * 0.5);
  shape.closePath();

  const geo = new T.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness * 0.5);
  return makeMesh(geo, role);
}

/**
 * Creates a slanted Song Xia'ang (下昂) lever beam along the Z axis (tilted downward toward +Z front eave).
 * Front tip carved into a razor-clean Pizhu (批竹昂嘴) sliced-bamboo beak!
 */
function createXiaAngGeometry({
  frontReach = 1.65,
  tailReach = 1.95,
  height = 0.30,
  thickness = 0.18,
  slopeRad = 0.46,
} = {}) {
  const grp = new T.Group();
  const shape = new T.Shape();
  // Drawn in XY plane, then rotated around Y so X -> +Z
  shape.moveTo(-tailReach, -height * 0.48);
  shape.lineTo(frontReach - 0.48, -height * 0.48);
  // Pizhu beak bottom curve & sharp tip
  shape.quadraticCurveTo(frontReach - 0.12, -height * 0.46, frontReach + 0.18, height * 0.36);
  // Flat seat at beak top for bearing block
  shape.lineTo(frontReach - 0.25, height * 0.48);
  shape.lineTo(-tailReach, height * 0.48);
  shape.closePath();

  const geo = new T.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness * 0.5);
  // Rotate so +X points toward +Z
  geo.rotateY(-Math.PI / 2);

  const beam = makeMesh(geo, 'timber-warm');
  beam.rotation.x = slopeRad;
  grp.add(beam);

  // Golden fulcrum collar marker at lever pivot
  const collarGeo = new T.BoxGeometry(thickness + 0.03, height + 0.03, 0.08);
  const collar = makeMesh(collarGeo, 'gold-accent', [0, 0, 0.35]);
  collar.rotation.x = slopeRad;
  grp.add(collar);

  return grp;
}

/**
 * 1. SCENE 1: Five-Puzuo Double-Chao Double-Xia'ang Dougong Bracket Set (16 interlocking parts)
 */
export function buildDougongAssembly() {
  const root = new T.Group();
  root.name = 'DougongAssembly';
  const parts = [];
  const snowCapMeshes = [];

  const registerPart = (id, group, basePos, guideFromOffset = [0, 0, 0], labelOffset = [0, 0.16, 0]) => {
    const item = itemsById[id];
    group.position.set(basePos[0], basePos[1], basePos[2]);
    const meshes = tagPartGroup(group, id);
    root.add(group);
    parts.push({
      id,
      item,
      group,
      basePos: new T.Vector3(...basePos),
      explodeVec: new T.Vector3(...(item?.explodeVec || [0, 0, 0])),
      buildOrder: item?.buildOrder || 1,
      labelOffset: new T.Vector3(...labelOffset),
      guideOrigin: new T.Vector3(
        basePos[0] + guideFromOffset[0],
        basePos[1] + guideFromOffset[1],
        basePos[2] + guideFromOffset[2]
      ),
      meshes,
    });
  };

  // 1. DG-COL: Eave Column with Song entasis (梭柱卷杀), lotus stone plinth (覆盆柱础), tenon & architrave stub
  {
    const g = new T.Group();
    const lathePts = [
      new T.Vector2(0.0, -1.55),
      new T.Vector2(0.36, -1.55),
      new T.Vector2(0.35, 0.65),
      new T.Vector2(0.33, 0.92),
      new T.Vector2(0.28, 1.08),
      new T.Vector2(0.0, 1.08),
    ];
    const colGeo = new T.LatheGeometry(lathePts, 28);
    g.add(makeMesh(colGeo, 'cinnabar', [0, 0, 0]));

    // Mantou tenon at column top (馒头榫)
    const tenonGeo = new T.CylinderGeometry(0.11, 0.13, 0.18, 16);
    g.add(makeMesh(tenonGeo, 'timber-warm', [0, 1.16, 0]));

    // Carved lotus stone plinth (覆盆柱础) + square base
    const plinthGeo = new T.CylinderGeometry(0.42, 0.54, 0.22, 24);
    g.add(makeMesh(plinthGeo, 'stone', [0, -1.66, 0]));
    const baseStoneGeo = new T.BoxGeometry(1.24, 0.14, 1.24);
    g.add(makeMesh(baseStoneGeo, 'stone', [0, -1.84, 0]));

    // Architrave Lan'e (阑额) stubs left & right with dovetail collar
    const laneGeo = new T.BoxGeometry(2.35, 0.30, 0.22);
    g.add(makeMesh(laneGeo, 'cinnabar', [0, 0.78, 0]));
    const pupaiGeo = new T.BoxGeometry(2.42, 0.12, 0.30);
    g.add(makeMesh(pupaiGeo, 'timber-dark', [0, 0.99, 0]));

    registerPart('DG-COL', g, [0, -1.82, 0], [0, 1.08, 0], [0.42, 0.45, 0]);
  }

  // 2. DG-LUDOU: Grand Cap Block (栌斗)
  {
    const g = createCarvedDouGeometry(0.76, 0.44, true);
    registerPart('DG-LUDOU', g, [0, -0.52, 0], [0, -0.22, 0], [0.46, 0.05, 0.25]);
  }

  // 3. DG-HUAGONG-1: 1st Longitudinal Cantilever Gong (第一跳华栱, along Z)
  {
    const g = new T.Group();
    const gong = createGongGeometry({ length: 1.72, height: 0.30, thickness: 0.18, notchTop: true });
    gong.rotation.y = Math.PI / 2;
    g.add(gong);
    registerPart('DG-HUAGONG-1', g, [0, -0.24, 0], [0, -0.15, 0], [0.22, 0.04, 0.78]);
  }

  // 4. DG-NIDAO: Wall-Plane Transverse Gong (泥道栱, along X)
  {
    const g = new T.Group();
    const gong = createGongGeometry({ length: 1.82, height: 0.28, thickness: 0.18, notchBottom: true, role: 'timber-dark' });
    g.add(gong);
    registerPart('DG-NIDAO', g, [0, -0.21, 0], [0, -0.14, 0], [-0.88, 0.05, 0]);
  }

  // 5. DG-JIAOHU: Cross-Bearing Blocks (交互斗) on jump tips
  {
    const g = new T.Group();
    const frontDou = createCarvedDouGeometry(0.32, 0.20, true);
    frontDou.position.set(0, 0, 0.72);
    const backDou = createCarvedDouGeometry(0.32, 0.20, true);
    backDou.position.set(0, 0, -0.72);
    const secondFrontDou = createCarvedDouGeometry(0.30, 0.19, true);
    secondFrontDou.position.set(0, 0.34, 1.12);
    g.add(frontDou, backDou, secondFrontDou);
    registerPart('DG-JIAOHU', g, [0, -0.02, 0], [0, -0.10, 0.72], [0.25, 0.06, 0.76]);
  }

  // 6. DG-MANGONG: Extended Wall-Plane Mangong (慢栱, wide transverse span)
  {
    const g = new T.Group();
    const wallMan = createGongGeometry({ length: 2.56, height: 0.26, thickness: 0.17 });
    g.add(wallMan);
    // Outer jump Mangong companion
    const outerMan = createGongGeometry({ length: 2.38, height: 0.24, thickness: 0.16, role: 'timber-dark' });
    outerMan.position.set(0, 0.34, 0.72);
    g.add(outerMan);
    registerPart('DG-MANGONG', g, [0, 0.16, 0], [0, -0.14, 0], [1.18, 0.08, 0]);
  }

  // 7. DG-HUAGONG-2: 2nd Cantilever Longitudinal Gong (第二跳华栱)
  {
    const g = new T.Group();
    const gong = createGongGeometry({ length: 2.32, height: 0.28, thickness: 0.17, notchTop: true });
    gong.rotation.y = Math.PI / 2;
    g.add(gong);
    registerPart('DG-HUAGONG-2', g, [0, 0.14, 0.20], [0, -0.12, 0.52], [0.24, 0.06, 1.05]);
  }

  // 8. DG-GUAZI: Outer Transverse Guazigong (瓜子栱)
  {
    const g = new T.Group();
    const frontGuazi = createGongGeometry({ length: 1.66, height: 0.25, thickness: 0.17, notchBottom: true, role: 'timber-dark' });
    g.add(frontGuazi);
    const backGuazi = createGongGeometry({ length: 1.56, height: 0.24, thickness: 0.16, notchBottom: true, role: 'timber-dark' });
    backGuazi.position.set(0, 0, -1.44);
    g.add(backGuazi);
    registerPart('DG-GUAZI', g, [0, 0.16, 0.72], [0, -0.12, 0], [-0.82, 0.06, 0]);
  }

  // 9. DG-SANDOU: Terminal Bearing Blocks (散斗) with hidden wooden dowels (暗销)
  {
    const g = new T.Group();
    const coords = [
      [-0.76, -0.02, 0],
      [0.76, -0.02, 0],
      [-0.68, 0.34, 0.72],
      [0.68, 0.34, 0.72],
      [-1.08, 0.35, 0],
      [1.08, 0.35, 0],
    ];
    for (const [x, y, z] of coords) {
      const d = createCarvedDouGeometry(0.26, 0.17, false);
      d.position.set(x, y, z);
      // Visible cylindrical dowel pin underneath when exploded!
      const pin = makeMesh(new T.CylinderGeometry(0.026, 0.026, 0.10, 10), 'gold-accent', [x, y - 0.11, z]);
      g.add(d, pin);
    }
    registerPart('DG-SANDOU', g, [0, 0, 0], [0.68, 0.25, 0.72], [0.85, 0.42, 0.72]);
  }

  // 10. DG-XIAANG-1: 1st Slanted Lever Xia'ang (第一层下昂 — seesaw lever!)
  {
    const g = createXiaAngGeometry({ frontReach: 1.55, tailReach: 1.85, height: 0.27, thickness: 0.17, slopeRad: 0.42 });
    registerPart('DG-XIAANG-1', g, [0, 0.56, 0.15], [0, -0.18, 0.45], [0.22, -0.35, 1.38]);
  }

  // 11. DG-XIAANG-2: 2nd Upper Slanted Lever Xia'ang (第二层下昂 + inner tie-beam counterweight)
  {
    const g = createXiaAngGeometry({ frontReach: 1.86, tailReach: 1.75, height: 0.27, thickness: 0.17, slopeRad: 0.40 });
    // Inner hall Caofu (草栿) counterweight beam pressing down on the Ang tails
    const caofuGeo = new T.BoxGeometry(1.85, 0.34, 0.28);
    g.add(makeMesh(caofuGeo, 'timber-dark', [0, 0.88, -1.48]));
    registerPart('DG-XIAANG-2', g, [0, 0.86, 0.28], [0, -0.18, 0.55], [0.22, -0.36, 1.66]);
  }

  // 12. DG-SHUATOU: Carved Tenon Nose / Locust-Head Shuatou (耍头)
  {
    const g = new T.Group();
    const bodyGeo = new T.BoxGeometry(0.18, 0.24, 2.55);
    g.add(makeMesh(bodyGeo, 'timber-warm', [0, 0, -0.38]));
    // Sculpted Mazhatou (蚂蚱头) nose tip at +Z
    const noseShape = new T.Shape();
    noseShape.moveTo(0, -0.12);
    noseShape.quadraticCurveTo(0.28, -0.10, 0.42, 0.06);
    noseShape.lineTo(0.24, 0.12);
    noseShape.lineTo(0, 0.12);
    noseShape.closePath();
    const noseGeo = new T.ExtrudeGeometry(noseShape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01 });
    noseGeo.translate(0, 0, -0.09);
    noseGeo.rotateY(-Math.PI / 2);
    g.add(makeMesh(noseGeo, 'gold-accent', [0, 0, 0.90]));
    registerPart('DG-SHUATOU', g, [0, 0.92, 0.88], [0, -0.14, 0.45], [0.22, 0.05, 1.16]);
  }

  // 13. DG-LINGGONG: Outermost Transverse Eave Gong (令栱)
  {
    const g = new T.Group();
    const gong = createGongGeometry({ length: 1.96, height: 0.25, thickness: 0.17, notchBottom: true });
    // Supporting Jiaohudou at outer Ang tip
    const tipDou = createCarvedDouGeometry(0.30, 0.18, true);
    tipDou.position.set(0, -0.20, 0);
    g.add(gong, tipDou);
    registerPart('DG-LINGGONG', g, [0, 0.95, 1.48], [0, -0.22, 0], [-0.95, 0.04, 0]);
  }

  // 14. DG-QIXINDOU: Center Alignment Bearing Block (齐心斗 + flanking eave Sandou)
  {
    const g = new T.Group();
    const centerDou = createCarvedDouGeometry(0.28, 0.18, false);
    const leftDou = createCarvedDouGeometry(0.25, 0.17, false);
    leftDou.position.set(-0.78, 0, 0);
    const rightDou = createCarvedDouGeometry(0.25, 0.17, false);
    rightDou.position.set(0.78, 0, 0);
    g.add(centerDou, leftDou, rightDou);
    registerPart('DG-QIXINDOU', g, [0, 1.15, 1.48], [0, -0.10, 0], [0, 0.14, 0.18]);
  }

  // 15. DG-TIMU: Beveled Purlin Bearing Pad Timber (替木)
  {
    const g = new T.Group();
    const shape = new T.Shape();
    shape.moveTo(-1.35, 0.04);
    shape.quadraticCurveTo(-1.12, -0.09, -0.88, -0.09);
    shape.lineTo(0.88, -0.09);
    shape.quadraticCurveTo(1.12, -0.09, 1.35, 0.04);
    shape.lineTo(1.35, 0.09);
    shape.lineTo(-1.35, 0.09);
    shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 });
    geo.translate(0, 0, -0.11);
    g.add(makeMesh(geo, 'timber-dark'));
    registerPart('DG-TIMU', g, [0, 1.31, 1.48], [0, -0.09, 0], [1.18, 0.05, 0]);
  }

  // 16. DG-LIAOYAN: Cylindrical Eave Purlin (橑檐槫), Round Rafters (檐椽), Square Flying Rafters (飞椽) & Glazed Eave Slice
  {
    const g = new T.Group();
    // Cylindrical Liaoyantuan purlin along X
    const purlinGeo = new T.CylinderGeometry(0.20, 0.20, 3.10, 24);
    purlinGeo.rotateZ(Math.PI / 2);
    g.add(makeMesh(purlinGeo, 'cinnabar', [0, 0, 0]));

    // Gold decorative end caps on purlin
    for (const sx of [-1, 1]) {
      const capGeo = new T.CylinderGeometry(0.205, 0.205, 0.03, 20);
      capGeo.rotateZ(Math.PI / 2);
      g.add(makeMesh(capGeo, 'gold-accent', [sx * 1.55, 0, 0]));
    }

    // Inner Pingtuan (平槫) reference purlin further back & higher along Juzhe slope
    const innerPurlinGeo = new T.CylinderGeometry(0.18, 0.18, 3.0, 20);
    innerPurlinGeo.rotateZ(Math.PI / 2);
    g.add(makeMesh(innerPurlinGeo, 'timber-dark', [0, 0.68, -1.35]));

    // 7 pitched round Yanchuan (檐椽) + upturned square Feichuan (飞椽)
    for (let i = -3; i <= 3; i += 1) {
      const rx = i * 0.44;
      // Round eave rafter
      const chuanGeo = new T.CylinderGeometry(0.055, 0.055, 2.35, 12);
      chuanGeo.rotateX(Math.PI / 2 - 0.42);
      g.add(makeMesh(chuanGeo, 'timber-warm', [rx, 0.38, -0.28]));

      // Upturned square flying rafter (飞椽)
      const feiGeo = new T.BoxGeometry(0.09, 0.09, 0.92);
      const fei = makeMesh(feiGeo, 'timber-light', [rx, -0.02, 0.96], [0.22, 0, 0]);
      g.add(fei);
    }

    // Curved roof deck (望板) + ribbed semi-cylindrical glazed tiles (筒瓦与勾头滴水)
    const deckGeo = new T.BoxGeometry(3.15, 0.06, 2.85);
    const deck = makeMesh(deckGeo, 'timber-dark', [0, 0.46, -0.02], [0.36, 0, 0]);
    g.add(deck);

    for (let i = -6; i <= 6; i += 1) {
      const tx = i * 0.24;
      const tileGeo = new T.CylinderGeometry(0.075, 0.082, 2.88, 12, 1, false, 0, Math.PI);
      tileGeo.rotateX(Math.PI / 2 + 0.36);
      const tile = makeMesh(tileGeo, 'tile-roof', [tx, 0.52, -0.01]);
      g.add(tile);

      // Eave Goutou medallion (瓦当勾头) at front edge
      const wadangGeo = new T.CylinderGeometry(0.082, 0.082, 0.04, 16);
      wadangGeo.rotateX(Math.PI / 2 + 0.25);
      g.add(makeMesh(wadangGeo, 'gold-accent', [tx, 0.02, 1.32]));
    }

    // Subtle frost/snow cap layer on roof deck (hidden unless snow toggle is active)
    const snowGeo = new T.BoxGeometry(3.12, 0.045, 2.82);
    const snowMat = new T.MeshStandardMaterial({
      color: 0xf4f8ff,
      roughness: 0.85,
      metalness: 0.05,
      transparent: true,
      opacity: 0,
    });
    const snowMesh = new T.Mesh(snowGeo, snowMat);
    snowMesh.position.set(0, 0.59, -0.01);
    snowMesh.rotation.x = 0.36;
    snowMesh.userData.isSnowCap = true;
    g.add(snowMesh);
    snowCapMeshes.push(snowMesh);

    registerPart('DG-LIAOYAN', g, [0, 1.56, 1.48], [0, -0.18, 0], [0, 0.45, 1.05]);
  }

  // Load-Transfer Flow Paths (from heavy roof eave purlin & inner purlin -> lever Ang -> Gong tiers -> Ludou -> Column)
  const loadCurves = [
    // Outer eave load along Xia'ang lever to fulcrum -> Ludou -> Column base
    new T.CatmullRomCurve3([
      new T.Vector3(0, 2.02, 2.55),
      new T.Vector3(0, 1.56, 1.48),
      new T.Vector3(0, 0.95, 1.48),
      new T.Vector3(0, 0.56, 0.72),
      new T.Vector3(0, -0.18, 0.30),
      new T.Vector3(0, -0.52, 0),
      new T.Vector3(0, -2.85, 0),
    ]),
    // Inner hall counterweight load pressing down Ang tail -> Ludou -> Column
    new T.CatmullRomCurve3([
      new T.Vector3(0, 2.15, -1.25),
      new T.Vector3(0, 1.65, -1.18),
      new T.Vector3(0, 0.65, -0.68),
      new T.Vector3(0, -0.22, -0.25),
      new T.Vector3(0, -0.52, 0),
      new T.Vector3(0, -2.85, 0),
    ]),
    // Transverse wall-plane load via Mangong & Nidaogong -> Ludou -> Column
    new T.CatmullRomCurve3([
      new T.Vector3(-1.05, 1.35, 1.48),
      new T.Vector3(-0.76, 0.35, 0.72),
      new T.Vector3(-0.76, -0.18, 0),
      new T.Vector3(0, -0.52, 0),
      new T.Vector3(0, -2.85, 0),
    ]),
    new T.CatmullRomCurve3([
      new T.Vector3(1.05, 1.35, 1.48),
      new T.Vector3(0.76, 0.35, 0.72),
      new T.Vector3(0.76, -0.18, 0),
      new T.Vector3(0, -0.52, 0),
      new T.Vector3(0, -2.85, 0),
    ]),
  ];

  return {
    type: 'dougong',
    variant: 'five-puzuo',
    root,
    parts,
    loadCurves,
    snowCapMeshes,
  };
}

/**
 * Helper: Generates a concave Song《营造法式》Juzhe (举折) parametric roof surface BufferGeometry
 * with upturned flying-eave corners (生起 / 翼角起翘).
 */
function createCurvedRoofSurface({
  topHalfX = 1.65,
  bottomHalfX = 2.45,
  bottomHalfZ = 1.68,
  ridgeY = 1.15,
  eaveY = 0.0,
  cornerLift = 0.16,
  hipMode = 'hip', // 'hip' (wudian), 'gable' (xuanshan/yingshan), 'pavilion' (zanjian)
  segU = 28,
  segV = 18,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const actualTopX = hipMode === 'pavilion' ? 0.001 : hipMode === 'gable' ? bottomHalfX : topHalfX;

  // Build front (+Z) & back (-Z) main slopes
  for (const sideZ of [1, -1]) {
    const baseIdx = positions.length / 3;
    for (let iv = 0; iv <= segV; iv += 1) {
      const v = iv / segV; // 0 = ridge, 1 = eave
      // Concave Song Juzhe curve: steep near ridge, gentle flare near eave
      const juzheFactor = Math.pow(1 - v, 1.58);
      const halfSpanX = actualTopX + (bottomHalfX - actualTopX) * v;
      const z = sideZ * bottomHalfZ * v;

      for (let iu = 0; iu <= segU; iu += 1) {
        const u = (iu / segU) * 2 - 1; // -1..1 along X
        const x = u * halfSpanX;
        const cornerBoost = cornerLift * Math.pow(v, 2.2) * Math.pow(Math.abs(u), 2.4);
        const y = eaveY + (ridgeY - eaveY) * juzheFactor + cornerBoost;
        positions.push(x, y, z);
        uvs.push(iu / segU, v);
      }
    }

    for (let iv = 0; iv < segV; iv += 1) {
      for (let iu = 0; iu < segU; iu += 1) {
        const a = baseIdx + iv * (segU + 1) + iu;
        const b = a + 1;
        const c = a + (segU + 1);
        const d = c + 1;
        if (sideZ > 0) {
          indices.push(a, c, b, b, c, d);
        } else {
          indices.push(a, b, c, b, d, c);
        }
      }
    }
  }

  // Build left (-X) & right (+X) hip slopes when hipMode is 'hip' or 'pavilion'
  if (hipMode === 'hip' || hipMode === 'pavilion') {
    for (const sideX of [1, -1]) {
      const baseIdx = positions.length / 3;
      for (let iv = 0; iv <= segV; iv += 1) {
        const v = iv / segV;
        const juzheFactor = Math.pow(1 - v, 1.58);
        const x = sideX * (actualTopX + (bottomHalfX - actualTopX) * v);
        const halfSpanZ = bottomHalfZ * v;

        for (let iu = 0; iu <= segU; iu += 1) {
          const u = (iu / segU) * 2 - 1;
          const z = u * halfSpanZ;
          const cornerBoost = cornerLift * Math.pow(v, 2.2) * Math.pow(Math.abs(u), 2.4);
          const y = eaveY + (ridgeY - eaveY) * juzheFactor + cornerBoost;
          positions.push(x, y, z);
          uvs.push(iu / segU, v);
        }
      }

      for (let iv = 0; iv < segV; iv += 1) {
        for (let iu = 0; iu < segU; iu += 1) {
          const a = baseIdx + iv * (segU + 1) + iu;
          const b = a + 1;
          const c = a + (segU + 1);
          const d = c + 1;
          if (sideX > 0) {
            indices.push(a, b, c, b, d, c);
          } else {
            indices.push(a, c, b, b, c, d);
          }
        }
      }
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted 3D miniature ridge figurine for Xianren + the 10 Imperial Beasts.
 */
function createRidgeBeastFigurine(beastId, index) {
  const g = new T.Group();
  // Glazed tile saddle base
  const saddle = makeMesh(new T.CylinderGeometry(0.06, 0.068, 0.14, 12, 1, false, 0, Math.PI), 'ridge-glaze', [0, 0, 0]);
  saddle.rotation.z = Math.PI / 2;
  g.add(saddle);

  // Body & chest
  const body = makeMesh(new T.BoxGeometry(0.065, 0.085, 0.10), 'gold-accent', [0, 0.065, 0]);
  const head = makeMesh(new T.SphereGeometry(0.042, 12, 10), 'gold-accent', [0, 0.125, 0.032]);
  g.add(body, head);

  // Signature morphological feature per mythical beast!
  if (beastId === 'RB-XIANREN') {
    // Immortal riding phoenix: wide wings + tall scholar crown
    g.add(makeMesh(new T.CylinderGeometry(0.018, 0.028, 0.07, 8), 'cinnabar', [0, 0.16, 0.01]));
    g.add(makeMesh(new T.BoxGeometry(0.16, 0.02, 0.07), 'gold-accent', [0, 0.07, 0.01]));
  } else if (beastId === 'RB-LONG') {
    // Twin dragon antlers
    g.add(makeMesh(new T.ConeGeometry(0.012, 0.055, 6), 'cinnabar', [-0.02, 0.165, 0.02], [-0.3, 0, 0.2]));
    g.add(makeMesh(new T.ConeGeometry(0.012, 0.055, 6), 'cinnabar', [0.02, 0.165, 0.02], [-0.3, 0, -0.2]));
  } else if (beastId === 'RB-FENG') {
    // Sweeping phoenix plume crest & fan tail
    g.add(makeMesh(new T.BoxGeometry(0.016, 0.065, 0.05), 'cinnabar', [0, 0.165, 0.01], [-0.35, 0, 0]));
    g.add(makeMesh(new T.BoxGeometry(0.04, 0.07, 0.03), 'gold-accent', [0, 0.09, -0.06], [0.4, 0, 0]));
  } else if (beastId === 'RB-TIANMA' || beastId === 'RB-XINGSHI') {
    // Celestial wings! Plus thunder-vajra staff for Xingshi (#10)
    g.add(makeMesh(new T.BoxGeometry(0.15, 0.035, 0.05), 'gold-accent', [0, 0.085, 0], [0.2, 0, 0]));
    if (beastId === 'RB-XINGSHI') {
      g.add(makeMesh(new T.CylinderGeometry(0.008, 0.008, 0.13, 8), 'cinnabar', [0.045, 0.11, 0.04], [0.3, 0, -0.2]));
    }
  } else if (beastId === 'RB-XIEZHI') {
    // Justice unicorn single sharp central horn!
    g.add(makeMesh(new T.ConeGeometry(0.014, 0.07, 8), 'cinnabar', [0, 0.175, 0.04], [0.35, 0, 0]));
  } else if (beastId === 'RB-DOUNIU') {
    // Curved bull horns
    g.add(makeMesh(new T.TorusGeometry(0.026, 0.008, 6, 12, Math.PI), 'cinnabar', [0, 0.15, 0.02]));
  } else if (beastId === 'RB-YAYU') {
    // Upturned broad fish tail
    g.add(makeMesh(new T.ConeGeometry(0.038, 0.075, 4), 'ridge-glaze', [0, 0.10, -0.065], [-0.6, 0, 0]));
  } else {
    // Curled mane / dorsal crest
    const s = 1 - index * 0.015;
    g.scale.setScalar(Math.max(0.88, s));
  }

  return g;
}

/**
 * 2. SCENE 2: Imperial Roof Hierarchy & Ten Ridge Beasts (`wudian | xieshan | xuanshan | yingshan | zanjian`)
 */
export function buildRoofAssembly(variant = 'wudian') {
  const validVariant = ROOF_VARIANTS.some((v) => v.id === variant) ? variant : 'wudian';
  const root = new T.Group();
  root.name = `RoofAssembly_${validVariant}`;
  const parts = [];
  const snowCapMeshes = [];

  const registerPart = (id, group, basePos, explodeOverride = null, labelOffset = [0, 0.2, 0]) => {
    const item = itemsById[id];
    group.position.set(basePos[0], basePos[1], basePos[2]);
    const meshes = tagPartGroup(group, id);
    root.add(group);
    parts.push({
      id,
      item,
      group,
      basePos: new T.Vector3(...basePos),
      explodeVec: new T.Vector3(...(explodeOverride || item?.explodeVec || [0, 0.8, 0])),
      buildOrder: item?.buildOrder || 1,
      labelOffset: new T.Vector3(...labelOffset),
      guideOrigin: new T.Vector3(...basePos),
      meshes,
    });
  };

  // Base Palace Hall Terrace & Colonnade (non-exploding foundation anchor)
  const hallBase = new T.Group();
  hallBase.add(makeMesh(new T.BoxGeometry(5.2, 0.34, 3.65), 'stone', [0, -1.25, 0]));
  hallBase.add(makeMesh(new T.BoxGeometry(4.75, 0.22, 3.25), 'stone', [0, -0.98, 0]));

  if (validVariant === 'zanjian') {
    // Square/Octagonal pavilion columns for Zanjian
    const r = 1.42;
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const cx = Math.cos(ang) * r;
      const cz = Math.sin(ang) * r;
      hallBase.add(makeMesh(new T.CylinderGeometry(0.085, 0.095, 1.35, 16), 'cinnabar', [cx, -0.22, cz]));
    }
  } else {
    const colXs = [-1.95, -0.65, 0.65, 1.95];
    const colZs = [-1.18, 1.18];
    for (const cx of colXs) {
      for (const cz of colZs) {
        hallBase.add(makeMesh(new T.CylinderGeometry(0.09, 0.10, 1.32, 16), 'cinnabar', [cx, -0.22, cz]));
        // Simplified column-top Ludou bracket
        hallBase.add(makeMesh(new T.BoxGeometry(0.26, 0.14, 0.26), 'timber-warm', [cx, 0.48, cz]));
      }
    }
    // Architraves around perimeter
    hallBase.add(makeMesh(new T.BoxGeometry(4.08, 0.14, 0.14), 'cinnabar', [0, 0.38, 1.18]));
    hallBase.add(makeMesh(new T.BoxGeometry(4.08, 0.14, 0.14), 'cinnabar', [0, 0.38, -1.18]));
    hallBase.add(makeMesh(new T.BoxGeometry(0.14, 0.14, 2.48), 'cinnabar', [-1.95, 0.38, 0]));
    hallBase.add(makeMesh(new T.BoxGeometry(0.14, 0.14, 2.48), 'cinnabar', [1.95, 0.38, 0]));

    // Brick flush gable walls for Yingshan (硬山顶) or recessed walls for Xuanshan (悬山顶)
    if (validVariant === 'yingshan' || validVariant === 'xuanshan') {
      const wallX = validVariant === 'yingshan' ? 2.28 : 1.72;
      for (const sx of [-1, 1]) {
        const wallShape = new T.Shape();
        wallShape.moveTo(-1.22, -0.88);
        wallShape.lineTo(1.22, -0.88);
        wallShape.lineTo(1.22, 0.55);
        wallShape.quadraticCurveTo(0.6, 0.95, 0, 1.62);
        wallShape.quadraticCurveTo(-0.6, 0.95, -1.22, 0.55);
        wallShape.closePath();
        const wGeo = new T.ExtrudeGeometry(wallShape, { depth: 0.14, bevelEnabled: false });
        wGeo.translate(0, 0, -0.07);
        wGeo.rotateY(Math.PI / 2);
        hallBase.add(makeMesh(wGeo, 'stone', [sx * wallX, 0, 0]));
      }
    }
  }
  root.add(hallBase);

  // Part A: RF-JUZHE — Exposed Song Juzhe Timber Beam-and-Purlin Truss Skeleton underneath the roof!
  {
    const juzheGrp = new T.Group();
    const frameXs = validVariant === 'zanjian' ? [0] : [-1.25, 0, 1.25];
    for (const fx of frameXs) {
      // Main tie beam (四椽栿) -> upper tie beam (平梁) -> dwarf posts (蜀柱)
      juzheGrp.add(makeMesh(new T.BoxGeometry(0.14, 0.16, 2.38), 'timber-warm', [fx, 0.0, 0]));
      juzheGrp.add(makeMesh(new T.BoxGeometry(0.13, 0.14, 1.42), 'timber-warm', [fx, 0.44, 0]));
      juzheGrp.add(makeMesh(new T.BoxGeometry(0.12, 0.12, 0.68), 'timber-warm', [fx, 0.82, 0]));
      for (const sz of [-0.62, 0.62]) {
        juzheGrp.add(makeMesh(new T.BoxGeometry(0.11, 0.34, 0.11), 'timber-dark', [fx, 0.22, sz]));
      }
      juzheGrp.add(makeMesh(new T.BoxGeometry(0.10, 0.32, 0.10), 'gold-accent', [fx, 0.98, 0]));
    }
    // Longitudinal purlins (脊槫、上平槫、下平槫、橑檐槫)
    const purlinSpan = validVariant === 'xuanshan' ? 4.55 : validVariant === 'zanjian' ? 1.8 : 3.95;
    const purlinCoords = [
      [1.14, 0],
      [0.82, 0.42],
      [0.82, -0.42],
      [0.44, 0.86],
      [0.44, -0.86],
    ];
    for (const [py, pz] of purlinCoords) {
      const pGeo = new T.CylinderGeometry(0.065, 0.065, purlinSpan, 14);
      pGeo.rotateZ(Math.PI / 2);
      juzheGrp.add(makeMesh(pGeo, 'cinnabar', [0, py, pz]));
    }
    registerPart('RF-JUZHE', juzheGrp, [0, 0.56, 0], [0, 0.42, 0], [0, 0.65, 0.85]);
  }

  // Part B: Active Primary Roof Shell (`RF-WUDIAN | RF-XIESHAN | RF-XUANSHAN | RF-YINGSHAN | RF-ZANJIAN`)
  const activeRoofItemId = ROOF_VARIANTS.find((v) => v.id === validVariant)?.itemId || 'RF-WUDIAN';
  let ridgeHalfLen = 1.55;
  let ridgeTopY = 1.78;
  let cornerTip = [2.42, 0.68, 1.66];
  let cornerTop = [1.55, 1.78, 0.0];

  {
    const roofGrp = new T.Group();
    if (validVariant === 'wudian') {
      // Upper main hip roof + lower double-eave skirt (重檐庑殿)
      const upperGeo = createCurvedRoofSurface({
        topHalfX: 1.55,
        bottomHalfX: 2.38,
        bottomHalfZ: 1.62,
        ridgeY: 1.24,
        eaveY: 0.12,
        cornerLift: 0.18,
        hipMode: 'hip',
      });
      roofGrp.add(makeMesh(upperGeo, 'tile-roof'));

      // Lower double-eave skirt (重檐下檐)
      const skirtOuter = createCurvedRoofSurface({
        topHalfX: 2.02,
        bottomHalfX: 2.72,
        bottomHalfZ: 1.92,
        ridgeY: 0.12,
        eaveY: -0.26,
        cornerLift: 0.14,
        hipMode: 'hip',
      });
      roofGrp.add(makeMesh(skirtOuter, 'tile-roof'));

      // Main horizontal Zhengji ridge bar
      roofGrp.add(makeMesh(new T.BoxGeometry(3.16, 0.14, 0.14), 'ridge-glaze', [0, 1.28, 0]));
      ridgeHalfLen = 1.55;
      ridgeTopY = 1.84;
      cornerTip = [2.38, 0.82, 1.62];
      cornerTop = [1.55, 1.80, 0.0];
    } else if (validVariant === 'xieshan') {
      // Nine-Ridge Xieshan: upper two-slope gable + lower four-side hipped skirt!
      const upperGable = createCurvedRoofSurface({
        topHalfX: 1.48,
        bottomHalfX: 1.48,
        bottomHalfZ: 0.92,
        ridgeY: 1.26,
        eaveY: 0.54,
        cornerLift: 0.06,
        hipMode: 'gable',
      });
      roofGrp.add(makeMesh(upperGable, 'tile-roof'));

      const lowerSkirt = createCurvedRoofSurface({
        topHalfX: 1.48,
        bottomHalfX: 2.48,
        bottomHalfZ: 1.68,
        ridgeY: 0.56,
        eaveY: 0.02,
        cornerLift: 0.20,
        hipMode: 'hip',
      });
      roofGrp.add(makeMesh(lowerSkirt, 'tile-roof'));

      // Recessed ornate wooden Sanhua gable triangles (山花板)
      for (const sx of [-1, 1]) {
        const shShape = new T.Shape();
        shShape.moveTo(-0.88, 0.54);
        shShape.lineTo(0.88, 0.54);
        shShape.lineTo(0, 1.24);
        shShape.closePath();
        const shGeo = new T.ExtrudeGeometry(shShape, { depth: 0.06, bevelEnabled: false });
        shGeo.rotateY(Math.PI / 2);
        roofGrp.add(makeMesh(shGeo, 'cinnabar', [sx * 1.42, 0, 0]));
      }

      roofGrp.add(makeMesh(new T.BoxGeometry(3.04, 0.14, 0.14), 'ridge-glaze', [0, 1.30, 0]));
      ridgeHalfLen = 1.48;
      ridgeTopY = 1.86;
      cornerTip = [2.48, 0.78, 1.68];
      cornerTop = [1.48, 1.12, 0.88];
    } else if (validVariant === 'xuanshan' || validVariant === 'yingshan') {
      const spanX = validVariant === 'xuanshan' ? 2.42 : 2.24;
      const gableGeo = createCurvedRoofSurface({
        topHalfX: spanX,
        bottomHalfX: spanX,
        bottomHalfZ: 1.64,
        ridgeY: 1.20,
        eaveY: 0.04,
        cornerLift: 0.10,
        hipMode: 'gable',
      });
      roofGrp.add(makeMesh(gableGeo, 'tile-roof'));
      roofGrp.add(makeMesh(new T.BoxGeometry(spanX * 2 + 0.06, 0.14, 0.14), 'ridge-glaze', [0, 1.24, 0]));
      ridgeHalfLen = spanX - 0.12;
      ridgeTopY = 1.80;
      cornerTip = [spanX, 0.70, 1.64];
      cornerTop = [spanX, 1.76, 0.12];
    } else if (validVariant === 'zanjian') {
      // Octagonal / Pyramidal Pavilion Roof converging to golden Baoding finial!
      const pavGeo = createCurvedRoofSurface({
        topHalfX: 0.01,
        bottomHalfX: 2.15,
        bottomHalfZ: 2.15,
        ridgeY: 1.52,
        eaveY: 0.04,
        cornerLift: 0.22,
        hipMode: 'pavilion',
      });
      roofGrp.add(makeMesh(pavGeo, 'tile-roof'));
      // Golden Baoding (攒尖宝顶)
      roofGrp.add(makeMesh(new T.CylinderGeometry(0.12, 0.22, 0.16, 20), 'gold-accent', [0, 1.56, 0]));
      roofGrp.add(makeMesh(new T.SphereGeometry(0.16, 20, 16), 'gold-accent', [0, 1.74, 0]));
      roofGrp.add(makeMesh(new T.ConeGeometry(0.06, 0.26, 14), 'gold-accent', [0, 1.96, 0]));
      ridgeHalfLen = 0.25;
      ridgeTopY = 2.08;
      cornerTip = [2.15, 0.82, 2.15];
      cornerTop = [0.22, 1.92, 0.22];
    }

    // Subtle snow blanket replica on roof shell
    const snowShell = roofGrp.children[0].clone();
    snowShell.position.y += 0.03;
    snowShell.material = new T.MeshStandardMaterial({
      color: 0xf4f8ff,
      roughness: 0.88,
      metalness: 0.04,
      transparent: true,
      opacity: 0,
    });
    snowShell.userData.isSnowCap = true;
    roofGrp.add(snowShell);
    snowCapMeshes.push(snowShell);

    registerPart(activeRoofItemId, roofGrp, [0, 0.56, 0], [0, 1.15, 0], [-1.15, 1.05, 0.95]);
  }

  // Part C: RF-BOFENG — Curved Bargeboard & Hanging Fish (博风板与悬鱼惹草)
  {
    const bofengGrp = new T.Group();
    const bx = validVariant === 'xieshan' ? 1.50 : validVariant === 'xuanshan' ? 2.44 : 1.95;
    const topZ = validVariant === 'xieshan' ? 0.92 : 1.62;
    const topY = validVariant === 'xieshan' ? 1.24 : 1.18;
    const lowY = validVariant === 'xieshan' ? 0.54 : 0.06;

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const len = Math.hypot(topZ, topY - lowY);
        const bar = makeMesh(new T.BoxGeometry(0.05, 0.13, len), 'gold-accent', [
          sx * bx,
          (topY + lowY) * 0.5,
          sz * topZ * 0.5,
        ]);
        bar.rotation.x = sz * Math.atan2(topY - lowY, topZ);
        bofengGrp.add(bar);
      }
      // Sculpted Hanging Fish (悬鱼) pendant under apex
      const fish = makeMesh(new T.ConeGeometry(0.09, 0.26, 6), 'gold-accent', [sx * (bx + sx * 0.03), topY - 0.16, 0]);
      fish.rotation.x = Math.PI;
      bofengGrp.add(fish);
    }
    registerPart('RF-BOFENG', bofengGrp, [0, 0.56, 0], [0.95, 1.25, 0], [bx + 0.18, topY - 0.08, 0]);
  }

  // Part D: RB-CHIWEN — Pair of Main-Ridge Dragon-Fish Finials (正脊鸱吻)
  {
    const chiwenGrp = new T.Group();
    const spans = validVariant === 'zanjian' ? [-0.36, 0.36] : [-ridgeHalfLen, ridgeHalfLen];
    for (const sx of spans) {
      const sign = sx < 0 ? -1 : 1;
      const cw = new T.Group();
      cw.position.set(sx, ridgeTopY, 0);
      // Open dragon jaws swallowing ridge + curving fish tail + iron Jianba sword
      cw.add(makeMesh(new T.BoxGeometry(0.22, 0.24, 0.18), 'gold-accent', [0, 0.08, 0]));
      cw.add(makeMesh(new T.TorusGeometry(0.18, 0.055, 10, 18, Math.PI * 1.15), 'gold-accent', [sign * 0.06, 0.26, 0], [0, 0, sign > 0 ? 0.4 : 2.7]));
      // Sword hilt (剑把) piercing back
      cw.add(makeMesh(new T.BoxGeometry(0.03, 0.36, 0.04), 'cinnabar', [-sign * 0.03, 0.28, 0], [0, 0, -sign * 0.18]));
      chiwenGrp.add(cw);
    }
    registerPart('RB-CHIWEN', chiwenGrp, [0, 0, 0], [0, 1.85, 0], [spans[0], ridgeTopY + 0.42, 0]);
  }

  // Part E: RB-XIANREN + 10 Imperial Ridge Beasts marching up the front-right corner hip ridge!
  const beastIds = [
    'RB-XIANREN',
    'RB-LONG',
    'RB-FENG',
    'RB-SHIZI',
    'RB-TIANMA',
    'RB-HAIMA',
    'RB-SUANNI',
    'RB-YAYU',
    'RB-XIEZHI',
    'RB-DOUNIU',
    'RB-XINGSHI',
  ];

  const tipVec = new T.Vector3(...cornerTip);
  const topVec = new T.Vector3(...cornerTop);
  const ridgeAngleY = Math.atan2(tipVec.x - topVec.x, tipVec.z - topVec.z);

  beastIds.forEach((bId, idx) => {
    const t = idx / 13.5; // Concentrated along outer lower half of the corner eave ridge just like Taihedian!
    const px = T.MathUtils.lerp(tipVec.x, topVec.x, t);
    const pz = T.MathUtils.lerp(tipVec.z, topVec.z, t);
    // Slight concave curve along corner ridge
    const py = T.MathUtils.lerp(tipVec.y, topVec.y, Math.pow(t, 1.25)) + 0.04;

    const fig = createRidgeBeastFigurine(bId, idx);
    fig.rotation.y = ridgeAngleY;
    registerPart(
      bId,
      fig,
      [px, py, pz],
      [0.45 - idx * 0.02, 1.65 + idx * 0.05, 0.45 - idx * 0.02],
      [0, 0.24, 0]
    );
  });

  // Roof Load-Transfer Curves (ridge -> Juzhe slopes -> corner columns -> terrace)
  const loadCurves = [
    new T.CatmullRomCurve3([
      new T.Vector3(0, ridgeTopY, 0),
      new T.Vector3(0, 1.25, 0.78),
      new T.Vector3(0.65, 0.56, 1.18),
      new T.Vector3(0.65, -1.1, 1.18),
    ]),
    new T.CatmullRomCurve3([
      new T.Vector3(0, ridgeTopY, 0),
      new T.Vector3(0, 1.25, -0.78),
      new T.Vector3(-0.65, 0.56, -1.18),
      new T.Vector3(-0.65, -1.1, -1.18),
    ]),
    new T.CatmullRomCurve3([
      topVec.clone(),
      tipVec.clone().lerp(topVec, 0.45),
      new T.Vector3(1.95, 0.48, 1.18),
      new T.Vector3(1.95, -1.1, 1.18),
    ]),
  ];

  return {
    type: 'roof',
    variant: validVariant,
    root,
    parts,
    loadCurves,
    snowCapMeshes,
  };
}

/**
 * 3. SCENE 3: Classic Mortise & Tenon Interlock Workbench (`yanwei | zongjiao | xieding | baojian | chuandai | guanjiao`)
 * Each joint builds cleanly separated Female Mortise, Male Tenon, and Optional Wedge/Pin sub-parts
 * so the Explode Slider smoothly disassembles and re-locks the exact joinery!
 */
export function buildJointAssembly(variant = 'yanwei') {
  const validVariant = JOINT_VARIANTS.some((v) => v.id === variant) ? variant : 'yanwei';
  const primaryId = JOINT_VARIANTS.find((v) => v.id === validVariant)?.itemId || 'MT-YANWEI';
  const item = itemsById[primaryId];

  const root = new T.Group();
  root.name = `JointAssembly_${validVariant}`;
  const parts = [];
  const snowCapMeshes = [];

  const addJointMember = (group, basePos, explodeVec, buildOrder, subLabel, isPrimary = false) => {
    group.position.set(basePos[0], basePos[1], basePos[2]);
    const meshes = tagPartGroup(group, primaryId);
    root.add(group);
    parts.push({
      id: primaryId,
      subLabel,
      isPrimary,
      item,
      group,
      basePos: new T.Vector3(...basePos),
      explodeVec: new T.Vector3(...explodeVec),
      buildOrder,
      labelOffset: new T.Vector3(0, 0.35, 0),
      guideOrigin: new T.Vector3(...basePos),
      meshes,
    });
  };

  if (validVariant === 'yanwei') {
    // Female Column Top with recessed Trapezoidal Dovetail Mortise (阴卯柱头)
    const mortiseGrp = new T.Group();
    // Lower solid cylindrical/square column neck
    mortiseGrp.add(makeMesh(new T.CylinderGeometry(0.62, 0.65, 1.65, 28), 'cinnabar', [0, -0.95, 0]));
    // Two side cheeks flanking the dovetail slot at column top
    for (const sz of [-1, 1]) {
      mortiseGrp.add(makeMesh(new T.BoxGeometry(1.12, 0.46, 0.34), 'cinnabar', [0, 0.10, sz * 0.42]));
    }
    // Back stop block creating exact reverse trapezoid pocket
    mortiseGrp.add(makeMesh(new T.BoxGeometry(0.38, 0.46, 0.50), 'timber-dark', [-0.37, 0.10, 0]));
    addJointMember(mortiseGrp, [0, 0, 0], [0, -0.45, 0], 1, '阴卯 · 檐柱燕尾槽');

    // Male Architrave Beam with Flared Trapezoidal Dovetail Tenon (阳榫阑额)
    const tenonGrp = new T.Group();
    // Main horizontal beam extending along +X
    tenonGrp.add(makeMesh(new T.BoxGeometry(1.85, 0.46, 0.56), 'timber-warm', [1.38, 0.10, 0]));
    // Flared trapezoidal dovetail tenon head
    const dtShape = new T.Shape();
    dtShape.moveTo(-0.18, -0.26); // Wide flared tail inside column
    dtShape.lineTo(0.46, -0.17);  // Narrow neck at column face
    dtShape.lineTo(0.46, 0.17);
    dtShape.lineTo(-0.18, 0.26);
    dtShape.closePath();
    const dtGeo = new T.ExtrudeGeometry(dtShape, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 });
    dtGeo.rotateX(Math.PI / 2);
    tenonGrp.add(makeMesh(dtGeo, 'gold-accent', [0, 0.325, 0]));
    addJointMember(tenonGrp, [0, 0, 0], [0, 1.38, 0], 2, '阳榫 · 燕尾梯形头', true);
  } else if (validVariant === 'zongjiao') {
    // Three-Way Miter Joint (粽角榫): Vertical post (-Y), X-rail (+X), Z-rail (+Z) meeting at [0,0,0] corner!
    const w = 0.52;
    const len = 2.05;

    // 1. Vertical Leg (立挺 along -Y) with stepped twin tenons
    const legGrp = new T.Group();
    legGrp.add(makeMesh(new T.BoxGeometry(w, len, w), 'cinnabar', [0, -len * 0.5 - w * 0.5, 0]));
    // Mitered pyramidal corner cap + vertical tenon tongue
    const miterCap = new T.ConeGeometry(w * 0.72, w, 4);
    miterCap.rotateY(Math.PI / 4);
    legGrp.add(makeMesh(miterCap, 'cinnabar', [0, 0, 0]));
    legGrp.add(makeMesh(new T.BoxGeometry(0.16, 0.42, 0.16), 'gold-accent', [0.06, 0.12, 0.06]));
    addJointMember(legGrp, [0, 0.35, 0], [0, -1.15, 0], 1, '立挺 · 双格肩长短榫');

    // 2. X-Axis Horizontal Rail (横枨 along +X)
    const xRailGrp = new T.Group();
    xRailGrp.add(makeMesh(new T.BoxGeometry(len, w, w), 'timber-warm', [len * 0.5 + w * 0.5, 0, 0]));
    const xMiter = new T.ConeGeometry(w * 0.72, w, 4);
    xMiter.rotateY(Math.PI / 4);
    xMiter.rotateZ(Math.PI / 2);
    xRailGrp.add(makeMesh(xMiter, 'timber-warm', [0, 0, 0]));
    xRailGrp.add(makeMesh(new T.BoxGeometry(0.42, 0.16, 0.16), 'gold-accent', [-0.12, -0.05, 0.05]));
    addJointMember(xRailGrp, [0, 0.35, 0], [1.35, 0.25, 0], 2, '横枨 · 45°格肩暗卯', true);

    // 3. Z-Axis Depth Rail (进深枨 along +Z)
    const zRailGrp = new T.Group();
    zRailGrp.add(makeMesh(new T.BoxGeometry(w, w, len), 'timber-dark', [0, 0, len * 0.5 + w * 0.5]));
    const zMiter = new T.ConeGeometry(w * 0.72, w, 4);
    zMiter.rotateY(Math.PI / 4);
    zMiter.rotateX(-Math.PI / 2);
    zRailGrp.add(makeMesh(zMiter, 'timber-dark', [0, 0, 0]));
    zRailGrp.add(makeMesh(new T.BoxGeometry(0.16, 0.16, 0.42), 'gold-accent', [0.05, 0.06, -0.12]));
    addJointMember(zRailGrp, [0, 0.35, 0], [0, 0.25, 1.35], 3, '进深枨 · 交错锁合榫');
  } else if (validVariant === 'xieding') {
    // Wedged Hooked Scarf Joint (透榫与楔钉榫): Left hook beam, Right hook beam, Center vertical tapered wedge!
    const leftBeam = new T.Group();
    leftBeam.add(makeMesh(new T.BoxGeometry(1.45, 0.54, 0.46), 'timber-dark', [-1.28, 0, 0]));
    // Lower stepped scarf arm + hook lip
    leftBeam.add(makeMesh(new T.BoxGeometry(1.12, 0.24, 0.46), 'timber-dark', [0, -0.15, 0]));
    leftBeam.add(makeMesh(new T.BoxGeometry(0.22, 0.14, 0.46), 'gold-accent', [0.45, -0.01, 0]));
    addJointMember(leftBeam, [0, 0.1, 0], [-1.15, -0.22, 0], 1, '左梁段 · 下钩头搭掌');

    const rightBeam = new T.Group();
    rightBeam.add(makeMesh(new T.BoxGeometry(1.45, 0.54, 0.46), 'timber-warm', [1.28, 0, 0]));
    // Upper stepped scarf arm + downward hook lip
    rightBeam.add(makeMesh(new T.BoxGeometry(1.12, 0.24, 0.46), 'timber-warm', [0, 0.15, 0]));
    rightBeam.add(makeMesh(new T.BoxGeometry(0.22, 0.14, 0.46), 'gold-accent', [-0.45, 0.01, 0]));
    addJointMember(rightBeam, [0, 0.1, 0], [1.15, 0.22, 0], 2, '右梁段 · 上钩头搭掌');

    // Center Tapered Hardwood Wedge Key (楔钉)
    const wedgeGrp = new T.Group();
    const wedgeGeo = new T.BoxGeometry(0.16, 0.13, 0.88);
    wedgeGrp.add(makeMesh(wedgeGeo, 'cinnabar', [0, 0, 0], [0, 0.06, 0]));
    addJointMember(wedgeGrp, [0, 0.1, 0], [0, 1.28, 0.85], 3, '楔钉 · 硬木锁紧栓', true);
  } else if (validVariant === 'baojian') {
    // Shoulder-Clasp Column Joint (抱肩榫)
    const colGrp = new T.Group();
    colGrp.add(makeMesh(new T.CylinderGeometry(0.46, 0.48, 2.55, 28), 'cinnabar', [0, 0, 0]));
    // Dovetail hanging key pin (挂销) protruding on +X side of column
    colGrp.add(makeMesh(new T.BoxGeometry(0.22, 0.34, 0.16), 'gold-accent', [0.48, 0.16, 0]));
    addJointMember(colGrp, [-0.55, 0, 0], [-0.55, 0, 0], 1, '圆柱 · 挂销卯眼');

    const claspGrp = new T.Group();
    // Main horizontal rail + carved Queti (雀替牙子) bracket embracing the round column
    claspGrp.add(makeMesh(new T.BoxGeometry(1.95, 0.44, 0.42), 'timber-warm', [1.22, 0.18, 0]));
    claspGrp.add(makeMesh(new T.BoxGeometry(0.95, 0.32, 0.26), 'gold-accent', [0.76, -0.18, 0]));
    // Concave shoulder cheeks clasping around cylinder
    for (const sz of [-1, 1]) {
      claspGrp.add(makeMesh(new T.BoxGeometry(0.36, 0.68, 0.11), 'timber-warm', [0.16, 0.04, sz * 0.28]));
    }
    addJointMember(claspGrp, [-0.55, 0, 0], [1.35, 0.42, 0], 2, '抱肩横枋 · 内弧肩扣槽', true);
  } else if (validVariant === 'chuandai') {
    // Sliding Dovetail Batten (穿带榫): 3-plank door panel + tapered sliding dovetail bar
    const panelGrp = new T.Group();
    for (let i = -1; i <= 1; i += 1) {
      const role = i === 0 ? 'timber-dark' : 'timber-warm';
      // Lower & upper plank halves leaving clean dovetail groove across center Y=0
      panelGrp.add(makeMesh(new T.BoxGeometry(0.76, 1.02, 0.18), role, [i * 0.78, 0.68, 0]));
      panelGrp.add(makeMesh(new T.BoxGeometry(0.76, 1.02, 0.18), role, [i * 0.78, -0.68, 0]));
      // Back thin face closing the groove front
      panelGrp.add(makeMesh(new T.BoxGeometry(0.76, 0.34, 0.08), role, [i * 0.78, 0, -0.05]));
    }
    addJointMember(panelGrp, [0, 0.05, 0], [-0.45, 0, -0.25], 1, '三拼版门 · 燕尾通槽');

    const battenGrp = new T.Group();
    const batShape = new T.Shape();
    batShape.moveTo(-0.18, -0.09);
    batShape.lineTo(0.18, -0.09);
    batShape.lineTo(0.13, 0.09);
    batShape.lineTo(-0.13, 0.09);
    batShape.closePath();
    const batGeo = new T.ExtrudeGeometry(batShape, { depth: 2.68, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 });
    batGeo.translate(0, 0, -1.34);
    batGeo.rotateY(Math.PI / 2);
    const batten = makeMesh(batGeo, 'gold-accent', [0, 0, 0.08]);
    batten.rotation.x = Math.PI / 2;
    battenGrp.add(batten);
    addJointMember(battenGrp, [0, 0.05, 0], [2.15, 0, 0.20], 2, '穿带木骨 · 梯形自由滑轨', true);
  } else if (validVariant === 'kanawa') {
    // 'kanawa' — Kanawa-tsugi Sickle Splice (金轮继ぎ 镰形对接)
    const leftBeam = new T.Group();
    leftBeam.add(makeMesh(new T.BoxGeometry(1.66, 0.62, 0.62), 'timber-dark', [-1.46, 0, 0]));
    leftBeam.add(makeMesh(new T.BoxGeometry(0.48, 0.30, 0.62), 'timber-dark', [-0.42, 0.16, 0]));
    leftBeam.add(makeMesh(new T.BoxGeometry(0.34, 0.30, 0.62), 'timber-dark', [0.08, -0.16, 0]));
    addJointMember(leftBeam, [0, 0.1, 0], [-1.28, 0, 0], 1, '左梁端 · 上肩镰形咬口');
    const rightBeam = new T.Group();
    rightBeam.add(makeMesh(new T.BoxGeometry(1.66, 0.62, 0.62), 'timber-warm', [1.46, 0, 0]));
    rightBeam.add(makeMesh(new T.BoxGeometry(0.34, 0.30, 0.62), 'timber-warm', [-0.42, 0.16, 0]));
    rightBeam.add(makeMesh(new T.BoxGeometry(0.48, 0.30, 0.62), 'timber-warm', [0.08, -0.16, 0]));
    addJointMember(rightBeam, [0, 0.1, 0], [1.28, 0, 0], 2, '右梁端 · 下肩镰形咬口', true);
    const koikuchiGrp = new T.Group();
    koikuchiGrp.add(makeMesh(new T.BoxGeometry(0.30, 0.22, 0.74), 'gold-accent', [-0.05, -0.02, 0]));
    addJointMember(koikuchiGrp, [0, 0.1, 0], [0, 1.22, 0.92], 3, '込栓 · 斜度硬木侧楔');
  } else {
    // 'guanjiao' — Column-Foot Tenon & Carved Lotus Stone Plinth (管脚榫与柱础隔震)
    const plinthGrp = new T.Group();
    // Square foundation slab + carved lotus drum plinth with visible central mortise socket!
    plinthGrp.add(makeMesh(new T.BoxGeometry(2.15, 0.24, 2.15), 'stone', [0, -0.92, 0]));
    // Four stone ring segments around center square mortise socket
    const ringOuter = new T.CylinderGeometry(0.78, 0.92, 0.38, 28);
    plinthGrp.add(makeMesh(ringOuter, 'stone', [0, -0.62, 0]));
    // Dark recessed socket indicator at top of stone plinth
    for (const sx of [-1, 1]) {
      plinthGrp.add(makeMesh(new T.BoxGeometry(0.24, 0.08, 0.72), 'stone', [sx * 0.26, -0.40, 0]));
      plinthGrp.add(makeMesh(new T.BoxGeometry(0.28, 0.08, 0.22), 'stone', [0, -0.40, sx * 0.25]));
    }
    addJointMember(plinthGrp, [0, 0, 0], [0, -0.52, 0], 1, '覆盆石柱础 · 浮放浅窝');

    const footColGrp = new T.Group();
    footColGrp.userData.seismicRocking = true;
    footColGrp.add(makeMesh(new T.CylinderGeometry(0.54, 0.58, 1.95, 28), 'cinnabar', [0, 0.62, 0]));
    // Short central Guanjiao tenon (管脚榫) protruding beneath column foot!
    footColGrp.add(makeMesh(new T.BoxGeometry(0.26, 0.32, 0.26), 'gold-accent', [0, -0.50, 0]));
    addJointMember(footColGrp, [0, 0, 0], [0, 1.48, 0], 2, '檐柱管脚榫 · 摇摆耗能柱根', true);
  }

  // Load/Tension vector curve across the joint
  const loadCurves = [
    new T.CatmullRomCurve3([
      new T.Vector3(0, 1.65, 0),
      new T.Vector3(0, 0.15, 0),
      new T.Vector3(0, -1.15, 0),
    ]),
  ];

  return {
    type: 'joint',
    variant: validVariant,
    root,
    parts,
    loadCurves,
    snowCapMeshes,
  };
}
