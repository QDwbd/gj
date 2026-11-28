# Utility Hub（智能在线工具站）

这是一个可通过 GitHub 网页上传、由 Cloudflare Pages 构建发布的 Astro 项目。无需在本地安装 Node.js。

本站共 **41 个工具**，全部是单独的量身定做页面（开发者工具 13、安全与生成器 8、图片工具 5、PDF 工具 6、文档转换 3、表格工具 5、数据库工具 1），支持搜索直达，支持最近使用与收藏，全部本地处理、不上传。详细目录见 [TOOL-CATALOG.md](./TOOL-CATALOG.md)。

## GitHub + Cloudflare Pages 部署
1. 在 GitHub 网页创建一个新仓库，例如 `utility-hub`（不要覆盖已有的博客仓库）。
2. 解压本项目 ZIP，在 GitHub 仓库点击 **Add file → Upload files**，上传项目内所有文件和文件夹中的内容，提交到 `main`。
3. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择新仓库。
4. 构建配置：
   - Framework preset：Astro（若未自动识别）
   - Build command：`npm run build`
   - Build output directory：`dist`
5. 点击 Save and Deploy。以后推送到 `main` 会自动重新部署。
6. 部署成功后，在 Pages 项目的 **Custom domains** 中绑定子域名或专门用于工具站的域名。
7. 站点域名已设为 `https://没用的功能.肏.top`（`astro.config.mjs`），换域名时改这里再提交一次。

## 本地开发与测试

```bash
npm install
npm test     # 冒烟测试：覆盖各分组操作与各工具页 UI
npm run build
npm run preview
```
