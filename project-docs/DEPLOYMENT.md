# GitHub Pages 部署

## 首次发布

1. 检查站名、个人简介、GitHub 链接及示例文章。
2. 本地执行 `npm ci`、`npm run build` 并预览。
3. 在 GitHub 仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**。
4. 提交代码并推送到默认发布分支（模板同时支持 `main` 和 `master`，正式使用可只保留实际分支）。
5. 在 Actions 中检查 `Deploy blog to GitHub Pages`，成功后以部署结果返回的网址为准。

当前 Git remote 指向 `yuyuxianxian74-debug/blog`，未设置自定义域名时，预期项目网址是 `https://yuyuxianxian74-debug.github.io/blog/`。本地初始化不代表已经发布。

## 工作流说明

- 使用 Node.js 22 和 `npm ci`，依赖来自锁文件。
- `actions/configure-pages` 获取 Pages 的实际 `base_path`。
- 构建步骤通过 `SITE_BASE` 传入路径，项目站点如 `/blog/`，根站点或自定义域名一般为 `/`。
- 构建上传 `docs/.vitepress/dist`，部署任务仅获得 Pages 与 OIDC 所需权限。
- `fetch-depth: 0` 为文章更新时间提供 Git 历史。
- 可在 Actions 页面手动触发工作流；部署失败时先检查 Pages 设置、权限与构建日志。

## 本地验证子路径

Git Bash：

```bash
SITE_BASE=/blog/ npm run build
npm run preview
```

PowerShell：

```powershell
$env:SITE_BASE = '/blog/'
npm run build
npm run preview
# 退出预览后清除变量
Remove-Item Env:SITE_BASE
```

预览时打开终端显示的 `/blog/` 地址。检查首页、文章列表、文章详情、搜索结果、favicon 与深色切换。随后清除变量，重新执行 `npm run build` 可恢复根路径产物。

## 参考

- [VitePress 官方部署文档](https://vitepress.dev/guide/deploy)
- [GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Trae 官方规则说明](https://docs.trae.cn/ide_rules)
