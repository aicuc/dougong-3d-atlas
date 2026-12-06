# 观构 GuanGou · 3D 东方古建木构「斗拱 · 榫卯 · 屋顶规制」爆炸拆解图谱

**GuanGou — Interactive 3D Chinese Ancient Timber Architecture, Dougong Bracket & Mortise-Tenon Exploded Atlas**

[![CI](https://github.com/aicuc/dougong-3d-atlas/actions/workflows/ci.yml/badge.svg)](https://github.com/aicuc/dougong-3d-atlas/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-dfb160.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-6ca89a.svg)](./package.json)
[![Live Demo](https://img.shields.io/badge/Live_Demo-aicuc.github.io-c83e2b.svg)](https://aicuc.github.io/dougong-3d-atlas/)

> **在线互动展厅 (Live Demo)**：**https://aicuc.github.io/dougong-3d-atlas/**  
> **Web Component 嵌入示例**：**https://aicuc.github.io/dougong-3d-atlas/examples/embed-demo.html**

![观构 GuanGou 3D 古建木构爆炸图谱预览](./assets/preview.svg)

---

## 🏯 为什么做「观构 GuanGou」？(Why GuanGou?)

每逢 `#今年雪落故宫终于来了#`、`#大同古城落雪氛围感拉满#`、`#山西古建后劲太大了#` 登上热搜，无数游客站在五台山佛光寺、应县木塔、太原晋祠、大同善化寺/华严寺与北京故宫的飞檐之下仰头惊叹——却往往面对层层叠叠的木块与神兽一头雾水：

- **不用一根铁钉、不灌一滴胶水**，几百吨重的琉璃瓦屋顶是怎么靠木头悬挑出四米深檐、硬扛 8 级强震千年不倒的？
- 什么是**「下昂」**？为什么说它是 1000 年前的**木构跷跷板大杠杆**？
- 怎么 **3 秒一眼分清唐辽宋古建与明清古建**？庑殿顶和九脊歇山顶怎么一眼辨认？
- 故宫太和殿屋脊上的小神兽按什么顺序排队？天下孤例第十兽**「行什」**长什么样、底下藏着什么防水机关？

**观构 (GuanGou)** 以北宋李诫《营造法式》(1103) 与清工部《工程做法则例》(1734) 为学术蓝本，打造**零外部运行时依赖**的博物馆级 Three.js WebGL 三维拆解舞台与可安装 `<dougong-3d-atlas>` Web Component 组件库。

---

## ✨ 核心特性 (Key Features)

### 1. 三大可切换 3D 精密木构总成 (`src/scene/`)
- **总成壹 · 五铺作双抄双下昂斗拱总成 (Tang-Song Dougong Bracket Set)**  
  完整构建 `檐柱(梭柱卷杀)` → `栌斗(十字卯口·内凹斗欹)` → `第一/二跳华栱` → `泥道栱/瓜子栱/慢栱` → `交互斗/散斗/齐心斗(带暗销)` → `双下昂(批竹昂嘴斜向跷跷板杠杆 + 草栿配重)` → `蚂蚱耍头` → `令栱 & 替木` → `橑檐槫、圆檐椽与方飞椽瓦口` 共 **16 层咬合构件**。
- **总成贰 · 中国古建五大屋顶规制与屋脊十神兽 (Imperial Roof Hierarchy & Ten Beasts)**  
  实时切换对比 `重檐庑殿顶`、`九脊歇山顶`、`悬山顶`、`硬山顶`、`攒尖顶` 五大三维屋盖，爆炸拆解揭开瓦面底下的宋代 **「举折」凹曲梁架**、山面 **博风板悬鱼**，以及可逐尊点击的 **正脊鸱吻 + 骑凤仙人 + 龙凤狮天马海马狻猊押鱼獬豸斗牛行什**。
- **总成叁 · 经典榫卯咬合实验室 (Mortise & Tenon Interlock Lab)**  
  微距工作台级三维阴阳咬合：`燕尾榫`（梯形抗拉自锁）、`粽角榫`（三面 45° 格肩藏纹）、`透榫与楔钉榫`（钩头搭掌一楔锁梁）、`抱肩榫`（内弧肩揽圆柱）、`穿带榫`（顺应四季干缩防裂）、`管脚榫与覆盆柱础`（浮放摇摆隔震耗能）。

### 2. 0%–100% 爆炸拆解滑块 & `▶ 逐层营造演示`
- 拖动 **爆炸拆解滑块 (`0%–100%`)**，所有木构部件沿真实榫卯插拔向量平滑分离，并自动浮现**金色虚线卯口对位导引线**；
- 点击 **`▶ 逐层营造演示`**，从立柱安放栌斗开始自下而上逐层落榫拼装，同步播报《营造法式》工序注解。

### 3. 四维营造渲染模式 + `❄️ 瑞雪落檐`
| 模式 ID | 名称 | 视觉与教学用途 |
| --- | --- | --- |
| `timber` | **楠木原构** | 程序化金丝楠木顺纹肌理 + 故宫朱漆檐柱 + 青灰筒瓦 |
| `palace` | **琉璃宫檐** | 紫禁城朱红大漆 + 青绿彩画 + 皇家黄琉璃瓦高光 |
| `ink-line` | **营造墨线** | 复刻北宋《营造法式》雕版宣纸墨线图谱 + 朱砂印批高亮 |
| `load-xray` | **力学透视** | 半透明琥珀透视木骨 + **金色屋盖重力与地震传力流向脉冲** |
| `❄️ 瑞雪落檐` | **落雪氛围开关** | 3D 飘雪粒子系统 + 飞檐覆雪层 + 清冷月白轮廓光 |

### 4. 48 项宋清规制结构化知识库 & `🏯 营造大匠识构测验`
- 收录 **48 项**构件、屋顶、瑞兽、榫卯与七大传世木构名殿（`五台山佛光寺东大殿`、`南禅寺大殿`、`应县木塔`、`太原晋祠圣母殿`、`大同善化寺`、`大同华严寺`、`北京故宫太和殿`）。
- 每项均附 **宋《营造法式》vs 清《工程做法》双语定名**、**材分模数规格**、**结构力学角色** 与 **「去山西/故宫现场一眼认出口诀」**。
- 内置 **营造大匠识构测验**，隐藏标签后在爆炸三维模型上盲点寻构，实时计分与连对火焰统计。

---

## 🚀 快速启动 (Quick Start)

本项目 **零外部 npm 运行时依赖**（内置 Three.js ES Module 与完整静态服务脚本），克隆后即可直接运行：

```bash
git clone https://github.com/aicuc/dougong-3d-atlas.git
cd dougong-3d-atlas

# 启动本地零依赖开发服务器 (默认 http://127.0.0.1:4173/)
npm run dev

# 重新导出结构化 JSON 数据集 (data/dougong-atlas.json)
npm run build:data

# 执行 HTML/ESModule 引用完整性与语法校验 + Node 自动化测试套件
npm run check
npm test
```

---

## 🧩 作为 Web Component 或 SDK 嵌入使用 (Library & SDK Usage)

### 1. `<dougong-3d-atlas>` 自定义元素嵌入

```html
<script type="module">
  import 'guangou-dougong-3d-atlas/viewer';
</script>

<dougong-3d-atlas
  assembly="dougong"
  component="DG-XIAANG-1"
  material="timber"
  explode="0.35"
  snow="true"
  controls="true"
  style="height: 640px;"
></dougong-3d-atlas>
```

### 2. 纯 JavaScript 宋清古建数据 SDK（Node / 浏览器通用）

```js
import {
  getComponent,
  searchAtlas,
  getSongQingMapping,
} from 'guangou-dougong-3d-atlas/data';

// 查询构件与宋清称谓对照
const ang = getComponent('DG-XIAANG-1');
console.log(ang.songTerm, '->', ang.qingTerm);
// => "下昂（批竹昂 · 真昂杠杆）" -> "头昂（多退化为象鼻假昂）"

// 自然语言反向检索游客现场高频问题
const hits = searchAtlas('不用铁钉怎么抗震');
console.log(hits.map((h) => h.name));
```

---

## 📜 宋《营造法式》vs 清《工程做法》速查精要

| 维度 | 宋《营造法式》(1103) | 清《工程做法则例》(1734) | 现场 3 秒断代口诀 |
| --- | --- | --- | --- |
| **等级单位** | 铺作（四铺作～八铺作） | 踩（三踩～十一踩） | 宋数出跳加三，清数横拱拽列 |
| **模数基准** | 材分八等（1材 = 15分×10分） | 斗口十一等（1斗口 = 10分） | 900年前的标准化装配式木构 DNA |
| **斗拱体量** | 雄大，高占柱高 **1/3 ～ 1/2** | 纤密，缩小至柱高 **1/5 ～ 1/6** | 大如巨伞是唐宋，密如项链是明清 |
| **核心称谓** | 栌斗 · 华栱 · 下昂 · 慢栱 · 槫 | 坐斗 · 翘 · 昂 · 万栱 · 檩 | 看栌斗底面：凹弧为宋，直斜为清 |

---

## 🏛️ 文化遗产与学术说明 (Architectural Heritage Note)

- 本项目三维几何比例、材分模数与构件定名参考梁思成《营造法式注释》《图像中国建筑史》、陈明达《营造法式大木作制度研究》及潘谷西《中国建筑史》公开学术成果，面向古建科普、博物馆数字导览与美学教育。
- 欢迎古建爱好者、文博机构与前端开发者提交 Issue / PR 共同扩展更多地方做法（如江南香山帮如意斗拱、辽金斜拱专项等）。

---

## 📄 开源协议 (License)

- 源代码与原创古建知识库遵循 **[MIT License](./LICENSE)** 开源。
- 内置渲染引擎 `Three.js` 遵循 **[MIT License](./licenses/THREE-LICENSE.txt)**。
