# Utility Hub（智能在线工具站）

这是一个可通过 GitHub 网页上传、由 Cloudflare Pages 构建发布的 Astro 项目。无需在本地安装 Node.js。

本站共 **110 个页面**：9 个智能工作台（hub 总览：文本、数据、编解码、颜色、图片、PDF、文件、安全、SQLite）+ 每个功能单独一页（文本 23、数据 40、编解码 19、颜色 8、安全 7、计算 2、二维码与条码 2），支持粘贴即识别、最近使用与收藏，全部本地处理、不上传。详细目录与已删除功能见 [TOOL-CATALOG.md](./TOOL-CATALOG.md)。

本次删除：手机自带计算器类功能与智能计算换算 hub（仅保留日期间隔、贷款月供）、大小写切换（转大写、转小写）、琐碎排序/反转（行排序、行反转、文本反转）、随机颜色、列表随机打乱。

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
npm test     # 冒烟测试：覆盖 JSON/颜色等分组操作与各工作台 UI
npm run build
npm run preview
```
