# 分支管理与验收

| 分支 | 用途 |
| --- | --- |
| `main` | 网站源码和生产发布工作流的维护分支。功能修改通过 PR 进入。 |
| `develop` | 网站改动的默认开发基线和集成验收分支。 |
| `feature/*` | 从 `develop` 创建的大型功能分支，完成后通过 PR 合并回 `develop`。确认改动已合并后删除临时分支。 |
| `diary-content` | 文章、图片和 Pages CMS 配置。日常发文从这里保存和发布。 |

## 开发与合并

1. 网站开发前更新远端引用，基于最新 `origin/develop` 创建工作区。遇到未提交改动时先保留，避免用其他版本覆盖。
2. 准备合并 `develop → main` 时，先检查 PR 差异，等待 **Blog PR checks / Build blog** 成功，再由维护者验收。验收记录至少包含改动范围、检查结果和未验证项。
3. 改动 CI/CD 时，在合并前运行受影响的工作流并核对步骤结果。发布链路使用隔离环境或仅构建模式验证。仅构建成功时，验收记录要注明尚未验证的部署阶段。
4. 如维护者批准了直接面向 `main` 的紧急修复 PR，合并后将修复同步回 `develop`，再开始新的集成验收。

[PR 检查](../.github/workflows/blog-pr-check.yml)在 PR 目标为 `main` 或 `develop` 时，使用 Node.js 22 和锁文件安装依赖，将 `diary-content` 的内容装入候选网站，运行构建。该检查使用只读仓库权限，构建产物留在 Runner 内。

## 合并与发布

合并表示代码通过审查。生产发布还需维护者批准。网站改版获准上线时，记录原有 `BLOG_SOURCE_SHA`，将其更新到通过验收的网站提交，先运行「检查构建」，再运行「发布到博客」。文章更新沿用现有稳定 SHA。生产入口见 [ECS 发布工作流](../.github/workflows/deploy-ecs-diary.yml)。

## 首次启用

维护者先审查并合并引入此规范和 PR 检查的 PR，再从该 `main` 提交创建 `develop`。用一个 `develop → main` 的后续 PR 确认 GitHub Actions 能实际运行 **Blog PR checks / Build blog**，随后在 `main` 的分支保护中启用「必须通过 PR」和该状态检查。人工验收由维护者执行。此步骤适用于首次启用，避免在检查尚未出现时把它设为必需。
