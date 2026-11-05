# 项目规范

## 定位与范围

本项目是个人技术与生活博客，优先保证阅读体验、内容维护成本和可复现部署。当前范围包括首页、文章列表、文章详情、关于页、本地搜索与分类筛选。示例内容不代表真实个人项目经历。

## 技术约定

- VitePress 固定为 `1.6.4`；Vue 使用 3.x，实际安装版本由 `package-lock.json` 锁定。
- npm 是唯一包管理器，提交 `package-lock.json`，CI 使用 `npm ci`。
- JavaScript 使用 ES Module；Vue 使用单文件组件与 Composition API、`<script setup>`。
- 继承 VitePress 默认主题，在主题目录局部扩展，不修改依赖源码。
- Node.js 最低为 22，CI 使用 22；依赖升级须单独说明原因并验证构建。

## 命名与风格

- Markdown 文件使用小写英文短横线名称，如 `spring-request-notes.md`。
- Vue 组件使用 PascalCase；变量和函数使用 camelCase。
- JS 使用单引号、2 空格缩进、省略分号；JSON 使用双引号。
- 文档与面向读者的默认文案使用简体中文，代码标识保持英文。
- 公共样式集中在 `style.css`，组件扩大后可按模块拆分，避免影响 VitePress 的通用选择器。

## 文章约定

在 `docs/posts/` 创建 Markdown 文件：

```yaml
---
title: 文章标题
date: '2026-11-01'
category: Java & Spring
description: 一两句话概括读者将获得什么。
readingTime: 5 分钟
---
```

日期须用引号包裹的 `YYYY-MM-DD`，正文使用一级标题，章节从二级标题开始。`readingTime` 为手填展示值。分类建议复用已有分类。文章不需要手动登记；构建时从 Markdown 元数据自动生成索引，按日期倒序排列。

`draft: true` 仅隐藏文章列表入口，**不会阻止页面构建、搜索索引或链接访问**。未公开草稿和私人内容请放在 `docs/` 外并避免提交。

## 开发与交付

1. 阅读本规范及约束，先检查现有实现与 Git 状态。
2. 按需求完成最小合理修改，及时同步相关文档。
3. 执行 `npm run build`，不关闭默认死链检查。
4. 影响界面时预览桌面与窄屏，检查导航、搜索、深色模式及键盘焦点。
5. 影响资源或路由时补充子路径构建检查，避免 GitHub Pages 下的路径错误。
6. 提交信息建议使用 `feat:`、`fix:`、`docs:`、`style:`、`chore:`，描述具体结果。

不为纯内容或低影响样式变化引入测试框架；复杂交互、数据转换出现后再按实际风险补充测试。
