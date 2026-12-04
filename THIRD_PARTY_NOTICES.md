# Third-party notices / 原仓库与致谢

## stackedlol/ascii-sharks

本项目的字符渲染方法来自 **[stackedlol/ascii-sharks](https://github.com/stackedlol/ascii-sharks)**，原作者 **drewdi**（仓库由 [stackedlol](https://github.com/stackedlol) 维护）。字符海洋、字符鲨鱼这一创意及其画法都属于原作者。本项目最早把海洋换成了天空、把鲨鱼和鱼群换成了鸟群（`birds.html`），后来又加入了字符海洋（`ocean.html`）、倒挂的蝙蝠（`bats.html`）和水母群（`jellies.html`），见下文各节。

- 原仓库：https://github.com/stackedlol/ascii-sharks
- 参考版本：[`fff1af0`](https://github.com/stackedlol/ascii-sharks/commit/fff1af0a4d1ba6315d02982bd904b83ca016a14e)（2026-11-19）
- 原仓库许可证：MIT License，全文见本文末尾

### 沿用自原仓库的内容

- **渲染思路**：等宽字符网格；把形状逐格栅格化并做超采样；按覆盖率选字，边缘用稀疏字符、实心处用密集字符（参照原仓库 `src/renderer.ts` 中的 `SKIN_RAMP = ":;t%SX8#@"` 和 `EDGE_LIGHT = ".',\`"`）。
- **配色**：浅色的“纸上石墨”（纸色 `#f7f6f3`，墨色 `#232323`，远处的物体向纸色淡出），以及深色的黑底。
- **字符格与字体**：格高等于格宽 × 1.45，字号为格高 × 0.74，字重 600，等宽字体。
- **群体运动**：参照原仓库 `src/world.ts` 中鱼群的 Reynolds boids 结构（分离 / 对齐 / 聚合），以及惊慌在个体之间传递的做法。

### 本项目新写的内容

`birds.html`、`ocean.html`、`bats.html`、`jellies.html` 中的代码是为本项目重新编写的，没有直接复制原仓库的源文件。鸟的剪影与扇翅、滑翔动作，引导点，点击惊飞，以及单文件页面结构，都是新增的。

无论是否构成“substantial portions”，本项目都保留原作者的版权与许可声明，以示尊重。

### 原仓库许可证全文

```
MIT License

Copyright (c) 2026 drewdi

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 原创风格的来源

“打字机”“气流图”“留白”“水墨”四种风格是本项目原创的，不来自上面的原仓库。它们的灵感出处如下：

- **打字机**：二十世纪的打字机字符画，包括叠打（overstrike）的做法。
- **气流图**：气象图上的风向标，和鸟类翼尖涡流的观念；画面是写意的，不是物理模拟。
- **留白**、**水墨**：中国画的留白和水墨、剪纸，属于公共的艺术传统。

## Courier Prime

“打字机”风格通过 Google Fonts 在线加载 Courier Prime（SIL Open Font License 1.1，© The Courier Prime Project Authors），字体文件不包含在本仓库中。离线时会回退到系统的 Courier。

## Geist Mono

页面通过 Google Fonts 在线加载 Geist Mono（SIL Open Font License 1.1，© The Geist Project Authors），字体文件不包含在本仓库中。离线时会回退到系统自带的等宽字体。

## 字符海洋（`ocean.html`）

鲸、锤头鲨、魔鬼鱼的身体与光照取自作者本人的 [Vuoto/lit-glyphs](https://github.com/Bvli1-15/Vuoto/tree/main/lit-glyphs)（MIT），六种字符风格（方块阴影、半色调网点、等高线、马赛克瓷砖、盲文点阵、点数密度）和日间忧郁灰 / 夜间白色的色阶也来自那里。后加的放射、随形线两种也收在 lit-glyphs 的魔鬼鱼页里，是作者本人新写的。lit-glyphs 最初的四分块、骰子、八卦、水纹、箭头流向、汉字只能开关一两笔、表现不出明暗，海洋里没有采用。小鱼的形状、所有动物的自由游动（漫游、转身、躲开彼此、鲨鱼追鱼群、鱼群的分离 / 对齐 / 聚合与惊慌传递）、点击涟漪，以及把几种动物放进同一片海的做法，是为这个插件新写的。

鱼群运动用的是通用的 Reynolds boids 思路，与 ascii-sharks 一脉相承。

「方块阴影」风格用终端明暗方块 ░ ▒ ▓ █ 表现明暗、轮廓一律用最淡的 ░、日间忧郁灰、夜间白色的配色、竖长方块和淡方格纸；这里的方块是逐格画出的抖动图案，不是字体字符，颜色和代码都是独立编写的。

## 倒挂的蝙蝠（`bats.html`）

蝙蝠的身体（翅膀的骨架与翼膜、耳朵、颈毛）取自作者本人的 [Vuoto/lit-glyphs/bats](https://github.com/Bvli1-15/Vuoto/tree/main/lit-glyphs/bats)（MIT），在这里重画成用翅膀裹住身体的倒挂姿势；树枝、星星、倒挂时的动作（摇晃、呼吸、眨眼、转头）、翻身起飞、飞行与回巢，是为这个插件新写的。字符风格与配色和字符海洋共用同一套代码。

## 水母群（`jellies.html`）

水母的身体（伞盖的内外两层壁与缘瓣、伞下的辐管和生殖腺、四条带褶的口腕、伞缘垂下的触手）、仰视的角度、脉动、须子的拖曳，以及“铺点、每半格留最近的点、再逐格算光”的画法，取自作者本人的 [Vuoto/lit-glyphs/jellyfish](https://github.com/Bvli1-15/Vuoto/tree/main/lit-glyphs/jellyfish)（MIT）。在这里按横幅的尺寸简化成小水母（接近平视，两条口腕，四根须子），并从一只改成一群：每只有自己的节拍、大小和远近，顺着水流漂，近的挡住远的时留出一圈空隙，点一下附近的会一缩；这些是为这个插件新写的。字符风格与配色和字符海洋共用同一套代码。
