# 打字机动画实验

运行 `npm run dev` 后访问 `/typewriter-demo/index.html`。站点首页为独立的静态三维展示，动画实验便于后续逐步调整出纸与飞纸。

- `index.html` 提供实验场景与文章入口。
- `model-scene.js` 使用本地 Three.js 加载 `../models/typewriter-cream.glb`，按出纸锚点对齐纸张。
- `typewriter.js` 控制送纸、飞行、弯曲和烧蚀。
- `script.js` 控制浮尘和纸面光照。
- `style.css` 与 `room.css` 提供场景样式。主站也使用 `room.css` 与 `room.js`。
- `vendor/` 包含实验页使用的 Three.js 模块及许可证。
- `typewriter.png` 在三维模型加载失败时作为回退素材。

模型统一存放于 `docs/public/models/`。维护文档集中于 `project-docs/`，避免被复制成网站公开页面。
