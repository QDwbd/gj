# 工具目录

本站共 **40 个工具**，全部是单独的量身定做页面，没有智能工作台。每个工具页负责一个具体功能，全部本地处理、不上传。

- 已删除单个 UUID 生成，只保留批量 UUID（[/tools/uuid-bulk/](/tools/uuid-bulk/)）。
- 原智能码生成（smart-qr）已拆分为二维码与条码两个独立页面：[/tools/qr-generator/](/tools/qr-generator/)、[/tools/barcode-generator/](/tools/barcode-generator/)，码生成支持渐变。
- 本次删除：手机自带计算器类功能与智能计算换算 hub（含日期间隔、贷款月供）、大小写切换（转大写、转小写）、琐碎排序/反转（行排序、行反转、文本反转）、随机颜色、列表随机打乱；详见文末“已删除的功能”。
- 每个功能页的链接格式均为 `/tools/<slug>/`。

## 开发者工具：编解码（12 页）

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
| HTML 解码 | `/tools/html-decode/` | HTML 实体还原为原始字符 |
| JWT 解码 | `/tools/jwt-decode/` | 解析 JWT 头部与载荷，不校验签名 |

## 图片工具（5 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 二维码生成 | `/tools/qr-generator/` | 文字或网址生成二维码，支持颜色与渐变，下载 PNG |
| 条码生成 | `/tools/barcode-generator/` | 生成 Code 128、EAN-13、EAN-8、UPC-A 等条码，支持颜色与渐变，下载 PNG |
| 图片与 Base64 互转 | `/tools/image-base64-codec/` | 图片与 Base64 / Data URL 双向互转，可复制结果或下载图片 |
| SVG 转 PNG | `/tools/svg-to-png/` | SVG 源码渲染为 PNG 图片，可指定宽高 |
| 专业图片处理 | `/tools/image-lab/` | 批量处理、尺寸裁切、滤镜与水印，16 种处理模式（含图片编辑并入的棕褐色效果、角落水印） |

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

## 打开即用

首页打开就是全部工具：搜索框输入关键词直达目标工具；也可以用 `?q=` 参数把内容带进工具页，打开后直接处理。

- `https://example.com/?a=1` → URL 解析（`/tools/url-parse/?q=…`）
- `eyJ…` → JWT 解码（`/tools/jwt-decode/?q=…`）
- 含 `%XX` → URL 编解码（`/tools/url-codec/?q=…`）
- 纯 Base64 → Base64 编解码（`/tools/base64-codec/?q=…`）

## 已删除的功能

以下功能已彻底删除，不再有单独页面，引擎里的旧处理逻辑与入口也已一并清理：

- 单个 UUID 生成（只保留批量 UUID）
- 原智能码生成 hub（smart-qr），已拆为二维码与条码两个独立页面
- 摩斯电码、ROT13 / ROT47、凯撒密码
- 罗马数字、阶乘、质数判断、最大公约数/最小公倍数单页
- Unix 权限、Cron 说明、HTTP 状态码 / MIME / 端口 / HTTP 方法等纯查表
- SVG 压缩、SVG 转 Data URI 单页
- 本机 IP 查询（依赖外部服务）
- 音频播放器、视频变速、屏幕录制
- 图片的 20 多个单滤镜页（亮度、对比度、饱和度、模糊、锐化、像素化、浮雕、晕影、边框等，已随智能图片工作台一并删除）
- 智能颜色工作台及 8 个颜色工具：HEX 转 RGB、RGB 转 HEX、RGB 转 HSL、HSL 转 RGB、颜色对比度、颜色亮度、颜色反色、配色板生成
- 智能文本工作台及 23 个文本工具：字数统计、文本差异对比、行去重、清理行首尾空格、删除空白行、文本清理、列表重复项分析、列表分组切片、名单随机抽取、名单随机分组、标题格式、句首大写、查找替换、Slug 生成、逗号转行、行转逗号、正则转义、唯一单词、正则过滤、批量加前缀、批量加后缀、逐行加引号、子字符串提取
- 智能数据工作台及 40 个数据工具：JSON 格式化、JSON 压缩、JSON 校验、JSON 键排序、JSON 字符串化、JSON 反字符串化、JSON 数组去重、JSON 字段提取、JSON 合并、JSON Lines 合并、JSON 转数组、JSON 扁平化、JSON 反扁平化、JSON 转 YAML、YAML 转 JSON、JSON 转 XML、XML 转 JSON、XML 格式化、XML 压缩、XML 转义、XML 反转义、CSV 转 JSON、JSON 转 CSV、INI 转 JSON、JSON 转 INI、Cookie 转 JSON、URL 参数转 JSON、列表转 JSON、JSON 转列表、JSON 转 JS 对象、JSON 转 TypeScript、JSON 转 Go、JSON 转 Rust、JSON 转 C++、JSON 转 Java、JSON 转 Kotlin、JSON 转 C#、JSON 转 PHP、JSON 转 SQL 表、JSON 转 HTML 表格
- 手机自带计算器类功能：表达式计算器、百分比计算、变化率计算、平均数、中位数、求和、随机数、进制转换、数字舍入、单位换算、温度换算、星期查询、日期转时间戳、时间戳转日期、数字格式化、字节换算、BMI 计算、热量估算、小费计算、折扣计算、AA 分账、日期间隔、贷款月供，以及智能计算换算 hub（smart-calc）
- 6 个智能工作台：智能编解码中心（smart-codec）、智能安全生成器（smart-security）、智能图片工作台（smart-image）、智能 PDF 工作台（smart-pdf）、智能文件工作台（smart-file）、SQLite 智能数据库（smart-db）；工作台页本身已删除，其中的图片处理、PDF 合并、Excel 转换、SQLite 查询等功能已恢复为 12 个独立工具页（图片编辑、图片转 Base64、Base64 转图片、SVG 转 PNG、专业图片处理、合并 PDF、页面整理、PDF 转图片、Excel 转 JSON、Excel 转 HTML 表格、JSON 转 Excel、SQLite 数据库）；其中图片编辑的全部功能（亮度、对比度、旋转、裁剪、翻转、滤镜与水印）已并入专业图片处理，该页随后删除；其中图片转 Base64 与 Base64 转图片已合并为图片与 Base64 互转，现为 10 个
- 图片编辑（image-editor）：功能已并入专业图片处理（16 种模式，含棕褐色效果、角落水印），独立页已删除
- 7 对拆分的编解码工具已合并为 7 个可切换方向的编解码工具（URL 编解码、Base64 编解码、Base64URL 编解码、十六进制编解码、二进制编解码、Unicode 转义 / 反转义、HTML 编解码），独立的编码页与解码页（url-encode、url-decode、base64-encode、base64-decode、base64url-encode、base64url-decode、hex-encode、hex-decode、binary-encode、binary-decode、unicode-escape、unicode-unescape、html-encode、html-decode）已删除，引擎里的旧处理逻辑已并入新工具
- 图片转 Base64 与 Base64 转图片已合并为图片与 Base64 互转（image-base64-codec），两个方向一页内切换，可互换，独立页（image-to-base64、base64-to-image）已删除
- 大小写切换：转大写、转小写
- 琐碎排序/反转：行排序、行反转、文本反转；随机颜色；列表随机打乱
