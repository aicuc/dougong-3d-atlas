/**
 * Zero-dependency Wavefront OBJ exporter for GuanGou (观构) 3D timber atlas.
 *
 * Hand-written serializer (no external dependencies):
 *  - calls `root.updateMatrixWorld(true)` first so every mesh's world transform is baked in
 *  - writes `v` positions, `vn` normals and triangle `f` faces
 *  - OBJ vertex/normal indices are 1-based and cumulative across the whole file
 *  - supports both indexed and non-indexed THREE.BufferGeometry
 *  - emits one `o <partId>` object group per architectural component so slicers
 *    (Bambu Studio / PrusaSlicer / Cura) can split the assembly into printable parts
 */
import * as THREE from '../vendor/three.module.js';

const NUMBER_DECIMALS = 5;

function formatNumber(value) {
  if (!Number.isFinite(value)) return '0';
  const rounded = Number(value.toFixed(NUMBER_DECIMALS));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function resolvePartName(container, options) {
  if (container.userData && container.userData.partId) return String(container.userData.partId);
  if (container.name) return container.name;
  return `${String(options.assembly || 'assembly').toUpperCase()}-BASE`;
}

function topContainerOf(mesh, root) {
  if (mesh === root) return root;
  let node = mesh;
  while (node.parent && node.parent !== root) node = node.parent;
  return node;
}

function isSkippableMesh(mesh) {
  return Boolean(mesh.userData && mesh.userData.isSnowCap);
}

/**
 * Serialize a THREE.Object3D subtree into Wavefront OBJ text.
 *
 * @param {THREE.Object3D} root Subtree to export (e.g. the active assembly root).
 * @param {{ assembly?: string, skipMesh?: (mesh: THREE.Mesh) => boolean }} [options]
 * @returns {string} Wavefront OBJ text
 */
export function exportMeshesToOBJ(root, options = {}) {
  if (!root || typeof root.traverse !== 'function') {
    throw new TypeError('exportMeshesToOBJ(root) expects a THREE.Object3D instance or subtree root.');
  }

  const skipMesh = typeof options.skipMesh === 'function' ? options.skipMesh : isSkippableMesh;

  // Bake every mesh's world transform into its vertex data before reading it.
  root.updateMatrixWorld(true);

  // Group meshes by their top-level container (one container per architectural component).
  const containers = new Map();
  root.traverse((node) => {
    if (!node.isMesh || !node.geometry) return;
    if (skipMesh(node)) return;
    const container = topContainerOf(node, root);
    if (!containers.has(container)) containers.set(container, []);
    containers.get(container).push(node);
  });

  // Joint assemblies reuse one itemId for all sub-members, so de-dupe names with a suffix.
  const groups = [];
  const nameCounts = new Map();
  for (const [container, meshes] of containers) {
    const baseName = resolvePartName(container, options).replace(/\s+/g, '_');
    nameCounts.set(baseName, (nameCounts.get(baseName) || 0) + 1);
    groups.push({ baseName, meshes });
  }
  const nameSeen = new Map();
  for (const group of groups) {
    const seen = (nameSeen.get(group.baseName) || 0) + 1;
    nameSeen.set(group.baseName, seen);
    group.name = nameCounts.get(group.baseName) > 1 && seen > 1 ? `${group.baseName}-${seen}` : group.baseName;
  }

  const lines = [];
  let vertexCount = 0;
  let normalCount = 0;
  let faceCount = 0;

  for (const group of groups) {
    lines.push(`o ${group.name}`);

    for (const mesh of group.meshes) {
      const geometry = mesh.geometry;
      const position = geometry.attributes && geometry.attributes.position;
      if (!position || position.count === 0) continue;

      let normal = geometry.attributes.normal || null;
      if (!normal) {
        geometry.computeVertexNormals();
        normal = geometry.attributes.normal || null;
      }

      const normalMatrix = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
      const vec = new THREE.Vector3();

      const baseVertex = vertexCount;
      for (let i = 0; i < position.count; i += 1) {
        vec.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
        lines.push(`v ${formatNumber(vec.x)} ${formatNumber(vec.y)} ${formatNumber(vec.z)}`);
      }
      vertexCount += position.count;

      const hasNormal = Boolean(normal && normal.count === position.count);
      const baseNormal = normalCount;
      if (hasNormal) {
        for (let i = 0; i < normal.count; i += 1) {
          vec.fromBufferAttribute(normal, i).applyMatrix3(normalMatrix).normalize();
          lines.push(`vn ${formatNumber(vec.x)} ${formatNumber(vec.y)} ${formatNumber(vec.z)}`);
        }
        normalCount += normal.count;
      }

      const index = geometry.index;
      const triangleCount = index ? Math.floor(index.count / 3) : Math.floor(position.count / 3);
      for (let t = 0; t < triangleCount; t += 1) {
        const ia = index ? index.getX(t * 3) : t * 3;
        const ib = index ? index.getX(t * 3 + 1) : t * 3 + 1;
        const ic = index ? index.getX(t * 3 + 2) : t * 3 + 2;
        const a = baseVertex + ia + 1;
        const b = baseVertex + ib + 1;
        const c = baseVertex + ic + 1;
        if (hasNormal) {
          lines.push(
            `f ${a}//${baseNormal + ia + 1} ${b}//${baseNormal + ib + 1} ${c}//${baseNormal + ic + 1}`
          );
        } else {
          lines.push(`f ${a} ${b} ${c}`);
        }
        faceCount += 1;
      }
    }
  }

  const header = [
    '# GuanGou (观构) 3D Ancient Timber Atlas — Wavefront OBJ export',
    `# Assembly: ${options.assembly || 'assembly'} | Parts: ${groups.length} | Vertices: ${vertexCount} | Normals: ${normalCount} | Faces: ${faceCount}`,
    '# Serialized by guangou-dougong-3d-atlas zero-dependency OBJ exporter',
  ];
  if (options.header) header.unshift(String(options.header));

  return `${header.join('\n')}\n${lines.join('\n')}\n`;
}
