export type Tool = { slug: string; name: string; category: string; description: string; operation: string };

export const tools: Tool[] = [
  {
    "slug": "smart-text",
    "name": "智能文本工作台",
    "category": "文本工具",
    "description": "智能文本处理中心：粘贴即统计、自动识别格式，一站完成行整理、大小写转换、查找替换、正则过滤、列表整理与文本对比，全部本地处理",
    "operation": "text-workbench"
  },
  {
    "slug": "text-count",
    "name": "字数统计",
    "category": "文本工具",
    "description": "统计字符数、单词数、行数与段落数，含空格与不含空格分开计",
    "operation": "text-count"
  },
  {
    "slug": "text-diff",
    "name": "文本差异对比",
    "category": "文本工具",
    "description": "逐行对比两段文本，标出新增、删除与修改的行",
    "operation": "text-diff"
  },
  {
    "slug": "line-dedupe",
    "name": "行去重",
    "category": "文本工具",
    "description": "删除重复行，只保留第一次出现的内容",
    "operation": "line-dedupe"
  },
  {
    "slug": "trim-lines",
    "name": "清理行首尾空格",
    "category": "文本工具",
    "description": "去掉每一行开头和结尾的多余空白",
    "operation": "trim-lines"
  },
  {
    "slug": "blank-lines",
    "name": "删除空白行",
    "category": "文本工具",
    "description": "移除文本中的空行，让内容更紧凑",
    "operation": "blank-lines"
  },
  {
    "slug": "text-clean",
    "name": "文本清理",
    "category": "文本工具",
    "description": "统一换行、去除多余空格与不可见字符，整理粘贴来的乱文本",
    "operation": "text-clean"
  },
  {
    "slug": "list-duplicates",
    "name": "列表重复项分析",
    "category": "文本工具",
    "description": "找出列表中重复出现的内容并统计各出现次数",
    "operation": "list-duplicates"
  },
  {
    "slug": "list-chunk",
    "name": "列表分组切片",
    "category": "文本工具",
    "description": "按指定数量把长列表切成若干小段",
    "operation": "list-chunk"
  },
  {
    "slug": "list-random-pick",
    "name": "名单随机抽取",
    "category": "文本工具",
    "description": "从名单中随机抽出指定数量的中选者",
    "operation": "list-random-pick"
  },
  {
    "slug": "list-group-random",
    "name": "名单随机分组",
    "category": "文本工具",
    "description": "把名单随机分成若干组，每组人数尽量均匀",
    "operation": "list-group-random"
  },
  {
    "slug": "case-title",
    "name": "标题格式",
    "category": "文本工具",
    "description": "把每个单词首字母大写，转成标题样式",
    "operation": "case-title"
  },
  {
    "slug": "case-sentence",
    "name": "句首大写",
    "category": "文本工具",
    "description": "每句话的首字母大写，其余保持原样",
    "operation": "case-sentence"
  },
  {
    "slug": "text-replace",
    "name": "查找替换",
    "category": "文本工具",
    "description": "批量替换文本中指定的内容，支持正则表达式",
    "operation": "text-replace"
  },
  {
    "slug": "text-to-slug",
    "name": "Slug 生成",
    "category": "文本工具",
    "description": "把标题转成 URL 友好的短横线小写 slug",
    "operation": "text-to-slug"
  },
  {
    "slug": "comma-to-lines",
    "name": "逗号转行",
    "category": "文本工具",
    "description": "把逗号分隔的内容拆成一行一个",
    "operation": "comma-to-lines"
  },
  {
    "slug": "lines-to-comma",
    "name": "行转逗号",
    "category": "文本工具",
    "description": "把多行内容合并成逗号分隔的一行",
    "operation": "lines-to-comma"
  },
  {
    "slug": "text-escape-regex",
    "name": "正则转义",
    "category": "文本工具",
    "description": "给正则特殊字符加反斜杠，安全拼进表达式",
    "operation": "text-escape-regex"
  },
  {
    "slug": "text-unique-words",
    "name": "唯一单词",
    "category": "文本工具",
    "description": "提取文本中不重复的单词并去重列出",
    "operation": "text-unique-words"
  },
  {
    "slug": "text-filter",
    "name": "正则过滤",
    "category": "文本工具",
    "description": "用正则表达式只保留匹配的行，快速筛出日志关键行",
    "operation": "text-filter"
  },
  {
    "slug": "text-prefix",
    "name": "批量加前缀",
    "category": "文本工具",
    "description": "给每一行统一加上相同的前缀",
    "operation": "text-prefix"
  },
  {
    "slug": "text-suffix",
    "name": "批量加后缀",
    "category": "文本工具",
    "description": "给每一行统一加上相同的后缀",
    "operation": "text-suffix"
  },
  {
    "slug": "text-wrap-quotes",
    "name": "逐行加引号",
    "category": "文本工具",
    "description": "给每一行首尾加上引号，方便拼成代码或 SQL",
    "operation": "text-wrap-quotes"
  },
  {
    "slug": "substring-extract",
    "name": "子字符串提取",
    "category": "文本工具",
    "description": "按起止标记截取两段标记之间的内容",
    "operation": "substring-extract"
  },
  {
    "slug": "smart-data",
    "name": "智能数据工作台",
    "category": "开发者工具",
    "description": "智能数据处理中心：自动识别 JSON/YAML/XML/CSV/INI，格式化、校验、结构转换、字段提取与代码模型生成，批量处理无需逐个打开",
    "operation": "json-workbench"
  },
  {
    "slug": "json-format",
    "name": "JSON 格式化",
    "category": "开发者工具",
    "description": "把压缩的 JSON 按缩进展开，美化排版便于阅读",
    "operation": "json-format"
  },
  {
    "slug": "json-minify",
    "name": "JSON 压缩",
    "category": "开发者工具",
    "description": "去掉 JSON 中的空白与换行，压成一行",
    "operation": "json-minify"
  },
  {
    "slug": "json-validate",
    "name": "JSON 校验",
    "category": "开发者工具",
    "description": "检查 JSON 语法是否合法，并指出错误位置",
    "operation": "json-validate"
  },
  {
    "slug": "json-key-sort",
    "name": "JSON 键排序",
    "category": "开发者工具",
    "description": "按字母顺序重排对象键，方便对比与归档",
    "operation": "json-key-sort"
  },
  {
    "slug": "json-stringify",
    "name": "JSON 字符串化",
    "category": "开发者工具",
    "description": "把 JSON 转成带转义的字符串，可直接嵌进代码",
    "operation": "json-stringify"
  },
  {
    "slug": "json-unstringify",
    "name": "JSON 反字符串化",
    "category": "开发者工具",
    "description": "把转义后的 JSON 字符串还原为对象",
    "operation": "json-unstringify"
  },
  {
    "slug": "json-array-dedupe",
    "name": "JSON 数组去重",
    "category": "开发者工具",
    "description": "删除数组中的重复元素，对象按内容判重",
    "operation": "json-array-dedupe"
  },
  {
    "slug": "json-pick-fields",
    "name": "JSON 字段提取",
    "category": "开发者工具",
    "description": "只保留指定的字段，快速裁剪大对象",
    "operation": "json-pick-fields"
  },
  {
    "slug": "json-merge",
    "name": "JSON 合并",
    "category": "开发者工具",
    "description": "把两个 JSON 对象深度合并，嵌套字段逐层覆盖",
    "operation": "json-merge"
  },
  {
    "slug": "json-lines-merge",
    "name": "JSON Lines 合并",
    "category": "开发者工具",
    "description": "把多行 JSON 对象合并成一个数组",
    "operation": "json-lines-merge"
  },
  {
    "slug": "json-to-array",
    "name": "JSON 转数组",
    "category": "开发者工具",
    "description": "把对象的值或键值对转成数组",
    "operation": "json-to-array"
  },
  {
    "slug": "json-flatten",
    "name": "JSON 扁平化",
    "category": "开发者工具",
    "description": "把嵌套对象拍平成带路径的单层键值对",
    "operation": "json-flatten"
  },
  {
    "slug": "json-unflatten",
    "name": "JSON 反扁平化",
    "category": "开发者工具",
    "description": "把带路径的扁平键还原成嵌套对象",
    "operation": "json-unflatten"
  },
  {
    "slug": "json-to-yaml",
    "name": "JSON 转 YAML",
    "category": "开发者工具",
    "description": "把 JSON 转换成 YAML 配置格式",
    "operation": "json-to-yaml"
  },
  {
    "slug": "yaml-to-json",
    "name": "YAML 转 JSON",
    "category": "开发者工具",
    "description": "把 YAML 解析成 JSON",
    "operation": "yaml-to-json"
  },
  {
    "slug": "json-to-xml",
    "name": "JSON 转 XML",
    "category": "开发者工具",
    "description": "把 JSON 对象转换成 XML 文档",
    "operation": "json-to-xml"
  },
  {
    "slug": "xml-to-json",
    "name": "XML 转 JSON",
    "category": "开发者工具",
    "description": "把 XML 解析成 JSON 对象",
    "operation": "xml-to-json"
  },
  {
    "slug": "xml-format",
    "name": "XML 格式化",
    "category": "开发者工具",
    "description": "把 XML 按层级缩进展开",
    "operation": "xml-format"
  },
  {
    "slug": "xml-minify",
    "name": "XML 压缩",
    "category": "开发者工具",
    "description": "去掉 XML 中的多余空白，压成一行",
    "operation": "xml-minify"
  },
  {
    "slug": "xml-escape",
    "name": "XML 转义",
    "category": "开发者工具",
    "description": "把 <>& 等字符转成 XML 实体",
    "operation": "xml-escape"
  },
  {
    "slug": "xml-unescape",
    "name": "XML 反转义",
    "category": "开发者工具",
    "description": "把 XML 实体还原为原始字符",
    "operation": "xml-unescape"
  },
  {
    "slug": "csv-to-json",
    "name": "CSV 转 JSON",
    "category": "开发者工具",
    "description": "把逗号分隔的表格转成 JSON 数组",
    "operation": "csv-to-json"
  },
  {
    "slug": "json-to-csv",
    "name": "JSON 转 CSV",
    "category": "开发者工具",
    "description": "把 JSON 数组转成 CSV 表格",
    "operation": "json-to-csv"
  },
  {
    "slug": "ini-to-json",
    "name": "INI 转 JSON",
    "category": "开发者工具",
    "description": "把 INI 配置文件解析成 JSON",
    "operation": "ini-to-json"
  },
  {
    "slug": "json-to-ini",
    "name": "JSON 转 INI",
    "category": "开发者工具",
    "description": "把 JSON 对象写成 INI 配置格式",
    "operation": "json-to-ini"
  },
  {
    "slug": "cookie-to-json",
    "name": "Cookie 转 JSON",
    "category": "开发者工具",
    "description": "把 Cookie 字符串解析成键值对象",
    "operation": "cookie-to-json"
  },
  {
    "slug": "url-params-to-json",
    "name": "URL 参数转 JSON",
    "category": "开发者工具",
    "description": "把网址查询参数解析成 JSON 对象",
    "operation": "url-params-to-json"
  },
  {
    "slug": "list-to-json",
    "name": "列表转 JSON",
    "category": "开发者工具",
    "description": "把每行文本转成 JSON 数组",
    "operation": "list-to-json"
  },
  {
    "slug": "json-to-list",
    "name": "JSON 转列表",
    "category": "开发者工具",
    "description": "把 JSON 数组转成每行一个的文本列表",
    "operation": "json-to-list"
  },
  {
    "slug": "json-to-js-object",
    "name": "JSON 转 JS 对象",
    "category": "开发者工具",
    "description": "生成可直接粘贴的 JavaScript 对象字面量",
    "operation": "json-to-js-object"
  },
  {
    "slug": "json-to-typescript",
    "name": "JSON 转 TypeScript",
    "category": "开发者工具",
    "description": "按 JSON 结构生成 TypeScript 接口",
    "operation": "json-to-typescript"
  },
  {
    "slug": "json-to-go",
    "name": "JSON 转 Go",
    "category": "开发者工具",
    "description": "按 JSON 结构生成 Go 结构体",
    "operation": "json-to-go"
  },
  {
    "slug": "json-to-rust",
    "name": "JSON 转 Rust",
    "category": "开发者工具",
    "description": "按 JSON 结构生成 Rust 结构体",
    "operation": "json-to-rust"
  },
  {
    "slug": "json-to-cpp",
    "name": "JSON 转 C++",
    "category": "开发者工具",
    "description": "按 JSON 结构生成 C++ 结构体",
    "operation": "json-to-cpp"
  },
  {
    "slug": "json-to-java",
    "name": "JSON 转 Java",
    "category": "开发者工具",
    "description": "按 JSON 结构生成 Java 类",
    "operation": "json-to-java"
  },
  {
    "slug": "json-to-kotlin",
    "name": "JSON 转 Kotlin",
    "category": "开发者工具",
    "description": "按 JSON 结构生成 Kotlin 数据类",
    "operation": "json-to-kotlin"
  },
  {
    "slug": "json-to-csharp",
    "name": "JSON 转 C#",
    "category": "开发者工具",
    "description": "按 JSON 结构生成 C# 类",
    "operation": "json-to-csharp"
  },
  {
    "slug": "json-to-php",
    "name": "JSON 转 PHP",
    "category": "开发者工具",
    "description": "按 JSON 结构生成 PHP 数组",
    "operation": "json-to-php"
  },
  {
    "slug": "json-to-sql-table",
    "name": "JSON 转 SQL 表",
    "category": "开发者工具",
    "description": "按 JSON 数组生成建表与插入语句",
    "operation": "json-to-sql-table"
  },
  {
    "slug": "json-to-html-table",
    "name": "JSON 转 HTML 表格",
    "category": "开发者工具",
    "description": "把 JSON 数组渲染成 HTML 表格",
    "operation": "json-to-html-table"
  },
  {
    "slug": "smart-codec",
    "name": "智能编解码中心",
    "category": "开发者工具",
    "description": "智能编解码中心：粘贴即自动识别 Base64、URL 编码、十六进制、JWT、Unicode 等格式，一键解码，不用先选类型",
    "operation": "smart-codec"
  },
  {
    "slug": "url-encode",
    "name": "URL 编码",
    "category": "开发者工具",
    "description": "把网址中的中文与特殊字符转成百分号编码",
    "operation": "url-encode"
  },
  {
    "slug": "url-decode",
    "name": "URL 解码",
    "category": "开发者工具",
    "description": "把百分号编码还原为原始字符",
    "operation": "url-decode"
  },
  {
    "slug": "url-parse",
    "name": "URL 解析",
    "category": "开发者工具",
    "description": "拆解网址的协议、域名、路径、参数与锚点",
    "operation": "url-parse"
  },
  {
    "slug": "querystring-parse",
    "name": "查询参数解析",
    "category": "开发者工具",
    "description": "把查询字符串解析成键值对",
    "operation": "querystring-parse"
  },
  {
    "slug": "querystring-build",
    "name": "查询参数拼接",
    "category": "开发者工具",
    "description": "把键值对拼成 URL 查询字符串",
    "operation": "querystring-build"
  },
  {
    "slug": "base64-encode",
    "name": "Base64 编码",
    "category": "开发者工具",
    "description": "把文本编码为 Base64 字符串",
    "operation": "base64-encode"
  },
  {
    "slug": "base64-decode",
    "name": "Base64 解码",
    "category": "开发者工具",
    "description": "把 Base64 字符串还原为原始文本",
    "operation": "base64-decode"
  },
  {
    "slug": "base64url-encode",
    "name": "Base64URL 编码",
    "category": "开发者工具",
    "description": "生成 URL 安全的 Base64 编码，不含 +、/、= 字符",
    "operation": "base64url-encode"
  },
  {
    "slug": "base64url-decode",
    "name": "Base64URL 解码",
    "category": "开发者工具",
    "description": "解码 URL 安全的 Base64 字符串",
    "operation": "base64url-decode"
  },
  {
    "slug": "hex-encode",
    "name": "十六进制编码",
    "category": "开发者工具",
    "description": "把文本转成十六进制表示",
    "operation": "hex-encode"
  },
  {
    "slug": "hex-decode",
    "name": "十六进制解码",
    "category": "开发者工具",
    "description": "把十六进制还原为原始文本",
    "operation": "hex-decode"
  },
  {
    "slug": "binary-encode",
    "name": "二进制编码",
    "category": "开发者工具",
    "description": "把文本转成 0/1 二进制串",
    "operation": "binary-encode"
  },
  {
    "slug": "binary-decode",
    "name": "二进制解码",
    "category": "开发者工具",
    "description": "把二进制串还原为文本",
    "operation": "binary-decode"
  },
  {
    "slug": "unicode-inspect",
    "name": "Unicode 查看",
    "category": "开发者工具",
    "description": "逐字符查看 Unicode 码点与编码信息",
    "operation": "unicode-inspect"
  },
  {
    "slug": "unicode-escape",
    "name": "Unicode 转义",
    "category": "开发者工具",
    "description": "把字符转成 \\uXXXX 形式的转义序列",
    "operation": "unicode-escape"
  },
  {
    "slug": "unicode-unescape",
    "name": "Unicode 反转义",
    "category": "开发者工具",
    "description": "把 \\uXXXX 转义序列还原为字符",
    "operation": "unicode-unescape"
  },
  {
    "slug": "html-encode",
    "name": "HTML 编码",
    "category": "开发者工具",
    "description": "把 <>& 等转成 HTML 实体，防止注入与乱码",
    "operation": "html-encode"
  },
  {
    "slug": "html-decode",
    "name": "HTML 解码",
    "category": "开发者工具",
    "description": "把 HTML 实体还原为原始字符",
    "operation": "html-decode"
  },
  {
    "slug": "jwt-decode",
    "name": "JWT 解码",
    "category": "开发者工具",
    "description": "解析 JSON Web Token 的头部与载荷，不校验签名",
    "operation": "jwt-decode"
  },
  {
    "slug": "smart-color",
    "name": "智能颜色工作台",
    "category": "图片工具",
    "description": "智能颜色工具箱：HEX/RGB/HSL 自动互转、对比度与亮度分析、反色与配色板生成，设计取色一次完成",
    "operation": "color-workbench"
  },
  {
    "slug": "color-hex-rgb",
    "name": "HEX 转 RGB",
    "category": "图片工具",
    "description": "把 #RRGGBB 转成 RGB 三通道数值",
    "operation": "color-hex-rgb"
  },
  {
    "slug": "color-rgb-hex",
    "name": "RGB 转 HEX",
    "category": "图片工具",
    "description": "把 RGB 数值转成 #RRGGBB",
    "operation": "color-rgb-hex"
  },
  {
    "slug": "color-rgb-hsl",
    "name": "RGB 转 HSL",
    "category": "图片工具",
    "description": "把 RGB 转成色相、饱和度、亮度表示",
    "operation": "color-rgb-hsl"
  },
  {
    "slug": "color-hsl-rgb",
    "name": "HSL 转 RGB",
    "category": "图片工具",
    "description": "把 HSL 转回 RGB 数值",
    "operation": "color-hsl-rgb"
  },
  {
    "slug": "color-contrast",
    "name": "颜色对比度",
    "category": "图片工具",
    "description": "计算两色对比度，判断文字可读性是否达标",
    "operation": "color-contrast"
  },
  {
    "slug": "color-luminance",
    "name": "颜色亮度",
    "category": "图片工具",
    "description": "计算颜色的相对亮度值",
    "operation": "color-luminance"
  },
  {
    "slug": "color-invert",
    "name": "颜色反色",
    "category": "图片工具",
    "description": "求给定颜色的互补反色",
    "operation": "color-invert"
  },
  {
    "slug": "color-palette",
    "name": "配色板生成",
    "category": "图片工具",
    "description": "以一个主色生成一组协调的配色方案",
    "operation": "color-palette"
  },
  {
    "slug": "smart-security",
    "name": "智能安全生成器",
    "category": "安全与生成器",
    "description": "智能安全工具箱：随机密码、批量 UUID、密码强度检查、SHA-256/SHA-1/SHA-512 与 HMAC-SHA256，密钥只在本地计算",
    "operation": "smart-security"
  },
  {
    "slug": "password-gen",
    "name": "随机密码",
    "category": "安全与生成器",
    "description": "按长度与字符集生成高强度随机密码",
    "operation": "password-gen"
  },
  {
    "slug": "uuid-bulk",
    "name": "批量 UUID",
    "category": "安全与生成器",
    "description": "一次生成多个 UUID，可指定数量与版本",
    "operation": "uuid-bulk"
  },
  {
    "slug": "password-strength",
    "name": "密码强度",
    "category": "安全与生成器",
    "description": "评估密码强度并给出改进建议",
    "operation": "password-strength"
  },
  {
    "slug": "hash-sha256",
    "name": "SHA-256 哈希",
    "category": "安全与生成器",
    "description": "计算文本的 SHA-256 摘要",
    "operation": "hash-sha256"
  },
  {
    "slug": "hash-sha1",
    "name": "SHA-1 哈希",
    "category": "安全与生成器",
    "description": "计算文本的 SHA-1 摘要",
    "operation": "hash-sha1"
  },
  {
    "slug": "hash-sha512",
    "name": "SHA-512 哈希",
    "category": "安全与生成器",
    "description": "计算文本的 SHA-512 摘要",
    "operation": "hash-sha512"
  },
  {
    "slug": "hmac-sha256",
    "name": "HMAC-SHA256",
    "category": "安全与生成器",
    "description": "用密钥对文本做 HMAC-SHA256 签名",
    "operation": "hmac-sha256"
  },
  {
    "slug": "date-diff",
    "name": "日期间隔",
    "category": "数学与数字",
    "description": "计算两个日期之间相差的天数",
    "operation": "date-diff"
  },
  {
    "slug": "loan-payment",
    "name": "贷款月供",
    "category": "数学与数字",
    "description": "按本金、利率与年限算等额本息月供",
    "operation": "loan-payment"
  },
  {
    "slug": "smart-image",
    "name": "智能图片工作台",
    "category": "图片工具",
    "description": "智能图片处理中心：裁剪、旋转、调色、滤镜、尺寸调整、格式转换、Base64 互转与 SVG 转 PNG 集中在一个页面，图片只在本地处理",
    "operation": "image-lab"
  },
  {
    "slug": "smart-pdf",
    "name": "智能 PDF 工作台",
    "category": "文件工具",
    "description": "智能 PDF 处理中心：合并多个 PDF、按页码重排与旋转、指定页面转 PNG 打包下载，文件只在本地处理",
    "operation": "pdf-merge"
  },
  {
    "slug": "smart-file",
    "name": "智能文件工作台",
    "category": "文件工具",
    "description": "智能文件转换中心：Excel 转 JSON、Excel 转 HTML 表格、JSON 生成 Excel，批量表格一次处理，本地完成不上传",
    "operation": "excel-to-json"
  },
  {
    "slug": "smart-db",
    "name": "SQLite 智能数据库",
    "category": "数据库工具",
    "description": "智能 SQLite 工作台：在浏览器中打开数据库、执行 SQL 查询与修改并导出，数据只在本地处理",
    "operation": "sqlite-browser"
  },
  {
    "slug": "qr-generator",
    "name": "二维码生成",
    "category": "图片工具",
    "description": "输入文字或网址生成二维码，支持颜色与渐变，下载 PNG",
    "operation": "qr-generator"
  },
  {
    "slug": "barcode-generator",
    "name": "条码生成",
    "category": "图片工具",
    "description": "生成 Code 128、EAN-13、EAN-8、UPC-A 等条码，支持颜色与渐变，下载 PNG",
    "operation": "barcode-generator"
  }
];
