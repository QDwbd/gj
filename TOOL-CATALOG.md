# 工具目录

本站共 **110 个页面**：9 个智能工作台（hub 总览页）+ 每个功能单独一页。hub 负责智能识别与聚合入口，单页负责一个具体功能，全部本地处理、不上传。

- 已删除单个 UUID 生成，只保留批量 UUID（[/tools/uuid-bulk/](/tools/uuid-bulk/)）。
- 原智能码生成（smart-qr）已拆分为二维码与条码两个独立页面：[/tools/qr-generator/](/tools/qr-generator/)、[/tools/barcode-generator/](/tools/barcode-generator/)，码生成支持渐变。
- 本次删除：手机自带计算器类功能与智能计算换算 hub（仅保留日期间隔、贷款月供）、大小写切换（转大写、转小写）、琐碎排序/反转（行排序、行反转、文本反转）、随机颜色、列表随机打乱；详见文末“已删除的功能”。
- 每个功能页的链接格式均为 `/tools/<slug>/`。

## 文本工具（24 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能文本工作台 | `/tools/smart-text/` | 文本处理总览：粘贴即统计、自动识别格式，聚合本组全部功能 |
| 字数统计 | `/tools/text-count/` | 统计字符数、单词数、行数与段落数 |
| 文本差异对比 | `/tools/text-diff/` | 逐行对比两段文本，标出新增、删除与修改的行 |
| 行去重 | `/tools/line-dedupe/` | 删除重复行，只保留第一次出现的内容 |
| 清理行首尾空格 | `/tools/trim-lines/` | 去掉每一行开头和结尾的多余空白 |
| 删除空白行 | `/tools/blank-lines/` | 移除文本中的空行 |
| 文本清理 | `/tools/text-clean/` | 统一换行、去除多余空格与不可见字符 |
| 列表重复项分析 | `/tools/list-duplicates/` | 找出重复内容并统计各出现次数 |
| 列表分组切片 | `/tools/list-chunk/` | 按指定数量把长列表切成若干小段 |
| 名单随机抽取 | `/tools/list-random-pick/` | 从名单中随机抽出指定数量的中选者 |
| 名单随机分组 | `/tools/list-group-random/` | 把名单随机分成若干组 |
| 标题格式 | `/tools/case-title/` | 每个单词首字母大写 |
| 句首大写 | `/tools/case-sentence/` | 每句话的首字母大写 |
| 查找替换 | `/tools/text-replace/` | 批量替换文本内容，支持正则表达式 |
| Slug 生成 | `/tools/text-to-slug/` | 标题转成 URL 友好的 slug |
| 逗号转行 | `/tools/comma-to-lines/` | 逗号分隔内容拆成一行一个 |
| 行转逗号 | `/tools/lines-to-comma/` | 多行内容合并成逗号分隔的一行 |
| 正则转义 | `/tools/text-escape-regex/` | 给正则特殊字符加反斜杠 |
| 唯一单词 | `/tools/text-unique-words/` | 提取文本中不重复的单词 |
| 正则过滤 | `/tools/text-filter/` | 用正则只保留匹配的行 |
| 批量加前缀 | `/tools/text-prefix/` | 给每一行统一加前缀 |
| 批量加后缀 | `/tools/text-suffix/` | 给每一行统一加后缀 |
| 逐行加引号 | `/tools/text-wrap-quotes/` | 给每一行首尾加引号 |
| 子字符串提取 | `/tools/substring-extract/` | 按起止标记截取中间内容 |

## 开发者工具：数据（41 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能数据工作台 | `/tools/smart-data/` | 数据处理总览：自动识别 JSON/YAML/XML/CSV/INI，聚合本组全部功能 |
| JSON 格式化 | `/tools/json-format/` | 压缩 JSON 按缩进展开 |
| JSON 压缩 | `/tools/json-minify/` | JSON 去空白压成一行 |
| JSON 校验 | `/tools/json-validate/` | 检查 JSON 语法合法性并指出错误位置 |
| JSON 键排序 | `/tools/json-key-sort/` | 按字母顺序重排对象键 |
| JSON 字符串化 | `/tools/json-stringify/` | JSON 转成带转义的字符串 |
| JSON 反字符串化 | `/tools/json-unstringify/` | 转义后的 JSON 字符串还原为对象 |
| JSON 数组去重 | `/tools/json-array-dedupe/` | 删除数组中的重复元素 |
| JSON 字段提取 | `/tools/json-pick-fields/` | 只保留指定的字段 |
| JSON 合并 | `/tools/json-merge/` | 两个 JSON 对象深度合并 |
| JSON Lines 合并 | `/tools/json-lines-merge/` | 多行 JSON 对象合并成数组 |
| JSON 转数组 | `/tools/json-to-array/` | 对象的值或键值对转成数组 |
| JSON 扁平化 | `/tools/json-flatten/` | 嵌套对象拍平成带路径的单层键值对 |
| JSON 反扁平化 | `/tools/json-unflatten/` | 带路径的扁平键还原成嵌套对象 |
| JSON 转 YAML | `/tools/json-to-yaml/` | JSON 转 YAML 配置格式 |
| YAML 转 JSON | `/tools/yaml-to-json/` | YAML 解析成 JSON |
| JSON 转 XML | `/tools/json-to-xml/` | JSON 对象转 XML 文档 |
| XML 转 JSON | `/tools/xml-to-json/` | XML 解析成 JSON 对象 |
| XML 格式化 | `/tools/xml-format/` | XML 按层级缩进展开 |
| XML 压缩 | `/tools/xml-minify/` | XML 去空白压成一行 |
| XML 转义 | `/tools/xml-escape/` | `<>&` 等转成 XML 实体 |
| XML 反转义 | `/tools/xml-unescape/` | XML 实体还原为原始字符 |
| CSV 转 JSON | `/tools/csv-to-json/` | CSV 表格转 JSON 数组 |
| JSON 转 CSV | `/tools/json-to-csv/` | JSON 数组转 CSV 表格 |
| INI 转 JSON | `/tools/ini-to-json/` | INI 配置解析成 JSON |
| JSON 转 INI | `/tools/json-to-ini/` | JSON 对象写成 INI 配置 |
| Cookie 转 JSON | `/tools/cookie-to-json/` | Cookie 字符串解析成键值对象 |
| URL 参数转 JSON | `/tools/url-params-to-json/` | 网址查询参数解析成 JSON |
| 列表转 JSON | `/tools/list-to-json/` | 每行文本转 JSON 数组 |
| JSON 转列表 | `/tools/json-to-list/` | JSON 数组转每行一个的文本列表 |
| JSON 转 JS 对象 | `/tools/json-to-js-object/` | 生成 JavaScript 对象字面量 |
| JSON 转 TypeScript | `/tools/json-to-typescript/` | 按结构生成 TypeScript 接口 |
| JSON 转 Go | `/tools/json-to-go/` | 按结构生成 Go 结构体 |
| JSON 转 Rust | `/tools/json-to-rust/` | 按结构生成 Rust 结构体 |
| JSON 转 C++ | `/tools/json-to-cpp/` | 按结构生成 C++ 结构体 |
| JSON 转 Java | `/tools/json-to-java/` | 按结构生成 Java 类 |
| JSON 转 Kotlin | `/tools/json-to-kotlin/` | 按结构生成 Kotlin 数据类 |
| JSON 转 C# | `/tools/json-to-csharp/` | 按结构生成 C# 类 |
| JSON 转 PHP | `/tools/json-to-php/` | 按结构生成 PHP 数组 |
| JSON 转 SQL 表 | `/tools/json-to-sql-table/` | 按 JSON 数组生成建表与插入语句 |
| JSON 转 HTML 表格 | `/tools/json-to-html-table/` | JSON 数组渲染成 HTML 表格 |

## 开发者工具：编解码（20 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能编解码中心 | `/tools/smart-codec/` | 编解码总览：粘贴即自动识别格式，一键解码 |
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

## 图片工具：颜色与码生成（12 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能颜色工作台 | `/tools/smart-color/` | 颜色工具总览：HEX/RGB/HSL 互转、对比度与配色 |
| HEX 转 RGB | `/tools/color-hex-rgb/` | `#RRGGBB` 转 RGB 数值 |
| RGB 转 HEX | `/tools/color-rgb-hex/` | RGB 数值转 `#RRGGBB` |
| RGB 转 HSL | `/tools/color-rgb-hsl/` | RGB 转色相、饱和度、亮度 |
| HSL 转 RGB | `/tools/color-hsl-rgb/` | HSL 转回 RGB 数值 |
| 颜色对比度 | `/tools/color-contrast/` | 计算两色对比度，判断文字可读性 |
| 颜色亮度 | `/tools/color-luminance/` | 计算颜色的相对亮度值 |
| 颜色反色 | `/tools/color-invert/` | 求给定颜色的互补反色 |
| 配色板生成 | `/tools/color-palette/` | 以主色生成协调的配色方案 |
| 智能图片工作台 | `/tools/smart-image/` | 图片处理总览：裁剪、旋转、调色、滤镜、尺寸、格式转换、Base64 互转、SVG 转 PNG |
| 二维码生成 | `/tools/qr-generator/` | 文字或网址生成二维码，支持颜色与渐变，下载 PNG |
| 条码生成 | `/tools/barcode-generator/` | 生成 Code 128、EAN-13、EAN-8、UPC-A 等条码，支持颜色与渐变，下载 PNG |

## 安全与生成器（8 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能安全生成器 | `/tools/smart-security/` | 安全工具总览：密码、UUID、哈希，本地计算 |
| 随机密码 | `/tools/password-gen/` | 按长度与字符集生成高强度随机密码 |
| 批量 UUID | `/tools/uuid-bulk/` | 一次生成多个 UUID，可指定数量与版本 |
| 密码强度 | `/tools/password-strength/` | 评估密码强度并给出改进建议 |
| SHA-256 哈希 | `/tools/hash-sha256/` | 计算文本的 SHA-256 摘要 |
| SHA-1 哈希 | `/tools/hash-sha1/` | 计算文本的 SHA-1 摘要 |
| SHA-512 哈希 | `/tools/hash-sha512/` | 计算文本的 SHA-512 摘要 |
| HMAC-SHA256 | `/tools/hmac-sha256/` | 用密钥对文本做 HMAC-SHA256 签名 |

## 数学与数字（2 页）

仅保留日期间隔与贷款月供两个计算功能，其余计算类功能与智能计算换算 hub 已删除（见文末“已删除的功能”）。

| 页面 | 路径 | 用途 |
|---|---|---|
| 日期间隔 | `/tools/date-diff/` | 两个日期之间相差的天数 |
| 贷款月供 | `/tools/loan-payment/` | 按本金、利率与年限算等额本息月供 |

## 文件工具与数据库工具（3 页）

| 页面 | 路径 | 用途 |
|---|---|---|
| 智能 PDF 工作台 | `/tools/smart-pdf/` | 合并多个 PDF、页面重排/删除/旋转、指定页面转 PNG 打包 ZIP |
| 智能文件工作台 | `/tools/smart-file/` | Excel 转 JSON、Excel 转 HTML 表格、JSON 转 Excel |
| SQLite 智能数据库 | `/tools/smart-db/` | 在浏览器中打开数据库、执行 SQL 查询与修改并导出 |

## 智能识别

首页智能粘贴框与各工作台顶部的“智能识别”按内容特征推荐：

- `{"a": 1}` / `[1, 2]` → 智能数据工作台（JSON 格式化）
- `https://example.com/?a=1` → 智能编解码中心（URL 解析）
- `eyJ…` → 智能编解码中心（JWT 解码）
- `#4263EB` → 智能颜色工作台
- 含逗号换行的 CSV → 智能数据工作台
- 含 `%XX` → 智能编解码中心（URL 解码）
- 纯 Base64 → 智能编解码中心（Base64 解码）

识别后内容通过 `?q=` 参数或 sessionStorage 带到目标工作台，自动填入。

## 已删除的功能

以下功能不再有单独页面（引擎里的旧处理逻辑保留作兼容，不再暴露入口）：

- 单个 UUID 生成（只保留批量 UUID）
- 原智能码生成 hub（smart-qr），已拆为二维码与条码两个独立页面
- 摩斯电码、ROT13 / ROT47、凯撒密码
- 罗马数字、阶乘、质数判断、最大公约数/最小公倍数单页
- Unix 权限、Cron 说明、HTTP 状态码 / MIME / 端口 / HTTP 方法等纯查表
- SVG 压缩、SVG 转 Data URI 单页
- 本机 IP 查询（依赖外部服务）
- 音频播放器、视频变速、屏幕录制
- 图片的 20 多个单滤镜页（亮度、对比度、饱和度、模糊、锐化、像素化、浮雕、晕影、边框等，已合并进智能图片工作台的处理模式选择器）
- 手机自带计算器类功能：表达式计算器、百分比计算、变化率计算、平均数、中位数、求和、随机数、进制转换、数字舍入、单位换算、温度换算、星期查询、日期转时间戳、时间戳转日期、数字格式化、字节换算、BMI 计算、热量估算、小费计算、折扣计算、AA 分账，以及智能计算换算 hub（smart-calc）；仅保留日期间隔与贷款月供
- 大小写切换：转大写、转小写
- 琐碎排序/反转：行排序、行反转、文本反转；随机颜色；列表随机打乱
