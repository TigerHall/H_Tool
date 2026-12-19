# H_Tool 项目长期记忆

## 项目定位
自制实用小工具集合，纯前端、本地处理、零外网依赖。入口 `index.html`（数据驱动导航），工具在 `page/`，废弃页面归档在 `page/out/`，公共静态资源在 `assets/`。

## 目录约定
- `assets/vendor/`：pdf-lib / pdf.js / pdf.worker（3 个 PDF 工具共用）。
- `assets/favicon.svg`：首页 favicon；其余工具页 favicon 用内联 data URI（保持单文件可移植）。
- `page/out/`：废弃页面与死文件归档区（旧首页、截图指南、输出管线评估、links.json/common.js/main.css/旧图片、tailwind.min.js、font-awesome）。不删除，不参与导航。
- 工具页 favicon 用内联 SVG data URI；业务 JS/CSS 尽量内联成单文件（如大疆 GPS 页）。

## 首页外观系统约定（2026-12-19 定稿，Apple HIG / Liquid Glass 方向）
- **主题色必须拆两个变量**：`--accent`（用户选的淡色，只做填充/装饰/氛围光）+ `--accent-ink`（JS 按 WCAG 4.5:1 推导的可读色，用于文字/描边/按钮）。淡色主题色直接当文字色会对比度不足——这是"要淡色又要看得清"的解法，不要合并回一个变量。`--accent-on` 自动选深字/白字压在主题色实底上。
- 壁纸一律 `center / cover`（短边铺满不留白），上方叠 `--veil` 雾化层（0~70%，默认 18%，纯色模式归零）。
- 壁纸来源三态 `htool-wall-v1`：solid / online / local。「恢复默认」只重置布局与链接，**不碰外观**（历史 bug：曾写死切回在线图源导致回不到纯色）。
- 材质分层：Liquid Glass 只给控件层（顶栏圆形按钮）与磁贴，内容层不叠 blur；无障碍补 `prefers-reduced-transparency` / `prefers-contrast: more`。
- 通用坑：`[hidden]` 会被 `.xxx { display:flex }` 覆盖 → 全局加 `[hidden] { display: none !important; }`；文字 halo 别用大半径模糊（浅色壁纸上起白雾发虚），用 `0 0 2px + 0 1px 3px`。

## CSS 通用化思路（重要，用户明确要求沉淀）
用户指出：很多页面的 CSS 实际可复用，`main.css` 这类通用名字应做成通用组件/样式，而非每页重复内联。已把旧 `main.css` 归档到 `page/out/`，可作为通用样式骨架参考。

**可抽取为公共样式的重复逻辑：**
1. **滚动列表上下渐隐**（PDF批量打印 v5、PDF文字水印 v17:35 都各写了一份）：
   - CSS `mask-image` 线性渐变 + `--fade-t` / `--fade-b` 两个变量（0px 不渐隐 / 28~56px 渐隐）。
   - JS `updateFade()` 在 `scroll` / `resize` / `render` 时按 `scrollTop` 与 `scrollHeight - clientHeight` 切换 `.fade-top` / `.fade-bottom` 类。
   - **关键：首行/末行不渐隐**——滚到顶时顶部不渐隐、滚到底时底部不渐隐（判断 `scrollTop <= 0` 与 `scrollTop + clientHeight >= scrollHeight - 1`）。
2. **明暗双主题 + localStorage 持久化**：主题变量、切换按钮、持久化 key；各页 key 不同（htool-theme / pdfprint-theme / pdfmark-theme）。
3. **顶级图标按钮（.icon-btn）**：顶栏纯 SVG 图标按钮，hover/focus 态。
4. **分段控件（.seg）**：多选项单选。
5. **toast 提示**：轻量浮层提示。
6. **基础重置**：`* { margin:0; padding:0; box-sizing:border-box }`、.system 字体栈、focus-visible 无障碍。

**落地方式建议**：抽 `assets/common.css`（放上述通用类）+ `assets/common.js`（updateFade / 主题切换 / toast），各页 `<link>`/`<script>` 相对引用。注意：工具页为单文件可移植考虑，是否外链需权衡——用户倾向"通用样式外链、业务逻辑内联"。待用户确认后再抽。

## 首页 index.html 改版方案（2026-12-19 用户反馈，待实施）
用户术语：这套是 App Launcher + Tile 磁贴 + Jiggle 编辑态 + App Drawer（所有应用浮层）。

**用户反馈的 7 个问题 / 方案：**
1. 图标不居中、全靠左 —— 根因 `.group-grid` 用 `justify-content: start` + `auto-fill`，末行不满时靠左。改 `justify-content: center`（或改为固定列数 + 居中）。
2. 默认两个分组不能输入分组名 —— `enterRename()` 单击 `.group-title` 进入编辑，但默认组名为空 `:empty` 时点击区域小；且 pointerdown 长按组头优先进入 group 拖拽，吞掉单击。需让空标题可点、或加显式编辑入口。
3. 分组调整不好 / 移动不对 —— 当前长按 420ms + armed 二次按下代理拖动的逻辑复杂易错（`activateDrag` 846-950 行）。建议简化为：拖拽手柄（grip）按下即拖，磁贴左键直达、右键菜单管理，去掉 armed 态。
4. 长按删除动画奇怪 —— `.tile.armed .tile-del` 出 × + outline + `scale(.94)` 抖动（263-296 行）。用户要求去掉，改右键菜单。
5. 加右键菜单「取消固定到主页」—— `contextmenu` 事件 `preventDefault()` + 自绘浮层（浏览器原生菜单无法自定义样式）。菜单项：取消固定到主页 / 移到分组… / 重命名。分组标题也可右键重命名/删除。
6. 「查看所有链接」浮层改列表视图 —— `#appGrid` 从 `.app-grid`（网格）改 `.app-list`（一一行），每行显示：图标 + 名称 + URL/路径 + 状态(✓已在主页/+可添加)。三段分组：默认工具（DEFAULT_LINKS 的 6 个）/ 我的链接（自定义）/ 空白占位。
7. 空白磁贴 —— 抽屉里加「+ 空白磁贴」项，点击后往当前分组 append 一个空白方块磁贴（无图标无名称、或虚线框），可编辑其链接/名称；数据模型需支持 blank 类型 id。
**实施顺序建议**：先 1/2（布局+改名，低风险），再 5/4（右键菜单替代长按删除），再 6/7（抽屉列表+空白磁贴），最后 3（重写拖拽）。每步单独验证。

## 技术踩坑（H_Tool 专属）
- Tailwind Play CDN（`cdn.tailwindcss.com`）是 JIT 运行时脚本，单文件化时用 headless 浏览器加载后抓取注入的 `<style>`（含编译后 CSS）内联即可，自定义 `@layer utilities` 需单独转普通 CSS。
- font-awesome 内联：CSS 的 `@font-face` 换成单条 `data:font/woff2;base64,...`（woff2 现代浏览器全覆盖），避免 5 种字体全内联导致体积暴涨。
- Node 22 内置 WebSocket + CDP（`--remote-debugging-port` + `Target.attachToTarget` flatten）可无 puppeteer 测 file:// 页面。`process.kill` 在 Windows 用 `SIGKILL`，`FORCE` 会抛 ERR_UNKNOWN_SIGNAL。
- pdf-lib 1.17.1：`PDFDocument.create()` 而非 `new PDFDocument()`；无 `saveAsBlob()`，用 `save()` + 手动 `new Blob()`。
