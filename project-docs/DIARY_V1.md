# Diary V1 内容系统

## 内容与发布

文章保存在 `docs/content/articles/<category>/<slug>.md`。分类统一由
`docs/.vitepress/theme/diaryCategories.js` 管理。正文继续使用 Markdown，
通过 VitePress 的 `createContentLoader({ render:true })` 渲染，阅读界面复用 ReadingPaper。

文章元信息示意（不是新文章）：

```yaml
---
title: 你的真实文章标题
slug: article-slug
date: '2026-11-08'
category: technical-notes
tags: [Java]
excerpt: 文章摘要
readingTime: 5 分钟
status: draft
projects: []
---
```

- slug 与文件名一致，使用小写字母、数字和连字符。
- category 与目录名一致，取值为 technical-notes、development-journal、reflections、life-moments。
- 只有 `status: published` 且没有 `draft: true` 的文章会公开。
- 未发布文章在构建时从页面输出中排除，也不进入文章数据和搜索索引。
- date 建议写成带引号的 YYYY-MM-DD；tags、projects 为数组。
- readingTime 可省略，届时按渲染正文长度估算。
- projects 支持多个项目 slug；当前只存储关联，不生成尚不存在的项目详情。
- 正文就是 frontmatter 下方的 Markdown，不需要额外 content 字段。
- 新增、修改文章后运行构建。调整发布状态后，本地开发服务建议重新启动，
  使页面排除配置同步更新。静态部署每次构建会重新读取状态。

## 路由

- `/mailbox`：四张分类信纸，数量由公开文章数据自动计算。
- `/mailbox/<category>`：同一个 CategoryArchive 组件展示分类列表或空状态。
- `/mailbox/<category>/<slug>`：独立信纸阅读页。
- `/posts/`：保留的全部文章目录，链接指向新的分类文章地址。
- 原有三个 `/posts/<slug>` 地址保留为客户端跳转入口和静态链接兜底。
- `/mailbox?letter=<slug>` 的旧分享地址仍兼容。

同分类文章按日期倒序排列，日期相同时按 URL 排序；前后篇使用该顺序。
新增分类只需要扩展分类配置、加入相应目录与文章，无须复制页面组件。

## 本轮文件范围

- config.js：内容路由重写、未发布页面排除。
- posts.data.js、diaryCategories.js：数据规范、分类、发布过滤与数量来源。
- Mailbox.vue、LetterSheet.vue：分类信纸入口，保留 LetterStack 和纸面样式。
- CategoryArchive.vue：共用分类列表、标签、空状态和返回入口。
- LetterArticle.vue、ReadingPaper.vue、Layout.vue：识别新路由，展示面包屑、标签、同分类前后篇。
- docs/mailbox/[category].md 与 .paths.js：生成四个分类页面。
- docs/content/articles：迁移三篇原有示例文章，仅整理元信息，正文不新增。
- docs/posts/三个旧文章文件：旧地址跳转兼容。

首页、打字机、双状态入口、Projects、模型、Three.js 场景和部署工作流本轮未修改。

## 验收记录（2026-11-08）

| 项目 | 结果 |
| --- | --- |
| 四个分类入口 | 浏览器逐一使用键盘触发，地址正确 |
| Technical Notes | 2 篇，与首页计数一致 |
| Development Journal | 0 篇，显示空状态 |
| Reflections | 1 篇，与首页计数一致 |
| Life & Moments | 0 篇，显示空状态 |
| 文章详情 | 正确正文、代码、表格、分类、标签和面包屑 |
| 文章刷新 | 新地址刷新后继续显示信纸 |
| 前后篇与返回 | 同分类前后篇、返回分类、浏览器前进后退通过 |
| 390px 手机 | 两次点击进入分类，阅读返回正常，无横向溢出 |
| 发布过滤 | 用临时 draft 文件构建，未生成详情页，脚本产物未包含正文；测试文件已删除 |
| 根路径构建 | 通过 |
| /blog/ 构建 | 通过；静态 HTML 的文章链接包含正确子路径 |

边界：未执行 GitHub 线上部署及线上刷新测试；没有真实图片文章用于图片回归，
保留了既有 Markdown 图片渲染与自适应 CSS。构建仍有既有的大包体警告。
当前三篇文章仍是原有示例，不应当作真实项目成果。Projects 页面仍属后续工作。
