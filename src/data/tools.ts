export type Tool = { slug: string; name: string; category: string; description: string; operation: string };

export const tools: Tool[] = [
  {
    "slug": "base64-codec",
    "name": "Base64 编解码",
    "category": "开发者工具",
    "description": "文本与 Base64 字符串互转，可切换方向",
    "operation": "base64-codec"
  },
  {
    "slug": "base64url-codec",
    "name": "Base64URL 编解码",
    "category": "开发者工具",
    "description": "URL 安全的 Base64 编解码，不含 +、/、= 字符，可切换方向",
    "operation": "base64url-codec"
  },
  {
    "slug": "binary-codec",
    "name": "二进制编解码",
    "category": "开发者工具",
    "description": "文本与 0/1 二进制串互转，可切换方向",
    "operation": "binary-codec"
  },
  {
    "slug": "file-editor",
    "name": "文件编辑器",
    "category": "开发者工具",
    "description": "打开常见文本文件直接编辑，改完保存下载；未列出的后缀只要是纯文本也能打开",
    "operation": "file-editor"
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
  },
  {
    "slug": "image-base64-codec",
    "name": "图片与 Base64 互转",
    "category": "图片工具",
    "description": "图片与 Base64 / Data URL 双向互转，可复制结果或下载图片",
    "operation": "image-base64-codec"
  },
  {
    "slug": "svg-to-png",
    "name": "SVG 转 PNG",
    "category": "图片工具",
    "description": "把 SVG 源码渲染为 PNG 图片，可指定宽高",
    "operation": "svg-to-png"
  },
  {
    "slug": "image-lab",
    "name": "专业图片处理",
    "category": "图片工具",
    "description": "批量处理、尺寸裁切、滤镜与水印，16 种处理模式，100% 浏览器本地处理",
    "operation": "image-lab"
  },
  {
    "slug": "pdf-merge",
    "name": "合并 PDF",
    "category": "PDF 工具",
    "description": "合并 2–20 个 PDF 文件，按选择顺序输出一个 PDF",
    "operation": "pdf-merge"
  },
  {
    "slug": "pdf-page-editor",
    "name": "页面整理",
    "category": "PDF 工具",
    "description": "重排、删除、旋转 PDF 页面，按页码顺序输出",
    "operation": "pdf-page-editor"
  },
  {
    "slug": "pdf-image-codec",
    "name": "PDF 与图片互转",
    "category": "PDF 工具",
    "description": "PDF 与图片双向互转，可切换方向",
    "operation": "pdf-image-codec"
  },
  {
    "slug": "pdf-to-text",
    "name": "PDF 提取文字",
    "category": "PDF 工具",
    "description": "按页提取 PDF 中的文字，可复制或下载 .txt",
    "operation": "pdf-to-text"
  },
  {
    "slug": "pdf-split",
    "name": "PDF 拆分",
    "category": "PDF 工具",
    "description": "按页码范围把 PDF 拆成多个文件，可打包下载",
    "operation": "pdf-split"
  },
  {
    "slug": "docx-to-text",
    "name": "Word 转文本",
    "category": "文档转换",
    "description": "上传 .docx 文件，提取纯文本，可复制或下载 .txt",
    "operation": "docx-to-text"
  },
  {
    "slug": "markdown-to-html",
    "name": "Markdown 转 HTML",
    "category": "文档转换",
    "description": "把 Markdown 转成 HTML，左右对照预览，可复制或下载",
    "operation": "markdown-to-html"
  },
  {
    "slug": "txt-to-pdf",
    "name": "TXT 转 PDF",
    "category": "文档转换",
    "description": "把纯文本生成 A4 PDF 下载，中文正常显示",
    "operation": "txt-to-pdf"
  },
  {
    "slug": "json-excel-codec",
    "name": "JSON 与 Excel 互转",
    "category": "表格工具",
    "description": "JSON 与 XLSX 双向互转，可切换方向",
    "operation": "json-excel-codec"
  },
  {
    "slug": "excel-to-html",
    "name": "Excel 转 HTML 表格",
    "category": "表格工具",
    "description": "把 XLSX 工作表转换成 HTML 表格",
    "operation": "excel-to-html"
  },
  {
    "slug": "csv-excel-codec",
    "name": "CSV 与 Excel 互转",
    "category": "表格工具",
    "description": "CSV 与 XLSX 双向互转，可切换方向",
    "operation": "csv-excel-codec"
  },
  {
    "slug": "sqlite-browser",
    "name": "SQLite 数据库",
    "category": "数据库工具",
    "description": "在浏览器中打开 SQLite 数据库、执行 SQL 查询与修改并导出",
    "operation": "sqlite-browser"
  }
];
