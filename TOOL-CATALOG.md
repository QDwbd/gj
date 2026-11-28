# 工具目录

本站共 **42 个工具**，全部是单独的量身定做页面。每个工具页负责一个具体功能，全部本地处理、不上传。

- 每个功能页的链接格式均为 `/tools/<slug>/`。

## 开发者工具：编解码（14 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| URL 编解码 | `/tools/url-codec/` | 百分号编码与解码，可切换方向 |
| URL 解析 | `/tools/url-parse/` | 拆解协议、域名、路径、参数与锚点 |
| 查询参数解析 | `/tools/querystring-parse/` | 查询字符串解析成键值对 |
| 查询参数拼接 | `/tools/querystring-build/` | 键值对拼成 URL 查询字符串 |
| Base64 编解码 | `/tools/base64-codec/` | 文本与 Base64 字符串互转，可切换方向 |
| Base64URL 编解码 | `/tools/base64url-codec/` | URL 安全的 Base64 编解码 |
| 十六进制编解码 | `/tools/hex-codec/` | 文本与十六进制互转，可切换方向 |
| 二进制编解码 | `/tools/binary-codec/` | 文本与 0/1 二进制串互转，可切换方向 |
| Unicode 查看 | `/tools/unicode-inspect/` | 逐字符查看 Unicode 码点 |
| Unicode 转义 / 反转义 | `/tools/unicode-codec/` | 字符与 `\uXXXX` 转义序列互转，可切换方向 |
| HTML 编解码 | `/tools/html-codec/` | HTML 实体编码与解码，可切换方向 |
| JWT 解码 | `/tools/jwt-decode/` | 解析 JWT 头部与载荷，不校验签名 |
| 文件阅读器 | `/tools/file-reader/` | 打开常见文本文件直接阅读，带行号与语法高亮；未列出的后缀只要是纯文本也能打开 |
| 文件编辑器 | `/tools/file-editor/` | 打开常见文本文件直接编辑，改完保存下载；未列出的后缀只要是纯文本也能打开 |

## 图片工具（5 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 二维码生成 | `/tools/qr-generator/` | 文字或网址生成二维码，支持颜色与渐变，下载 PNG |
| 条码生成 | `/tools/barcode-generator/` | 生成 Code 128、EAN-13、EAN-8、UPC-A 等条码，支持颜色与渐变，下载 PNG |
| 图片与 Base64 互转 | `/tools/image-base64-codec/` | 图片与 Base64 / Data URL 双向互转，可复制结果或下载图片 |
| SVG 转 PNG | `/tools/svg-to-png/` | SVG 源码渲染为 PNG 图片，可指定宽高 |
| 专业图片处理 | `/tools/image-lab/` | 批量处理、尺寸裁切、滤镜与水印，16 种处理模式 |

## PDF 工具（6 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 合并 PDF | `/tools/pdf-merge/` | 合并 2–20 个 PDF 文件，按选择顺序输出 |
| 页面整理 | `/tools/pdf-page-editor/` | 重排、删除、旋转 PDF 页面，按页码顺序输出 |
| PDF 转图片 | `/tools/pdf-to-images/` | PDF 页面渲染为 PNG 并打包下载 |
| 图片转 PDF | `/tools/images-to-pdf/` | 多张图片合并生成一个 PDF 并下载 |
| PDF 提取文字 | `/tools/pdf-to-text/` | 提取 PDF 全部页面的文字，可复制 |
| PDF 拆分 | `/tools/pdf-split/` | 按页把一个 PDF 拆成多个 PDF 并打包下载 |

## 文档转换（3 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| Word 转文本 | `/tools/docx-to-text/` | DOCX 文档提取为纯文本，可复制 |
| Markdown 转 HTML | `/tools/markdown-to-html/` | Markdown 渲染为 HTML，可复制代码 |
| TXT 转 PDF | `/tools/txt-to-pdf/` | 纯文本生成 PDF 并下载 |

## 表格工具（5 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| Excel 转 JSON | `/tools/excel-to-json/` | XLSX 工作表转换成 JSON 数据 |
| Excel 转 HTML 表格 | `/tools/excel-to-html/` | XLSX 工作表转换成 HTML 表格 |
| JSON 转 Excel | `/tools/json-to-excel/` | JSON 对象数组生成 XLSX 工作簿并下载 |
| CSV 转 Excel | `/tools/csv-to-excel/` | CSV 表格生成 XLSX 工作簿并下载 |
| Excel 转 CSV | `/tools/excel-to-csv/` | XLSX 工作表转换成 CSV 文本并下载 |

## 数据库工具（1 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| SQLite 数据库 | `/tools/sqlite-browser/` | 浏览器中打开 SQLite 数据库、执行 SQL 查询与修改并导出 |

## 安全与生成器（8 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 随机密码 | `/tools/password-gen/` | 按长度与字符集生成高强度随机密码 |
| 批量 UUID | `/tools/uuid-bulk/` | 一次生成多个 UUID，可指定数量与版本 |
| 密钥对生成 | `/tools/keypair-gen/` | 本地生成 RSA/ECDSA/Ed25519/ECDH/X25519 密钥对，PEM 格式可复制与下载 |
| 密码强度 | `/tools/password-strength/` | 评估密码强度并给出改进建议 |
| SHA-256 哈希 | `/tools/hash-sha256/` | 计算文本的 SHA-256 摘要 |
| SHA-1 哈希 | `/tools/hash-sha1/` | 计算文本的 SHA-1 摘要 |
| SHA-512 哈希 | `/tools/hash-sha512/` | 计算文本的 SHA-512 摘要 |
| HMAC-SHA256 | `/tools/hmac-sha256/` | 用密钥对文本做 HMAC-SHA256 签名 |

## 搜索直达

首页打开就是全部工具：搜索框输入关键词直达目标工具；也可以用 `?q=` 参数把内容带进工具页，打开后直接处理。

- `https://example.com/?a=1` → URL 解析（`/tools/url-parse/?q=…`）
- `eyJ…` → JWT 解码（`/tools/jwt-decode/?q=…`）
- 含 `%XX` → URL 编解码（`/tools/url-codec/?q=…`）
- 纯 Base64 → Base64 编解码（`/tools/base64-codec/?q=…`）
