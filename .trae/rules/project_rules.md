---
alwaysApply: true
---

# 个人博客项目规则

开始修改前阅读 `README.md`、`project-docs/PROJECT_SPEC.md`、`project-docs/CONSTRAINTS.md` 和 `project-docs/STRUCTURE.md`。这些文档是项目约定来源，修改架构后同步更新。

## 固定技术边界

- 使用 VitePress **1.6.4** + Vue **3** + **ES Module**，唯一包管理器为 **npm**。
- JS 使用 `import` / `export`，不引入 CommonJS、TypeScript、Vue Router 或其他前端框架。
- Vue 使用 Composition API 和 `<script setup>`；扩展默认主题，不修改依赖源码。
- 部署目标为 **GitHub Pages**，保持静态站点，不擅自增加后端或外部服务。
- 安装或更新依赖时同步维护 `package-lock.json`，不生成其他包管理器的锁文件。

## 文件归属

- 文章：`docs/posts/*.md`；公共页面：`docs/*.md`。
- 站点配置：`docs/.vitepress/config.js`。
- 自定义组件：`docs/.vitepress/theme/components/`。
- 公共样式：`docs/.vitepress/theme/style.css`。
- 静态资源：`docs/public/`；维护文档：`project-docs/`。

## 内容与实现要求

- 默认使用简体中文沟通和写文档；文件名使用英文短横线，组件名使用 PascalCase。
- 文章 frontmatter 必须包括 `title`、带引号的 `date`（YYYY-MM-DD）、`category`、`description` 和 `readingTime`。
- 文章列表通过 `posts.data.js` 自动提取，不在组件中复制文章清单。
- `draft` 只隐藏列表，不是保密机制；未公开内容不得放入公开构建目录。
- 动态站内链接使用 VitePress `withBase()`；所有资源兼容 GitHub Pages 子路径。
- 浏览器 API 仅在客户端生命周期中使用，保持 SSR 可构建。
- 不捏造学习成果，不提交密钥、构建产物、缓存与编辑器状态。
- 保留现有用户工作，避免无关重构，未经指示不执行提交、推送或发布。

## 完成标准

- 修改后执行 `npm run build`，不关闭死链检查。
- UI 修改检查桌面与移动端、深色模式、键盘焦点、导航和搜索。
- 路由或资源改动验证 `/blog/` 子路径构建。
- 回复说明变更、验证结果及尚未完成的实际事项，不把未执行的检查描述为通过。
