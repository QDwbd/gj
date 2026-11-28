export type Tool = { slug: string; name: string; category: string; description: string; operation: string };

export const tools: Tool[] = [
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
    "slug": "smart-security",
    "name": "智能安全生成器",
    "category": "安全与生成器",
    "description": "智能安全工具箱：随机密码、批量 UUID、密钥对生成、密码强度检查、SHA-256/SHA-1/SHA-512 与 HMAC-SHA256，密钥只在本地计算",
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
    "slug": "keypair-gen",
    "name": "密钥对生成",
    "category": "安全与生成器",
    "description": "在浏览器本地生成 RSA/ECDSA/Ed25519/ECDH/X25519 密钥对，公钥私钥 PEM 格式，可复制与下载，不上传",
    "operation": "keypair-gen"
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
