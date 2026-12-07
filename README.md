<div align="center">

# 观构 GuanGou · 3D 东方古建木构「斗拱 · 榫卯 · 屋顶规制」爆炸拆解图谱
### GuanGou — Interactive 3D Chinese Ancient Timber Architecture, Dougong Bracket & Mortise-Tenon Exploded Atlas

[**🇺🇸 English Documentation**](./README.en.md) · [**🇨🇳 简体中文文档**](./README.md) · [**🌐 在线 3D 交互展厅 (Live Demo)**](https://aicuc.github.io/dougong-3d-atlas/) · [**🧩 Web Component 嵌入示例**](https://aicuc.github.io/dougong-3d-atlas/examples/embed-demo.html)

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-aicuc.github.io-c83e2b?style=for-the-badge)](https://aicuc.github.io/dougong-3d-atlas/)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/dougong-3d-atlas?style=for-the-badge&logo=github&color=dfb160)](https://github.com/aicuc/dougong-3d-atlas/stargazers)
[![Web Component](https://img.shields.io/badge/Web_Component-%3Cdougong--3d--atlas%3E-6ca89a?style=for-the-badge&logo=threedotjs&logoColor=white)](./examples/embed-demo.html)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/dougong-3d-atlas/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/dougong-3d-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-f3ead8?style=for-the-badge)](./LICENSE)

**以北宋李诫《营造法式》(1103 AD) 与清工部《工程做法则例》(1734 AD) 为学术蓝本，零外部运行时依赖的 Three.js WebGL 三维木构拆解图谱与可安装 `<dougong-3d-atlas>` 组件库**  
*Zero-runtime-dependency Three.js 3D interactive exploded atlas of nail-free Chinese timber brackets (Dougong), mortise-tenon joinery (Sunmao), and imperial roofs — with live EN/ZH i18n (`?lang=en`), studio poster export, and reusable Web Component.*

</div>

---

## 📸 实机 3D 渲染预览 · Live WebGL Preview

![观构 GuanGou 3D 斗拱爆炸拆解、瑞雪落檐与宋清规制卷宗实机预览](./assets/preview.png)

> 💡 **直达体验链接**：  
> - 🇨🇳 中文半剖落雪模式：[`https://aicuc.github.io/dougong-3d-atlas/?explode=45&snow=true`](https://aicuc.github.io/dougong-3d-atlas/?explode=45&snow=true)  
> - 🇺🇸 English Joinery View (`?lang=en`)：[`https://aicuc.github.io/dougong-3d-atlas/?lang=en&explode=45`](https://aicuc.github.io/dougong-3d-atlas/?lang=en&explode=45)

---

## 🏯 为什么做「观构 GuanGou」？

每逢 `#今年雪落故宫终于来了#`、`#大同古城落雪氛围感拉满#`、`#山西古建后劲太大了#` 刷屏，无数游客站在五台山佛光寺、应县木塔、太原晋祠、大同善化寺/华严寺与北京故宫太和殿飞檐下仰头惊叹——却苦于没有直观工具看懂层叠交错的木块与神兽：

1. **不用一根铁钉、不施一滴胶水**，数百吨琉璃瓦屋盖如何靠木块层层咬合挑出 4 米深檐、硬扛 8 级强震千年不倒？
2. 什么是 **「下昂」**？为什么它是 1000 年前的 **斜向跷跷板大杠杆**？
3. 怎么 **3 秒一眼分清唐辽宋真古建与明清重修古建**？重檐庑殿顶和九脊歇山顶怎么一眼辨认？
4. 故宫屋脊神兽为何按单数排队？唯太和殿独有的第十兽 **「行什」** 底下藏着什么防水防雷机关？

---

## ✨ v1.2.0 旗舰交互特性 · Interactive Sandbox Features

- 🌋 **3D 强震摇晃实验台 (`0.0 静止 → 8.5级巨震` + 程序化木构摩擦音效)**：实时振动柱础地基，直观对比 `🔩 铁钉刚接 (>6.8级剪切折断)` 与 `🪵 管脚榫浮放摇摆 + 万千斗拱摩擦阻尼 (吸收 80%+ 震波自复位)`！
- ⚖️ **屋顶覆雪千钧荷载滑块 (`1.0x → 3.0x`)**：拖动暴雪压重，亲眼观察 `下昂` 跷跷板大杠杆绕 `华栱` 支点弹性偏转、金色传力脉冲加粗加速涌入 `栌斗` 与 `檐柱`。
- 🧩 **5 步亲手拼装模式 (`Snap-Build Joinery Game`)**：炸开核心五层（`栌斗 → 华栱 → 交互斗 → 双下昂 → 橑檐槫`），按自下而上承重顺序点击悬浮木件，伴随 Web Audio 合成的厚重楠木 `咔哒` 落榫声拍入卯槽！
- ⇄ **极简低文字视觉卡片 + 一键沉浸全舞台 (`收起侧栏`)**：以 **3 格核心参数芯片 + 唐宋 vs 明清比例进度条 + 1 句识构闪电标签** 取代冗长段落（深层《营造法式》考据折叠于 `<details>` 抽屉）。

- 🪵 **三大可切换 3D 精密木构总成 (`src/scene/`)**：
  1. **五铺作双抄双下昂斗拱总成 (`dougong`)**：精雕 `檐柱卷杀` → `栌斗(十字卯口·内凹斗欹)` → `第一/二跳华栱` → `泥道栱/瓜子栱/慢栱` → `交互斗/散斗/齐心斗(带暗销)` → `双下昂(批竹昂嘴杠杆 + 草栿配重)` → `蚂蚱耍头` → `令栱 & 替木` → `橑檐槫与圆檐椽/方飞椽瓦口` 共 **16 层咬合木件**。
  2. **五大屋顶规制与屋脊十神兽 (`roof`)**：实时切换 `重檐庑殿顶`、`九脊歇山顶`、`悬山顶`、`硬山顶`、`攒尖顶`，爆炸拆解揭开瓦下 **宋代「举折」凹曲梁架**、山面 **博风板悬鱼**，及可逐尊点击的 **正脊鸱吻 + 骑凤仙人 + 十走兽（含孤例行什）**。
  3. **经典榫卯咬合实验室 (`joint`)**：微距工作台拆解 `燕尾榫`、`粽角榫`、`透榫与楔钉榫`、`抱肩榫`、`穿带榫`、`管脚榫与柱础摇摆隔震`。
- 💥 **`0%–100%` 爆炸拆解滑块 & `▶ 逐层营造演示`**：沿真实榫卯插拔向量平滑拆解并绘制金色虚线卯口导引线；支持自下而上逐层落榫拼装播报。
- 🎨 **四维营造渲染模式 + `❄️ 瑞雪落檐`**：`楠木原构 (timber)`、`琉璃宫檐 (palace)`、`营造墨线 (ink-line 宋代雕版宣纸蓝图)`、`力学透视 (load-xray 重力与地震流向脉冲)` 一键切换，搭配 3D 飘雪与覆雪飞檐。
- 🌐 **中英双语实时互译 (`?lang=en` / `?lang=zh`)**：全站 UI、3D 引线标签、现场热搜速答、48 项构件力学与识构口诀原生中英双语。
- 📸 **一键导出 2x 宣纸/大漆古建海报 (`PNG`) & 零代码贡献向导 (`➕ 贡献构件`)**：内置海报合成器与社区榫卯/古建 JSON 生成器，一键复制、Fork 编辑或生成预填 GitHub Issue。

---

## 🍴 为什么值得 Fork 本项目？（5 分钟扩展全球木构体系！）

`dougong-3d-atlas` 采用纯粹的模块化三维参数几何 (`src/scene/timber-assemblies.js`) 与零耦合 JSON/ESModule 数据集 (`src/data/`)，非常适合木工爱好者、建筑系师生与图形学开发者直接 Fork 改造：

1. **新增日本传统木构继手 / 仕口 (Japanese Kigumi Joinery)**：在 `src/data/roofs-joints-landmarks.js` 与 `buildJointAssembly()` 中用 20 行 `ExtrudeGeometry` 即可加入 **金轮继 (`Kanawa-Tsugi`)**、**追挂大栓继 (`Okkake-Daisen-Tsugi`)** 或 **大阪城千鸟破风**！
2. **新增欧洲中世纪木桁架 (European Hammerbeam & Timber Framing)**：对比东方抬梁/穿斗式与威斯敏斯特大厅式悬臂锤梁屋架 (`Hammerbeam Roof`) 的传力差异。
3. **共建中国古建数字巡礼地图**：无需写一行 3D 代码——直接点击应用顶部 **`➕ 贡献构件`** 填写新古建地标（如万荣飞云楼、正定隆兴寺摩尼殿、宁波保国寺），一键提交 PR！

👉 详见 **[CONTRIBUTING.md](./CONTRIBUTING.md)**。

---

## 🧩 作为 Web Component 或数据包安装使用

```bash
# 直接从 GitHub 或 npm 安装（零外部运行时依赖）
npm install github:aicuc/dougong-3d-atlas
# 或发布后：npm install guangou-dougong-3d-atlas
```

### 1. 嵌入 `<dougong-3d-atlas>` 自定义元素（支持 HTML / React / Vue / Svelte / Astro）

```html
<script type="module">
  import 'guangou-dougong-3d-atlas/viewer';
</script>

<dougong-3d-atlas
  assembly="dougong"
  component="DG-XIAANG-1"
  material="timber"
  explode="0.45"
  lang="zh"
  snow="true"
  controls="true"
  style="width: 100%; height: 640px;"
></dougong-3d-atlas>
```

### 2. 调用纯 JS 宋清古建数据 SDK（Node.js / Edge / 浏览器通用）

```js
import { getComponent, searchAtlas, localizeItem } from 'guangou-dougong-3d-atlas/data';

const ang = getComponent('DG-XIAANG-1');
console.log(ang.songTerm, '->', ang.qingTerm);
// => "下昂（批竹昂 · 真昂杠杆）" -> "头昂（多退化为象鼻假昂）"

console.log(localizeItem(ang, 'en').mechanicsRole);
console.log(searchAtlas('不用铁钉怎么抗震').map((i) => i.name));
```

---

## 🚀 本地开发与验证 · Local Development

```bash
git clone https://github.com/aicuc/dougong-3d-atlas.git
cd dougong-3d-atlas

npm run dev          # 启动零依赖静态开发服务器 (http://127.0.0.1:4173/)
npm run build:data   # 生成最新结构化数据包 data/dougong-atlas.json
npm run check        # 校验 HTML 引用、importmap、ESM 相对导入与 JS 语法
npm test             # 运行全部 Node 单元测试（含无头 Three.js 三维几何包围盒验证）
npm pack --dry-run   # 校验 npm 发布包内容
```

---

## 🌌 开放交互式 3D 与可视化图谱矩阵 · Open Visual Atlas Ecosystem

欢迎探索并 Star 同系列 **零依赖、可嵌入、高审美** 开源交互图谱项目：

| 项目名称 | 领域与核心解决痛点 | 在线体验 (Live Demo) | 开源仓库 (GitHub) |
| --- | --- | --- | --- |
| **观构 GuanGou** (`dougong-3d-atlas`) | 🏯 **中国古建斗拱 · 榫卯咬合 · 五大屋顶十走兽** 3D 爆炸拆解与无钉抗震图谱 | [Live Demo](https://aicuc.github.io/dougong-3d-atlas/) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **观穴 GuanXue** (`3d-acupoint-atlas`) | 🪡 **3D 东方人体十四经脉 · 361 穴位 ·《人纪》骨度取穴标尺** 交互图谱 | [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **破门 PoMen** (`ev-escape-atlas`) | 🚗 **新能源车断电机械应急开门 · 逃生拉手位置与破窗自救** 3D 速查图谱 | [Live Demo](https://aicuc.github.io/ev-escape-atlas/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **透壁 TouBi** (`home-xray-lab`) | 🏠 **家装墙体隐蔽水电管线 · 承重墙打孔避坑与龙骨探测** 3D 透视实验室 | [Live Demo](https://aicuc.github.io/home-xray-lab/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **辨药 BianYao** (`otc-conflict-radar`) | 💊 **家庭常备感冒药 / 退烧药重复成分叠加与混吃冲突** 交互避险雷达 | [Live Demo](https://aicuc.github.io/otc-conflict-radar/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## 🏛️ 学术说明与开源协议 · Heritage Note & License

- **学术说明**：三维比例、材分模数与构件定名参考李诫《营造法式》、梁思成《营造法式注释》《图像中国建筑史》、陈明达《营造法式大木作制度研究》公开文献，仅供建筑遗产科普与数字可视化展示，不作为施工结构计算图纸。
- **开源协议**：代码与原创数据集遵循 **[MIT License](./LICENSE)**；内置 `Three.js` 引擎遵循 **[MIT License](./licenses/THREE-LICENSE.txt)**。如果本项目对你有启发，欢迎点亮右上角 **⭐ Star** 支持！
