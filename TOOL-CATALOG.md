# 工具目录

本站共 **35 个页面**：6 个智能工作台（hub 总览页）+ 每个功能单独一页。hub 负责聚合入口与功能切换，单页负责一个具体功能，全部本地处理、不上传。

- 已删除单个 UUID 生成，只保留批量 UUID（[/tools/uuid-bulk/](/tools/uuid-bulk/)）。
- 原智能码生成（smart-qr）已拆分为二维码与条码两个独立页面：[/tools/qr-generator/](/tools/qr-generator/)、[/tools/barcode-generator/](/tools/barcode-generator/)，码生成支持渐变。
- 本次删除：手机自带计算器类功能与智能计算换算 hub（含日期间隔、贷款月供）、大小写切换（转大写、转小写）、琐碎排序/反转（行排序、行反转、文本反转）、随机颜色、列表随机打乱；详见文末“已删除的功能”。
- 每个功能页的链接格式均为 `/tools/<slug>/`。

## 开发者工具：编解码（20 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能编解码中心 | `/tools/smart-codec/` | 编解码总览：自动判断格式，一键解码，也可手动选择功能 |
| URL 编码 | `/tools/url-encode/` | 中文与特殊字符转百分号编码 |
| URL 解码 | `/tools/url-decode/` | 百分号编码还原为原始字符 |
| URL 解析 | `/tools/url-parse/` | 拆解协议、域名、路径、参数与锚点 |
| 查询参数解析 | `/tools/querystring-parse/` | 查询字符串解析成键值对 |
| 查询参数拼接 | `/tools/querystring-build/` | 键值对拼成 URL 查询字符串 |
| Base64 编码 | `/tools/base64-encode/` | 文本编码为 Base64 字符串 |
| Base64 解码 | `/tools/base64-decode/` | Base64 还原为原始文本 |
| Base64URL 编码 | `/tools/base64url-encode/` | URL 安全的 Base64 编码 |
| Base64URL 解码 | `/tools/base64url-decode/` | 解码 URL 安全的 Base64 |
| 十六进制编码 | `/tools/hex-encode/` | 文本转十六进制表示 |
| 十六进制解码 | `/tools/hex-decode/` | 十六进制还原为文本 |
| 二进制编码 | `/tools/binary-encode/` | 文本转 0/1 二进制串 |
| 二进制解码 | `/tools/binary-decode/` | 二进制串还原为文本 |
| Unicode 查看 | `/tools/unicode-inspect/` | 逐字符查看 Unicode 码点 |
| Unicode 转义 | `/tools/unicode-escape/` | 字符转 `\uXXXX` 转义序列 |
| Unicode 反转义 | `/tools/unicode-unescape/` | `\uXXXX` 转义序列还原为字符 |
| HTML 编码 | `/tools/html-encode/` | `<>&` 等转 HTML 实体 |
| HTML 解码 | `/tools/html-decode/` | HTML 实体还原为原始字符 |
| JWT 解码 | `/tools/jwt-decode/` | 解析 JWT 头部与载荷，不校验签名 |

## 图片工具（3 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能图片工作台 | `/tools/smart-image/` | 图片处理总览：裁剪、旋转、调色、滤镜、尺寸、格式转换、Base64 互转、SVG 转 PNG |
| 二维码生成 | `/tools/qr-generator/` | 文字或网址生成二维码，支持颜色与渐变，下载 PNG |
| 条码生成 | `/tools/barcode-generator/` | 生成 Code 128、EAN-13、EAN-8、UPC-A 等条码，支持颜色与渐变，下载 PNG |

## 安全与生成器（9 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能安全生成器 | `/tools/smart-security/` | 安全工具总览：密码、UUID、哈希，本地计算 |
| 随机密码 | `/tools/password-gen/` | 按长度与字符集生成高强度随机密码 |
| 批量 UUID | `/tools/uuid-bulk/` | 一次生成多个 UUID，可指定数量与版本 |
| 密钥对生成 | `/tools/keypair-gen/` | 本地生成 RSA/ECDSA/Ed25519/ECDH/X25519 密钥对，PEM 格式可复制与下载 |
| 密码强度 | `/tools/password-strength/` | 评估密码强度并给出改进建议 |
| SHA-256 哈希 | `/tools/hash-sha256/` | 计算文本的 SHA-256 摘要 |
| SHA-1 哈希 | `/tools/hash-sha1/` | 计算文本的 SHA-1 摘要 |
| SHA-512 哈希 | `/tools/hash-sha512/` | 计算文本的 SHA-512 摘要 |
| HMAC-SHA256 | `/tools/hmac-sha256/` | 用密钥对文本做 HMAC-SHA256 签名 |

## 文件工具与数据库工具（3 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能 PDF 工作台 | `/tools/smart-pdf/` | 合并多个 PDF、页面重排/删除/旋转、指定页面转 PNG 打包 ZIP |
| 智能文件工作台 | `/tools/smart-file/` | Excel 转 JSON、Excel 转 HTML 表格、JSON 转 Excel |
| SQLite 智能数据库 | `/tools/smart-db/` | 在浏览器中打开数据库、执行 SQL 查询与修改并导出 |

## 打开即用

首页打开就是全部工具：搜索框输入关键词直达目标工具，工作台内可通过下拉切换同类功能；也可以用 `?q=` 参数把内容带进工具页，打开后直接处理。

- `https://example.com/?a=1` → 智能编解码中心（URL 解析）
- `eyJ…` → 智能编解码中心（JWT 解码）
- 含 `%XX` → 智能编解码中心（URL 解码）
- 纯 Base64 → 智能编解码中心（Base64 解码）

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
- 图片的 20 多个单滤镜页（亮度、对比度、饱和度、模糊、锐化、像素化、浮雕、晕影、边框等，已合并进智能图片工作台的处理模式选择器）
- 智能颜色工作台及 8 个颜色工具：HEX 转 RGB、RGB 转 HEX、RGB 转 HSL、HSL 转 RGB、颜色对比度、颜色亮度、颜色反色、配色板生成
- 智能文本工作台及 23 个文本工具：字数统计、文本差异对比、行去重、清理行首尾空格、删除空白行、文本清理、列表重复项分析、列表分组切片、名单随机抽取、名单随机分组、标题格式、句首大写、查找替换、Slug 生成、逗号转行、行转逗号、正则转义、唯一单词、正则过滤、批量加前缀、批量加后缀、逐行加引号、子字符串提取
- 智能数据工作台及 40 个数据工具：JSON 格式化、JSON 压缩、JSON 校验、JSON 键排序、JSON 字符串化、JSON 反字符串化、JSON 数组去重、JSON 字段提取、JSON 合并、JSON Lines 合并、JSON 转数组、JSON 扁平化、JSON 反扁平化、JSON 转 YAML、YAML 转 JSON、JSON 转 XML、XML 转 JSON、XML 格式化、XML 压缩、XML 转义、XML 反转义、CSV 转 JSON、JSON 转 CSV、INI 转 JSON、JSON 转 INI、Cookie 转 JSON、URL 参数转 JSON、列表转 JSON、JSON 转列表、JSON 转 JS 对象、JSON 转 TypeScript、JSON 转 Go、JSON 转 Rust、JSON 转 C++、JSON 转 Java、JSON 转 Kotlin、JSON 转 C#、JSON 转 PHP、JSON 转 SQL 表、JSON 转 HTML 表格
- 手机自带计算器类功能：表达式计算器、百分比计算、变化率计算、平均数、中位数、求和、随机数、进制转换、数字舍入、单位换算、温度换算、星期查询、日期转时间戳、时间戳转日期、数字格式化、字节换算、BMI 计算、热量估算、小费计算、折扣计算、AA 分账、日期间隔、贷款月供，以及智能计算换算 hub（smart-calc）
- 大小写切换：转大写、转小写
- 琐碎排序/反转：行排序、行反转、文本反转；随机颜色；列表随机打乱
