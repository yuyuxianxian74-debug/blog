# 项目结构速览

```text
blog_demo/
├── .github/workflows/deploy.yml   # 构建并部署到 GitHub Pages
├── .trae/rules/project_rules.md   # Trae 始终生效的项目规则
├── docs/                         # 公开站点内容根目录
│   ├── .vitepress/
│   │   ├── config.js             # 站点配置、导航、搜索与 base
│   │   └── theme/
│   │       ├── index.js          # 扩展默认主题、注册组件
│   │       ├── Layout.vue        # 全站装饰与内页页眉插槽
│   │       ├── style.css         # 全局视觉与响应式样式
│   │       ├── manuscript.css    # 手稿风格配色、字体与首页覆盖样式
│   │       ├── posts.data.js     # 构建期从 Markdown 提取文章元数据
│   │       └── components/
│   │           ├── BlogHome.vue  # 首页场景与最新文章
│   │           ├── StaticWritingRoom.vue # GLB、相机、自然光和接触阴影
│   │           ├── FlyingPapers.vue # 纸页漂浮翻转动画（支持减少动态效果）
│   │           ├── Typewriter.vue # 可复用打字机插画与轻微敲键动画
│   │           ├── PagePrelude.vue # 文章列表、正文和关于页的手稿页眉
│   │           ├── PageAtmosphere.vue # 宽屏边缘的零星纸页、墨迹装饰
│   │           └── PostList.vue  # 可复用文章列表与分类筛选
│   ├── public/                   # 原样复制的静态资源
│   │   ├── favicon.svg
│   │   ├── models/typewriter-cream.glb # 运行时最终模型
│   │   ├── images/typewriter-preview.png # 模型加载失败的预览图
│   │   ├── images/imperial-writing-room.png # 历史参考素材
│   │   └── typewriter-demo/       # 独立动画实验与共享光线样式
│   ├── index.md                 # 首页入口
│   ├── about.md                 # 关于页
│   └── posts/
│       ├── index.md             # 全部文章页
│       └── *.md                 # 博客文章
├── typewriter_cream_v5_package/   # 建模源文件、纹理、预览和验证记录
├── project-docs/                 # 项目维护文档，不作为公开页面构建
│   ├── PROJECT_SPEC.md
│   ├── CONSTRAINTS.md
│   ├── STRUCTURE.md
│   └── DEPLOYMENT.md
├── .gitignore
├── package.json                 # ESM、版本与 npm 命令
├── package-lock.json            # npm 依赖锁定
└── README.md                     # 本地启动与修改入口
```

## 数据流

`docs/posts/*.md` → `posts.data.js` → 首页最新文章 / 分类列表。

Markdown 正文 → VitePress 路由与静态 HTML → `docs/.vitepress/dist/` → Pages artifact → GitHub Pages。

新增页面直接添加 Markdown；新增文章必须放入 `docs/posts/`。站点内容外的维护文档统一放在 `project-docs/`，避免被编译成博客页面。

`node_modules/`、`.vitepress/cache/`、`.vitepress/dist/` 都是生成目录，不手动编辑、不提交。

