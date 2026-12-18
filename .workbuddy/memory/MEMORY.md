# H_Tool 项目长期记忆

## 项目定位
自制实用小工具集合，纯前端、本地处理、零外网依赖。入口 `index.html`（数据驱动导航），工具在 `page/`，废弃页面归档在 `page/out/`，公共静态资源在 `assets/`。

## 目录约定
- `assets/vendor/`：pdf-lib / pdf.js / pdf.worker（3 个 PDF 工具共用）。
- `assets/favicon.svg`：首页 favicon；其余工具页 favicon 用内联 data URI（保持单文件可移植）。
- `page/out/`：废弃页面与死文件归档区（旧首页、截图指南、输出管线评估、links.json/common.js/main.css/旧图片、tailwind.min.js、font-awesome）。不删除，不参与导航。
- 工具页 favicon 用内联 SVG data URI；业务 JS/CSS 尽量内联成单文件（如大疆 GPS 页）。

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

## 技术踩坑（H_Tool 专属）
- Tailwind Play CDN（`cdn.tailwindcss.com`）是 JIT 运行时脚本，单文件化时用 headless 浏览器加载后抓取注入的 `<style>`（含编译后 CSS）内联即可，自定义 `@layer utilities` 需单独转普通 CSS。
- font-awesome 内联：CSS 的 `@font-face` 换成单条 `data:font/woff2;base64,...`（woff2 现代浏览器全覆盖），避免 5 种字体全内联导致体积暴涨。
- Node 22 内置 WebSocket + CDP（`--remote-debugging-port` + `Target.attachToTarget` flatten）可无 puppeteer 测 file:// 页面。`process.kill` 在 Windows 用 `SIGKILL`，`FORCE` 会抛 ERR_UNKNOWN_SIGNAL。
- pdf-lib 1.17.1：`PDFDocument.create()` 而非 `new PDFDocument()`；无 `saveAsBlob()`，用 `save()` + 手动 `new Blob()`。
