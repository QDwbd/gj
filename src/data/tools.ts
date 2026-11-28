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
    "slug": "smart-data",
    "name": "智能数据工作台",
    "category": "开发者工具",
    "description": "智能数据处理中心：自动识别 JSON/YAML/XML/CSV/INI，格式化、校验、结构转换、字段提取与代码模型生成，批量处理无需逐个打开",
    "operation": "json-workbench"
  },
  {
    "slug": "smart-codec",
    "name": "智能编解码中心",
    "category": "开发者工具",
    "description": "智能编解码中心：粘贴即自动识别 Base64、URL 编码、十六进制、JWT、Unicode 等格式，一键解码，不用先选类型",
    "operation": "smart-codec"
  },
  {
    "slug": "smart-color",
    "name": "智能颜色工作台",
    "category": "图片工具",
    "description": "智能颜色工具箱：HEX/RGB/HSL 自动互转、对比度与亮度分析、反色、随机颜色与配色板生成，设计取色一次完成",
    "operation": "color-workbench"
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
    "slug": "smart-security",
    "name": "智能安全生成器",
    "category": "安全与生成器",
    "description": "智能安全工具箱：随机密码、批量 UUID、密码强度检查、SHA-256/SHA-1/SHA-512 与 HMAC-SHA256，密钥只在本地计算",
    "operation": "smart-security"
  },
  {
    "slug": "smart-calc",
    "name": "智能计算换算",
    "category": "数学与数字",
    "description": "智能计算换算中心：表达式计算、百分比、统计、进制、单位与温度换算、日期间隔、贷款与日常分摊，输入即算",
    "operation": "smart-calc"
  },
  {
    "slug": "smart-qr",
    "name": "智能码生成",
    "category": "图片工具",
    "description": "智能码生成中心：二维码与 Code 128/EAN/UPC 等条码一键生成，支持颜色、缩放与边距，本地生成可直接下载 PNG",
    "operation": "qr-generator"
  },
  {
    "slug": "smart-db",
    "name": "SQLite 智能数据库",
    "category": "数据库工具",
    "description": "智能 SQLite 工作台：在浏览器中打开数据库、执行 SQL 查询与修改并导出，数据只在本地处理",
    "operation": "sqlite-browser"
  }
];
