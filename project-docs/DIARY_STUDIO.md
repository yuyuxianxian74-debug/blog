# 电脑写作台

在博客源码目录运行 **npm run diary**，打开 **http://127.0.0.1:5186/**。可以填标题、选分类、写正文、插图和预览。草稿放在当前浏览器，草稿图片保存在本机的 **.diary-studio.local/images/**。

## 平时发文章

启用 GitHub 发布后，点「发布到线上」。写作台把这篇日记及其图片提交到 **diary-content** 分支，并触发主分支的发布工作流。GitHub Actions 以 **BLOG_SOURCE_SHA** 指定的已验收网站版本构建，ECS 只接收静态网站。工作流成功后，写作台显示文章链接。失败时可以修正配置后保留原网址重试，内容相同的提交会复用。

「生成部署包」仍可用于 Workbench 手动部署。构建成功后，文章写入电脑上的 Diary 目录，压缩包可在页面下载，或从 **.diary-studio.local/releases/** 取用。若已用 **npm run diary:baseline** 快照锁定版本，本地打包以该快照为准。

## 一次性配置

### GitHub

1. 把写作台和 **deploy-ecs-diary.yml** 纳入经过审核的源码版本，并发布到仓库的 **main**。先核对工作区，当前未提交的改动可能包含和发文无关的功能迭代。
2. 从仓库创建 **diary-content** 分支。写作台只在该分支下的 **diary-content/** 目录提交文章与图片。工作流读取该目录，并只部署分支最新一次提交。
3. 在 **Settings → Secrets and variables → Actions → Variables** 添加仓库变量 **BLOG_SOURCE_SHA**，值为线上已验收、已推送的完整 40 位 Git 提交 SHA。
4. 创建 GitHub Actions 环境 **ecs-diary-production**，将部署分支限定为 **main**。添加环境变量 **ECS_SSH_HOST**、**ECS_SSH_PORT**、**ECS_SSH_USER**，以及环境机密 **ECS_SSH_KEY** 和 **ECS_SSH_KNOWN_HOSTS**。端口填 ECS 实际 SSH 端口，用户使用专用发布账号。主机公钥从 ECS 控制台可信渠道核对后填入 known_hosts 格式，非标准端口使用带方括号和端口的主机字段。

### 阿里云 ECS

1. 通过 Workbench 创建专用 Unix 账号（例如 **blog-publisher**）。它只需要写 **/srv/whisper-mailbox**，不需要 sudo。将 **scripts/diary-studio/receive-release.sh** 安装为 root 所有、权限 **755** 的 **/usr/local/bin/whisper-mailbox-publish**，上传前保留 LF 换行。
2. 为 GitHub Actions 准备独立的部署密钥。把公钥加入发布用户的 **authorized_keys**。该行在公钥前加 **restrict,command="/usr/local/bin/whisper-mailbox-publish"** 和一个空格。私钥填进 GitHub 环境机密。确认所选 GitHub runner 可以连接 ECS 的实际 SSH 入口，按你的网络策略配置允许来源。
3. 用已上线站点初始化版本目录：

    install -d -m 755 -o blog-publisher -g blog-publisher /srv/whisper-mailbox
    install -d -m 755 -o blog-publisher -g blog-publisher /srv/whisper-mailbox/releases
    cp -a /usr/share/nginx/html/whisper-mailbox /srv/whisper-mailbox/releases/bootstrap
    ln -s /srv/whisper-mailbox/releases/bootstrap /srv/whisper-mailbox/current

4. 把提供博客文件的 Nginx 站点 **root** 改为 **/srv/whisper-mailbox/current**。保留原目录和原 Nginx 配置作为回退。如启用 SELinux，给新目录设置 Nginx 可读取的持久文件标签。运行 **nginx -t && systemctl reload nginx**，再从浏览器检查公开网站。

收到构建包后，ECS 会先在新目录解压，确认基本文件齐备，再切换站点。它还会通过 HTTPS 检查是否实际提供这次发布的版本。检查失败会切回上一版。

### Windows 电脑

电脑上可以使用 PATH 里的 GitHub CLI，也可以把官方的便携版 **gh.exe** 放到项目下的 **.diary-studio.local/tools/**。在 PowerShell 中进入博客目录后运行 **npm.cmd run diary:login**，在浏览器确认自己的 GitHub 账号，终端会接着设置 Git 凭据助手。确认仓库的 Git 提交人信息已设置。完成 GitHub 和 ECS 的一次性配置后，再运行：

    npm.cmd run diary:github

页面会出现「发布到线上」。先用一篇确认可以公开的日记验收链路。若看到等待超时，先查看 GitHub Actions 对应的运行记录，确认状态后再重试。

## 手动部署网站版本和 Bug 修复

按原来的流程在电脑改代码、验证、打包，再用 Workbench 上传。打包前以 **diary-content** 分支为准检查已发布文章和图片已同步，尤其在换电脑或上一次写作台没有收到发布结果时。完成 ECS 一次性设置后，可在 Workbench 的 Linux 终端用同一接收脚本发布已验收的压缩包，替换下例包名：

    sudo -u blog-publisher env SSH_ORIGINAL_COMMAND=whisper-mailbox-publish \
      /usr/local/bin/whisper-mailbox-publish < /home/新版部署包.tar.gz

验收完成后，把 GitHub 的 **BLOG_SOURCE_SHA** 更新为这次已上线的提交。使用本地快照打包时，再运行一次 **npm run diary:baseline**。这样下一篇文章会基于新版网站构建。
