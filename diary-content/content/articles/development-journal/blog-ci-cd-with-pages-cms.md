---
title: "从个人博客理解 CI/CD 自动化部署"
slug: blog-ci-cd-with-pages-cms
date: '2026-12-04'
category: development-journal
status: published
excerpt: "以实际博客发布流程解释 Pages CMS、固定源码 SHA、构建产物和 ECS 部署的职责。"
tags: ["CI/CD","GitHub Actions","VitePress"]
---

学习日期：2026-12-04

核心知识：Pages CMS、GitHub Actions、CI/CD、Git 版本管理、配置驱动开发。

## 1. 为什么需要 CI/CD？

以前每次发布博客文章，都需要手动修改文件、构建网站、连接阿里云服务器、上传文件并部署。为了像发布社交媒体帖子一样发布文章，我引入 Pages CMS 和 GitHub Actions，将重复操作转化为自动化流程。

| 概念 | 含义 | 我的博客中的应用 |
| --- | --- | --- |
| CI（Continuous Integration） | 持续集成 | 整合源码与文章，自动构建并验证网站 |
| CD（Continuous Delivery） | 持续交付 | 准备好经过验证、可以上线的产物 |
| CD（Continuous Deployment） | 持续部署 | 通过质量门禁后自动上线 |

**CI 关注集成与验证，CD 关注交付与上线。** 我的博客采用人工触发发布、自动构建验证、自动部署的模式；目前并非每次提交都自动上线，也未建立完整的持续集成测试体系。

## 2. Pages CMS：内容管理

Pages CMS 是基于 Git 的内容管理系统，提供已经实现的文章编辑、图片上传等通用功能。在我的博客中，它通过 GitHub API 将文章和图片保存至 diary-content 分支。

### .pages.yml 配置文件

Pages CMS 不知道我的博客有哪些栏目和输入框，因此需要配置文件描述这些信息。

| 配置项 | 在博客中的作用 |
| --- | --- |
| settings | 全局设置 |
| media | 图片存储与引用 |
| content | 技术手记、开发日志等栏目 |
| fields | 标题、日期、正文等编辑组件 |
| actions | 检查构建、发布到博客 |
| filename | 文章命名规则 |
| operations | 文件操作权限 |

```yaml
fields:
  - name: title
    label: 标题
    type: string
  - name: body
    label: 正文
    type: rich-text
```

Pages CMS 根据配置生成标题输入框与富文本编辑器。这就是**配置驱动开发**：先实现通用组件，再通过配置决定如何使用。

[博客的 .pages.yml 配置](https://github.com/yuyuxianxian74-debug/blog/blob/diary-content/.pages.yml)

## 3. GitHub Actions：自动化工作流

文章保存至 GitHub 后还没有上线，GitHub Actions 负责组织后续构建、验证和部署任务。

| 概念 | 通俗解释 | 博客中的应用 |
| --- | --- | --- |
| Event | 触发信号 | 发布按钮发起请求 |
| Workflow | 完整工作流程 | 博客发布流程 |
| Job | 一组任务 | 构建、部署 |
| Step | 具体操作 | 检出源码、安装依赖 |
| Action | 封装好的通用工具 | checkout、上传产物 |
| Runner | 执行任务的计算机 | GitHub Ubuntu 环境 |
| Artifact | 任务产生的文件 | 网站压缩包 |

Workflow 就像生产线，Job 像不同车间，Step 像具体工序，Runner 则是实际执行工序的计算机。

工作流位于 main 分支的 `.github/workflows/deploy-ecs-diary.yml`，相当于生产线的操作说明书。

[博客工作流配置](https://github.com/yuyuxianxian74-debug/blog/blob/main/.github/workflows/deploy-ecs-diary.yml)

## 4. Pages CMS 如何触发 GitHub Actions？

```yaml
actions:
  - name: publish-diary
    label: 发布到博客
    scope: entry
    workflow: deploy-ecs-diary.yml
    ref: main
```

点击发布按钮 → Pages CMS → GitHub API → GitHub Actions → Runner 执行任务。

当前 ECS 工作流采用 `workflow_dispatch`（手动或 API 触发），因此保存文章不会立即部署。

**Pages CMS 负责触发任务，GitHub Actions 负责执行任务。**

## 5. Git 分支与 SHA 版本隔离

| 分支 | 存储内容 |
| --- | --- |
| main | 网站源码、构建配置、部署工作流 |
| diary-content | 博客文章、图片、CMS 配置 |

为了避免网站功能开发影响文章发布，将源码与内容分开管理。

SHA 可以精确定位一次 Git 提交及项目快照。假设 V3 已经通过验收，而 main 已更新至 V5，只要 `BLOG_SOURCE_SHA` 仍指向 V3，发布文章时就会获取 V3 对应的网站源码。

| 获取内容 | 检出依据 |
| --- | --- |
| 稳定网站源码 | `BLOG_SOURCE_SHA` 指定的固定 SHA |
| 最新文章内容 | diary-content 分支 |

**网站源码保持稳定，博客文章持续更新。** SHA 只锁定版本，不负责判断版本是否稳定。

## 6. CI 阶段：构建与验证

1. 检查 Pages CMS 发布请求。
2. 根据 SHA 检出稳定版网站源码。
3. 检出 diary-content 最新文章。
4. 安装 Node.js 与项目依赖。
5. 删除 Runner 临时源码目录中的旧文章。
6. 复制符合发布条件的最新文章及关联图片。
7. 执行 `npm run build`，使用 VitePress 生成静态网站。
8. 检查构建结果及文章页面。

删除旧文章发生在 Runner 的临时目录，不会删除 GitHub 仓库中的文章。两分支没有进行 Git Merge，而是在构建阶段整合文件。

构建验证失败则阻止部署，体现了质量门禁（Quality Gate）的思想。

## 7. CD 阶段：交付与部署

构建验证通过且操作为正式发布时，Build Runner 将网站打包为 website.tar.gz，上传 Artifact；Deploy Runner 下载同一份产物，再通过 SSH 发送至 ECS 的发布程序。最终由 Nginx 提供访问服务。

| 组件 | 职责 |
| --- | --- |
| Runner | 构建与执行部署任务 |
| Artifact | 跨 Job 存储与传递构建产物 |
| SSH | 安全连接远程服务器 |
| Variables | SHA、服务器地址等普通配置 |
| Secrets | SSH 私钥等敏感信息 |
| ECS | 承载生产网站 |
| Nginx | 提供网站访问服务 |

Artifact 类似不同任务之间的文件中转站，保证部署使用已经验证的产物。服务器端发布程序的内部替换及回滚逻辑仍需进一步查看。

## 8. 核心工程思想

| 工程思想 | 我的博客中的体现 |
| --- | --- |
| 配置驱动 | YAML 描述界面及工作流 |
| 职责分离 | CMS、Actions、ECS 各司其职 |
| 版本隔离 | SHA 锁定稳定源码 |
| 组件复用 | 使用成熟 CMS 与 Action |
| 自动化 | 替代重复的手动部署 |
| 质量门禁 | 验证失败则阻止部署 |
| 构建部署分离 | Artifact 传递产物 |
| 安全管理 | Secrets 管理敏感信息 |

未来可以在 Jeepay 自动化测试平台中通过 GitHub Actions 自动运行 pytest，将测试结果作为软件发布前的质量门禁。

## 9. 个人博客完整 CI/CD 流程图

```mermaid
flowchart TD
    subgraph CMS["01 · 内容管理"]
        A[编写文章]
        P[".pages.yml"] --> B[Pages CMS]
        A --> B
        B -->|保存到 GitHub| C["diary-content"]
        C --> D[保存待发布状态]
        D --> E[选择构建或发布]
    end
    subgraph Trigger["02 · 工作流触发"]
        E -->|GitHub API| F[GitHub Actions]
        F --> G[workflow_dispatch]
        Y[工作流配置] --> H[Build Runner]
        G --> H
    end
    subgraph CI["03 · CI 自动构建与验证"]
        H --> I[校验请求]
        S[稳定版本 SHA] --> J[检出网站代码]
        I --> J
        J --> K[检出文章]
        C --> K
        K --> L[安装依赖]
        L --> M[清理旧文章]
        M --> N[同步文章和图片]
        N --> O[VitePress 构建]
        O --> Q{验证通过？}
    end
    Q -->|失败| X[终止并报错]
    Q -->|成功| R{操作类型}
    R -->|仅检查| Z[结束检查]
    subgraph CD["04 · CD 自动交付与部署"]
        R -->|正式发布| T[打包产物]
        T --> U[上传 Artifact]
        U --> V[下载产物]
        V --> W[通过 SSH 传输]
        W --> AA[阿里云 ECS]
        AA --> AB[运行发布程序]
        AB --> AC[更新静态网站]
    end
    subgraph Production["05 · 生产环境"]
        AC --> AD[Nginx]
        AD -->|HTTPS| AE[访问博客]
    end
```

> 三个核心控制入口：.pages.yml 决定如何管理内容与触发任务；deploy-ecs-diary.yml 决定任务如何执行；`BLOG_SOURCE_SHA` 决定使用哪个版本的网站源码。

参考：[Pages CMS 开源仓库](https://github.com/pages-cms/pages-cms) · [GitHub Actions 官方文档](https://docs.github.com/en/actions)
