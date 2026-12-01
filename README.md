# 字符鸟群 · SillyTavern 插件

在每个聊天的第一条消息（开场白）上方放一块长方形横幅，里面是会飞的字符鸟群。

> **原创归属**：字符渲染的创意与画法出自 **[stackedlol/ascii-sharks](https://github.com/stackedlol/ascii-sharks)**（作者 drewdi，MIT License），详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 效果

- 横幅的背景、边框、模糊用的是当前酒馆主题的颜色，鸟的颜色取主题的文字色；换主题或主题切换日夜间时会跟着变。
- 如果你的主题不会随手机切换日夜间，在设置里把“颜色”改成“跟随手机日夜间”。
- 点一下横幅，鸟群会惊飞。
- 横幅滚出屏幕时动画会暂停；系统开启“减少动态效果”时显示静止画面。

## 安装

**用网址安装（推荐）**：酒馆顶部的“扩展”（三个方块图标）→“安装扩展”→ 填入 `https://github.com/Bvli1-15/SillyTavern-AsciiBirds` → 安装，刷新页面。

**手动安装**：把整个文件夹复制到酒馆目录下的 `data/default-user/extensions/` 里（文件夹名随意），刷新页面。

## 设置

“扩展”面板里找到“字符鸟群”：

| 设置 | 说明 |
| --- | --- |
| 在第一条消息上方显示 | 总开关 |
| 字符风格 | ASCII、V 字、点阵、方块、网点、线刻、打字机、气流图、留白、水墨、混搭 |
| 高度 | 100–320 像素 |
| 方格纸和远处的小鸟 | 背景的淡方格和远处的小记号 |
| 颜色 | 跟随酒馆主题，或跟随手机日夜间 |

## 文件

- `manifest.json`、`index.js`、`style.css`：插件本体，负责放置横幅、读取主题颜色、设置面板。
- `birds.html`：鸟群本身（与 `ascii-birds/index.html` 相同），以 `?embed=1` 嵌入时背景透明，颜色由插件传入。

## License

MIT，见 [LICENSE](LICENSE)；原仓库 ascii-sharks 的许可证见 THIRD_PARTY_NOTICES.md。
