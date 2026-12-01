# 字符鸟群 · SillyTavern 插件

在聊天的每条消息里，头像下面、正文上面，放一块会飞的字符鸟群。

> **原创归属**：字符渲染的创意与画法出自 **[stackedlol/ascii-sharks](https://github.com/stackedlol/ascii-sharks)**（作者 drewdi，MIT License），详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 效果

- 默认放在每条消息里：头像和名字下面、正文上面。也可以放在整条消息上面，或只给角色消息加。
- 横幅是透明的，四周边缘淡出，方格和鸟群直接融进主题的背景里，看不出方框。
- 鸟的颜色取主题的文字色：主题换了、或主题随手机切换日夜间，鸟会跟着变。主题读不到颜色时，按手机的日夜间来。
- 点一下横幅，鸟群会惊飞。
- 只有屏幕附近的横幅才真正运行鸟群，滚远了就卸掉，长聊天也不费电；滚出屏幕的会暂停。系统开启“减少动态效果”时显示静止画面。

## 安装

**用网址安装（推荐）**：酒馆顶部的“扩展”（三个方块图标）→“安装扩展”→ 填入 `https://github.com/Bvli1-15/SillyTavern-AsciiBirds` → 安装，刷新页面。

**手动安装**：把整个文件夹复制到酒馆目录下的 `data/default-user/extensions/` 里（文件夹名随意），刷新页面。

## 设置

“扩展”面板里找到“字符鸟群”：

| 设置 | 说明 |
| --- | --- |
| 显示鸟群横幅 | 总开关 |
| 位置 | 每条消息 / 只有角色消息 |
| 放在 | 头像下面、正文上面 / 整条消息上面 |
| 字符风格 | ASCII、V 字、点阵、方块、网点、线刻、打字机、气流图、留白、水墨、混搭 |
| 高度 | 80–320 像素 |
| 方格纸和远处的小鸟 | 背景的淡方格和远处的小记号 |

## 文件

- `manifest.json`、`index.js`、`style.css`：插件本体，负责放置横幅、读取主题颜色、设置面板。
- `birds.html`：鸟群本身（与 `ascii-birds/index.html` 相同），以 `?embed=1` 嵌入时背景透明，颜色由插件传入。

## License

MIT，见 [LICENSE](LICENSE)；原仓库 ascii-sharks 的许可证见 THIRD_PARTY_NOTICES.md。
