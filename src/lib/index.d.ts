export type TimberMaterialMode = 'timber' | 'palace' | 'ink-line' | 'load-xray';
export type TimberAssemblyMode = 'dougong' | 'roof' | 'joint';
export type TimberCameraView = 'iso' | 'worm' | 'front' | 'side' | 'top';
export type AtlasCategoryId = 'dougong' | 'roof' | 'beast' | 'joint' | 'landmark';
export type AtlasLanguage = 'zh' | 'en';

export interface AtlasCategory {
  id: AtlasCategoryId;
  name: string;
  enName: string;
  badge: string;
  color: string;
  assembly: TimberAssemblyMode;
  summary: string;
}

export interface AtlasComponentItem {
  id: string;
  name: string;
  enName: string;
  pinyin: string;
  category: AtlasCategoryId;
  assembly: TimberAssemblyMode;
  subVariant: string;
  preferredMaterial?: TimberMaterialMode;
  linkedPartId?: string;
  buildOrder: number;
  tierLabel: string;
  songTerm: string;
  qingTerm: string;
  caiFenSpec: string;
  pos: [number, number, number];
  explodeVec: [number, number, number];
  mechanicsRole: string;
  mortiseDetail: string;
  spottingTip: string;
  dynastyNote: string;
  keywords: string[];
}

export interface SongQingGlossaryEntry {
  aspect: string;
  song: string;
  qing: string;
  insight: string;
}

export interface CaiFenGrade {
  grade: string;
  ratio: string;
  usage: string;
  fenNote: string;
}

export interface FieldQaPreset {
  id: string;
  question: string;
  shortLabel: string;
  targetId: string;
  assembly: TimberAssemblyMode;
  answer: string;
}

export interface DougongSceneOptions {
  assembly?: TimberAssemblyMode;
  roofVariant?: string;
  jointVariant?: string;
  componentId?: string;
  material?: TimberMaterialMode;
  view?: TimberCameraView;
  explode?: number;
  seismic?: number;
  roofLoad?: number;
  muted?: boolean;
  snow?: boolean;
  lang?: AtlasLanguage;
  showLabels?: boolean;
  showLines?: boolean;
  showLoadFlow?: boolean;
  autoRotate?: boolean;
  focusOnInit?: boolean;
  onSelect?: (item: AtlasComponentItem, meta: { assembly: TimberAssemblyMode; roofVariant: string; jointVariant: string }) => void;
  onHover?: (item: AtlasComponentItem | null) => void;
  onAssemblyChange?: (info: { assembly: TimberAssemblyMode; roofVariant: string; jointVariant: string; partCount: number }) => void;
  onMaterialChange?: (mode: TimberMaterialMode) => void;
  onViewChange?: (view: TimberCameraView) => void;
  onExplodeChange?: (explode: number) => void;
  onSeismicChange?: (magnitude: number) => void;
  onRoofLoadChange?: (loadMultiplier: number) => void;
  onSnapBuildChange?: (status: { active: boolean; completed?: boolean; wrongOrder?: boolean; step?: number; total?: number; targetName?: string }) => void;
  onSnowChange?: (snow: boolean) => void;
  onBuildStep?: (status: { active: boolean; step?: number; total?: number; part?: AtlasComponentItem | null; subLabel?: string | null }) => void;
  onQuizAttempt?: (result: { correct: boolean; clickedId: string; clickedItem: AtlasComponentItem | null; targetId: string; targetItem: AtlasComponentItem | null }) => void;
  onError?: (error: unknown) => void;
}

export interface DougongSceneHandle {
  selectComponent(idOrQuery: string, options?: { focus?: boolean }): AtlasComponentItem | null;
  setAssembly(mode: TimberAssemblyMode, subVariant?: string | null): void;
  setRoofVariant(variant: string): void;
  setJointVariant(variant: string): void;
  setMaterialMode(mode: TimberMaterialMode): void;
  setView(view: TimberCameraView): void;
  focusSelectedPart(): void;
  setExplode(ratio: number, options?: { immediate?: boolean }): void;
  getExplode(): number;
  setSnowEnabled(enabled: boolean): void;
  isSnowEnabled(): boolean;
  setShowLabels(enabled: boolean): void;
  setShowLines(enabled: boolean): void;
  setShowLoadFlow(enabled: boolean): void;
  setAutoRotate(enabled: boolean): void;
  startAssemblyPlay(): void;
  stopAssemblyPlay(): void;
  isAssemblyPlaying(): boolean;
  startSnapBuild(): { active: boolean; completed: boolean; step: number; total: number; targetName: string } | null;
  stopSnapBuild(): void;
  isSnapBuildActive(): boolean;
  setSeismicMagnitude(magnitude: number): void;
  getSeismicMagnitude(): number;
  setRoofLoad(multiplier: number): void;
  getRoofLoad(): number;
  setAudioMuted(muted: boolean): boolean;
  isAudioMuted(): boolean;
  startQuizQuestion(targetId: string): AtlasComponentItem | null;
  clearQuiz(): void;
  isQuizActive(): boolean;
  zoom(factor?: number): void;
  getSelected(): AtlasComponentItem | null;
  getAssembly(): TimberAssemblyMode;
  getMaterialMode(): TimberMaterialMode;
  getLanguage(): AtlasLanguage;
  setLanguage(lang: AtlasLanguage): void;
  renderFrameToCanvas(): HTMLCanvasElement | null;
  destroy(): void;
}

export const categories: AtlasCategory[];
export const caiFenGrades: CaiFenGrade[];
export const dougongParts: AtlasComponentItem[];
export const roofItems: AtlasComponentItem[];
export const ridgeBeasts: AtlasComponentItem[];
export const mortiseJoints: AtlasComponentItem[];
export const landmarks: AtlasComponentItem[];
export const songQingGlossary: SongQingGlossaryEntry[];
export const fieldQaPresets: FieldQaPreset[];
export const atlasItems: AtlasComponentItem[];
export const itemsById: Record<string, AtlasComponentItem>;

export function getComponent(idOrQuery: string): AtlasComponentItem | null;
export function matchAtlasItemRank(item: AtlasComponentItem, rawQuery: string): 0 | 1 | 2;
export function searchAtlas(
  query?: string,
  options?: { category?: string; assembly?: string; favoritesSet?: Set<string> | null }
): AtlasComponentItem[];
export function getSongQingMapping(termOrId: string): Record<string, string> | SongQingGlossaryEntry | null;
export function getAssemblyItems(assemblyName?: TimberAssemblyMode, options?: { includeLandmarks?: boolean }): AtlasComponentItem[];
export function getQuizPool(assemblyName?: string, lang?: AtlasLanguage): Array<{ id: string; name: string; assembly: TimberAssemblyMode; subVariant: string; prompt: string; hint: string }>;
export function localizeItem(item: AtlasComponentItem, lang?: AtlasLanguage): AtlasComponentItem & { displayName?: string; displaySub?: string };
export function getVisualMetrics(item: AtlasComponentItem, lang?: AtlasLanguage): {
  takeaway: string;
  chips: Array<{ label: string; value: string }>;
  bars: Array<{ label: string; pct: number }>;
} | null;

export function mountDougongAtlas(container: HTMLElement, options?: DougongSceneOptions): DougongSceneHandle;

export class Dougong3DAtlasElement extends HTMLElement {
  selectComponent(idOrQuery: string, focus?: boolean): AtlasComponentItem | null;
  setAssembly(mode: TimberAssemblyMode, subVariant?: string | null): void;
  setMaterial(mode: TimberMaterialMode): void;
  setExplode(ratio: number): void;
  setSeismic(magnitude: number): void;
  setRoofLoad(multiplier: number): void;
  startSnapBuild(): unknown;
  stopSnapBuild(): void;
  setSnow(enabled: boolean): void;
  setLanguage(lang: AtlasLanguage): void;
  playBuild(): void;
  stopBuild(): void;
  setView(view: TimberCameraView): void;
  focusPart(): void;
}

export function registerDougongViewer(tagName?: string): string;
