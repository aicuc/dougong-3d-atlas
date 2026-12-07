/**
 * Public entry point for `guangou-dougong-3d-atlas`.
 * Combines pure Song《营造法式》& Qing architectural data helpers,
 * procedural 3D timber geometry builders, the interactive Three.js stage engine,
 * and the `<dougong-3d-atlas>` Custom Element.
 */
export * from '../data/index.js';
export {
  buildDougongAssembly,
  buildRoofAssembly,
  buildJointAssembly,
  ROOF_VARIANTS,
  JOINT_VARIANTS,
} from '../scene/timber-assemblies.js';
export {
  mountDougongAtlas,
  MATERIAL_MODES,
  ASSEMBLY_MODES,
  CAMERA_VIEWS,
} from '../scene/dougong-scene.js';
export { createTimberAudio } from '../scene/timber-audio.js';
export { Dougong3DAtlasElement, registerDougongViewer } from './dougong-viewer.js';
