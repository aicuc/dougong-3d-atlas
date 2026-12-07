/**
 * Self-contained Web Component `<dougong-3d-atlas>` built on Three.js.
 * Drop into plain HTML, React, Vue, Svelte, Astro, or Next.js with zero external dependencies.
 *
 * Attributes:
 *   assembly="dougong|roof|joint"
 *   component="DG-XIAANG-1|DG-LUDOU|RF-WUDIAN|RB-XINGSHI|MT-YANWEI..."
 *   material="timber|palace|ink-line|load-xray"
 *   view="iso|worm|front|side|top"
 *   explode="0..1" (or "0..100")
 *   snow="true|false"
 *   labels="true|false"
 *   lines="true|false"
 *   auto-rotate="true|false"
 *   controls="true|false"
 */
import {
  mountDougongAtlas,
  MATERIAL_MODES,
  ASSEMBLY_MODES,
  CAMERA_VIEWS,
} from '../scene/dougong-scene.js';
import { atlasItems } from '../data/index.js';

const VIEWER_STYLES = `
:host {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 460px;
  border-radius: 14px;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 44%, #2a1d15 0%, #160f0b 68%, #0d0806 100%);
  color: #efe4d0;
  font-family: "PingFang SC", "Noto Sans SC", -apple-system, sans-serif;
}
.stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: inherit;
  transition: background 0.3s ease;
}
.stage[data-shader="ink-line"] {
  background: radial-gradient(ellipse at 50% 45%, #efe3cc 0%, #dccaa9 70%, #bfa983 100%);
}
.stage[data-shader="load-xray"] {
  background: radial-gradient(ellipse at 50% 45%, #162426 0%, #0d1416 70%, #070a0c 100%);
}
#canvas, #leaderLines, #labels {
  position: absolute;
  inset: 0;
}
#canvas canvas {
  display: block;
  width: 100%;
  height: 100%;
}
#leaderLines {
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}
#labels {
  pointer-events: none;
  z-index: 3;
}
.leader-path {
  fill: none;
  stroke: rgba(223, 177, 96, 0.42);
  stroke-width: 1.1;
}
.leader-path.selected { stroke: #f6cd7b; stroke-width: 1.65; }
.stage[data-shader="ink-line"] .leader-path { stroke: rgba(45, 31, 20, 0.5); }
.stage[data-shader="ink-line"] .leader-path.selected { stroke: #c83e2b; }
.leader-dot { fill: #dfb160; }
.leader-dot.selected { fill: #fff3d1; stroke: #c83e2b; stroke-width: 1.5; }
.pin-label {
  position: absolute;
  pointer-events: auto;
  white-space: nowrap;
  border: 1px solid rgba(223, 177, 96, 0.34);
  background: rgba(22, 15, 11, 0.86);
  backdrop-filter: blur(8px);
  color: #f3ead8;
  border-radius: 6px;
  padding: 2.5px 7px;
  font-size: 10.5px;
  cursor: pointer;
  transform: translate(0, -50%);
}
.pin-label[data-align="left"] { transform: translate(-100%, -50%); }
.pin-label[hidden], .hover-tip[hidden], .hud-bar[hidden] { display: none !important; }
.pin-label small { margin-left: 5px; color: #dfb160; font-size: 9px; }
.pin-label.selected {
  background: rgba(168, 48, 32, 0.9);
  border-color: #f4cc80;
  color: #fff;
}
.stage[data-shader="ink-line"] .pin-label {
  background: rgba(247, 239, 224, 0.92);
  border-color: rgba(58, 40, 26, 0.45);
  color: #241911;
}
.hover-tip {
  position: absolute;
  z-index: 8;
  pointer-events: none;
  transform: translate(-50%, calc(-100% - 12px));
  background: rgba(20, 14, 10, 0.94);
  border: 1px solid #dfb160;
  border-radius: 7px;
  padding: 5px 9px;
  font-size: 11.5px;
  color: #f3ead8;
  white-space: nowrap;
}
.hover-tip small { margin-left: 5px; color: #dfb160; }
.hover-tip .hover-sub { margin-top: 2px; font-size: 10px; color: #9ad4c7; }
.hud-bar {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 10px;
  z-index: 6;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
.hud-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(20, 14, 11, 0.86);
  border: 1px solid rgba(223, 177, 96, 0.28);
  backdrop-filter: blur(10px);
  pointer-events: auto;
}
.hud-btn {
  border: 1px solid transparent;
  background: transparent;
  color: #b7a58e;
  border-radius: 999px;
  padding: 3px 8px;
  font-size: 11px;
  cursor: pointer;
}
.hud-btn:hover { color: #fff; }
.hud-btn.active {
  color: #f4cc80;
  background: rgba(223, 177, 96, 0.16);
  border-color: rgba(223, 177, 96, 0.5);
}
.hud-range {
  width: 90px;
  accent-color: #c83e2b;
  cursor: pointer;
}
.hud-pct {
  font-size: 10.5px;
  color: #f4cc80;
  min-width: 30px;
}
`;

function parseExplodeAttr(raw, fallback = 0.28) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return num > 1 ? Math.min(1, Math.max(0, num / 100)) : Math.min(1, Math.max(0, num));
}

const BaseHTMLElement = typeof globalThis.HTMLElement === 'function' ? globalThis.HTMLElement : class {};

export class Dougong3DAtlasElement extends BaseHTMLElement {
  static get observedAttributes() {
    return [
      'assembly',
      'component',
      'material',
      'view',
      'explode',
      'seismic',
      'roof-load',
      'snow',
      'lang',
      'labels',
      'lines',
      'auto-rotate',
      'controls',
    ];
  }

  constructor() {
    super();
    this._atlas = null;
    this._syncing = false;
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>${VIEWER_STYLES}</style>
        <div id="stageWrap" class="stage">
          <div id="canvas"></div>
          <svg id="leaderLines" aria-hidden="true"></svg>
          <div id="labels"></div>
          <div id="hoverTip" class="hover-tip" hidden></div>
          <div id="hudBar" class="hud-bar">
            <div class="hud-group" role="group" aria-label="木构总成">
              <button class="hud-btn" data-asm="dougong" type="button">斗拱</button>
              <button class="hud-btn" data-asm="roof" type="button">屋顶</button>
              <button class="hud-btn" data-asm="joint" type="button">榫卯</button>
            </div>
            <div class="hud-group" role="group" aria-label="爆炸拆解">
              <span style="font-size:10.5px;color:#efe4d0">拆解</span>
              <input id="hudExplode" class="hud-range" type="range" min="0" max="100" value="28">
              <span id="hudPct" class="hud-pct">28%</span>
            </div>
            <div class="hud-group" role="group" aria-label="渲染模式">
              <button class="hud-btn" data-mat="timber" type="button">楠木</button>
              <button class="hud-btn" data-mat="palace" type="button">琉璃</button>
              <button class="hud-btn" data-mat="ink-line" type="button">墨线</button>
              <button class="hud-btn" data-mat="load-xray" type="button">力学</button>
            </div>
          </div>
        </div>
      `;
    }
    if (!this._atlas) this._mount();
  }

  disconnectedCallback() {
    this._atlas?.destroy();
    this._atlas = null;
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (!this._atlas || this._syncing) return;
    if (name === 'assembly' && ASSEMBLY_MODES.includes(newVal)) this._atlas.setAssembly(newVal);
    else if (name === 'component' && newVal) this._atlas.selectComponent(newVal, { focus: true });
    else if (name === 'material' && MATERIAL_MODES.includes(newVal)) this._atlas.setMaterialMode(newVal);
    else if (name === 'view' && CAMERA_VIEWS.includes(newVal)) this._atlas.setView(newVal);
    else if (name === 'explode') this._atlas.setExplode(parseExplodeAttr(newVal, 0.28));
    else if (name === 'seismic') this._atlas.setSeismicMagnitude(Number(newVal) || 0);
    else if (name === 'roof-load') this._atlas.setRoofLoad(Number(newVal) || 1);
    else if (name === 'snow') this._atlas.setSnowEnabled(newVal === 'true' || newVal === '');
    else if (name === 'lang') {
      this._atlas.setLanguage(newVal === 'en' ? 'en' : 'zh');
      this._syncHudLabels();
    }
    else if (name === 'labels') this._atlas.setShowLabels(newVal !== 'false');
    else if (name === 'lines') this._atlas.setShowLines(newVal !== 'false');
    else if (name === 'auto-rotate') this._atlas.setAutoRotate(newVal === 'true' || newVal === '');
    else if (name === 'controls') this._syncHudVisibility();
  }

  _syncHudVisibility() {
    const hud = this.shadowRoot?.getElementById('hudBar');
    if (hud) hud.hidden = this.getAttribute('controls') === 'false';
  }

  _syncHudLabels() {
    if (!this.shadowRoot) return;
    const isEn = this.getAttribute('lang') === 'en';
    const mapAsm = isEn ? { dougong: 'Dougong', roof: 'Roofs', joint: 'Joinery' } : { dougong: '斗拱', roof: '屋顶', joint: '榫卯' };
    const mapMat = isEn
      ? { timber: 'Timber', palace: 'Glaze', 'ink-line': 'Ink', 'load-xray': 'X-Ray' }
      : { timber: '楠木', palace: '琉璃', 'ink-line': '墨线', 'load-xray': '力学' };
    this.shadowRoot.querySelectorAll('[data-asm]').forEach((b) => {
      b.textContent = mapAsm[b.dataset.asm] || b.dataset.asm;
    });
    this.shadowRoot.querySelectorAll('[data-mat]').forEach((b) => {
      b.textContent = mapMat[b.dataset.mat] || b.dataset.mat;
    });
  }

  _mount() {
    const q = (id) => this.shadowRoot.getElementById(id);
    const initExplode = parseExplodeAttr(this.getAttribute('explode'), 0.28);
    const stageWrap = q('stageWrap');
    const explodeInput = q('hudExplode');
    const explodePct = q('hudPct');

    this._syncHudVisibility();
    this._syncHudLabels();
    this._atlas = mountDougongAtlas(q('canvas'), {
      assembly: this.getAttribute('assembly') || 'dougong',
      componentId: this.getAttribute('component') || 'DG-XIAANG-1',
      material: this.getAttribute('material') || 'timber',
      view: this.getAttribute('view') || 'iso',
      explode: initExplode,
      seismic: Number(this.getAttribute('seismic')) || 0,
      roofLoad: Number(this.getAttribute('roof-load')) || 1,
      lang: this.getAttribute('lang') === 'en' ? 'en' : 'zh',
      snow: this.getAttribute('snow') === 'true' || this.getAttribute('snow') === '',
      showLabels: this.getAttribute('labels') !== 'false',
      showLines: this.getAttribute('lines') !== 'false',
      autoRotate: this.getAttribute('auto-rotate') === 'true' || this.getAttribute('auto-rotate') === '',
      overlays: {
        leaderSvgEl: q('leaderLines'),
        labelsEl: q('labels'),
        hoverTipEl: q('hoverTip'),
      },
      onSelect: (item) => {
        this._syncing = true;
        this.setAttribute('component', item.id);
        this.setAttribute('assembly', this._atlas?.getAssembly() || item.assembly);
        this._syncing = false;
        this.dispatchEvent(new CustomEvent('componentselect', { detail: item, bubbles: true, composed: true }));
      },
      onAssemblyChange: ({ assembly }) => {
        this.shadowRoot.querySelectorAll('[data-asm]').forEach((b) => {
          b.classList.toggle('active', b.dataset.asm === assembly);
        });
      },
      onMaterialChange: (mode) => {
        stageWrap.dataset.shader = mode;
        this.shadowRoot.querySelectorAll('[data-mat]').forEach((b) => {
          b.classList.toggle('active', b.dataset.mat === mode);
        });
      },
      onExplodeChange: (val) => {
        const pct = Math.round(val * 100);
        explodeInput.value = String(pct);
        explodePct.textContent = `${pct}%`;
        this.dispatchEvent(new CustomEvent('explodechange', { detail: { explode: val }, bubbles: true, composed: true }));
      },
    });

    explodeInput.value = String(Math.round(initExplode * 100));
    explodePct.textContent = `${Math.round(initExplode * 100)}%`;
    explodeInput.oninput = () => {
      this.setExplode((Number(explodeInput.value) || 0) / 100);
    };

    this.shadowRoot.querySelectorAll('[data-asm]').forEach((b) => {
      b.onclick = () => this.setAssembly(b.dataset.asm);
    });
    this.shadowRoot.querySelectorAll('[data-mat]').forEach((b) => {
      b.onclick = () => this.setMaterial(b.dataset.mat);
    });

    this.dispatchEvent(
      new CustomEvent('ready', {
        detail: { itemCount: atlasItems.length },
        bubbles: true,
        composed: true,
      })
    );
  }

  selectComponent(idOrQuery, focus = true) {
    return this._atlas?.selectComponent(idOrQuery, { focus }) || null;
  }

  setAssembly(mode, subVariant = null) {
    this._atlas?.setAssembly(mode, subVariant);
  }

  setMaterial(mode) {
    this._atlas?.setMaterialMode(mode);
  }

  setExplode(ratio) {
    this._atlas?.setExplode(parseExplodeAttr(ratio, 0));
  }

  setSeismic(magnitude) {
    this._atlas?.setSeismicMagnitude(magnitude);
  }

  setRoofLoad(multiplier) {
    this._atlas?.setRoofLoad(multiplier);
  }

  startSnapBuild() {
    return this._atlas?.startSnapBuild() || null;
  }

  stopSnapBuild() {
    this._atlas?.stopSnapBuild();
  }

  setSnow(enabled) {
    this._atlas?.setSnowEnabled(enabled);
  }

  setLanguage(lang) {
    this.setAttribute('lang', lang === 'en' ? 'en' : 'zh');
  }

  playBuild() {
    this._atlas?.startAssemblyPlay();
  }

  stopBuild() {
    this._atlas?.stopAssemblyPlay();
  }

  setView(view) {
    this._atlas?.setView(view);
  }

  focusPart() {
    this._atlas?.focusSelectedPart();
  }
}

export function registerDougongViewer(tagName = 'dougong-3d-atlas') {
  if (typeof globalThis.customElements !== 'undefined' && !globalThis.customElements.get(tagName)) {
    globalThis.customElements.define(tagName, Dougong3DAtlasElement);
  }
  return tagName;
}

registerDougongViewer();
