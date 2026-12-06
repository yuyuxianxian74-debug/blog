# xianyu · 个人博客

记录编程学习、项目实践和生活随笔。博客使用 **VitePress 1.6.4、Vue 3 和 npm**，静态站点由阿里云 ECS 上的 Nginx 提供访问。

[在线博客](https://xianyuyuyu.online/) · [手记 Mailbox](https://xianyuyuyu.online/mailbox) · [项目 Projects](https://xianyuyuyu.online/projects/) · [关于](https://xianyuyuyu.online/about)

## 本地运行

需要 Node.js 22 或更高版本。在 `main` 的仓库根目录运行：

```shell
npm ci
node -e "require('node:fs').mkdirSync('docs/content/articles', { recursive: true })"
npm run dev
```

开发地址为 `http://127.0.0.1:5184`。干净检出的 `main` 只有网站源码，先创建文章目录可避免 VitePress 读取目录时出错。需要预览真实文章时，从 `diary-content` 取出 `diary-content/content/articles/` 下的 Markdown，按原分类放入本地 `docs/content/articles/`。文章引用的本地图片也按原相对路径放入 `docs/public/`。

```shell
npm run build
npm run preview
```

构建产物在 `docs/.vitepress/dist/`，预览默认使用 `http://127.0.0.1:4173`。

## 写作与发布

| 分支 | 职责 |
| --- | --- |
| `main` | 网站源码、依赖锁文件和 GitHub Actions 工作流。 |
| `diary-content` | Pages CMS 配置、手记正文和关联图片。 |

1. 打开 [Pages CMS](https://app.pagescms.org/)，选择此仓库的 `diary-content` 分支。新建文章时填写标题、日期和网址名，先以草稿保存。
2. 导入 Notion 笔记时，可以把导出的 Markdown 正文粘到 `Source`。保留每个 `python`、`java` 或 `mermaid` 代码块各自的围栏。正文直接从标题或段落开始。博客也支持表格、数学公式和本地搜索。
3. 准备上线时，将文章设为「待发布或已发布」并保存。先点「检查构建」，在 [GitHub Actions](https://github.com/yuyuxianxian74-debug/blog/actions/workflows/deploy-ecs-diary.yml) 确认成功，再点「发布到博客」。后者会部署全部符合发布条件的文章。新增文章地址为 `/mailbox/<分类>/<slug>`。

也可通过 Git 将 Markdown 加入 `diary-content/content/articles/<分类>/`。沿用[文章模板](project-docs/templates/diary-article.md)的字段，确保 `slug` 与文件名一致，`category` 与分类目录一致。文章需要 `status: published` 且 `draft` 未设为 `true` 才会进入站点。

### 稳定版本和部署

[发布工作流](.github/workflows/deploy-ecs-diary.yml) 从 `main` 运行，按 `BLOG_SOURCE_SHA` 检出已验收的网站源码，再取 `diary-content` 的文章和图片进行构建。正式发布会将构建产物传到 ECS。日常发文沿用当前稳定 SHA，网站改版时在新代码通过验收后更新该值，再执行构建检查和发布。

网站开发、PR 检查和人工验收见 [分支管理与验收](project-docs/BRANCH_WORKFLOW.md)。

## 代码入口

| 内容 | 位置 |
| --- | --- |
| 站名、导航、文章路由和 Markdown 渲染 | [VitePress 配置](docs/.vitepress/config.js) |
| 首页和打字机场景 | [首页入口](docs/index.md)、[场景组件](docs/.vitepress/theme/components/StaticWritingRoom.vue) |
| 手记列表和信纸正文 | [Mailbox](docs/mailbox.md)、[正文布局](docs/.vitepress/theme/components/LetterArticle.vue) |
| Mermaid 图表 | [MermaidDiagram.vue](docs/.vitepress/theme/components/MermaidDiagram.vue) |
| 项目和关于页 | [项目索引](docs/projects/index.md)、[关于页](docs/about.md) |
| 打字机演示和素材 | [演示说明](project-docs/TYPEWRITER_DEMO.md)、[页面资源](docs/public/models/) |

历史 GitHub Pages 方案保留在 [旧部署文档](project-docs/DEPLOYMENT.md) 中。当前线上发布以本页所述的 ECS 工作流为准。

