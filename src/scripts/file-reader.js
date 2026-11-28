// 文件阅读器：只读文本文件。常见文本后缀都认，未列出的后缀只要内容是纯文本也能打开（不按后缀拒绝）。
// 纯函数不依赖 DOM（可在 Node 里单独验证）；DOM 接线在下方的 if (root) 块里。
const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const FILE_TYPES = {
  yaml: { label: 'YAML', lang: 'yaml', exts: ['yaml', 'yml'] },
  json: { label: 'JSON', lang: 'json', exts: ['json'] },
  toml: { label: 'TOML', lang: 'toml', exts: ['toml'] },
  ini: { label: 'INI 配置', lang: 'ini', exts: ['ini', 'cfg', 'conf'] },
  xml: { label: 'XML', lang: 'xml', exts: ['xml'] },
  md: { label: 'Markdown', lang: 'md', exts: ['md', 'markdown'] },
  txt: { label: '纯文本', lang: 'plain', exts: ['txt', 'text', 'log'] },
  csv: { label: 'CSV 表格', lang: 'plain', exts: ['csv'] },
  env: { label: '环境变量', lang: 'ini', exts: ['env'] },
  properties: { label: '属性配置', lang: 'ini', exts: ['properties'] },
  rst: { label: 'reStructuredText', lang: 'plain', exts: ['rst'] },
  tex: { label: 'LaTeX', lang: 'plain', exts: ['tex'] },
  adoc: { label: 'AsciiDoc', lang: 'plain', exts: ['adoc', 'asciidoc'] },
  srt: { label: '字幕文件', lang: 'plain', exts: ['srt', 'vtt'] },
  diff: { label: '差异补丁', lang: 'plain', exts: ['diff', 'patch'] },
  gradle: { label: 'Gradle', lang: 'code', exts: ['gradle'] },
  gitignore: { label: '忽略规则', lang: 'plain', exts: ['gitignore'] },
  editorconfig: { label: 'EditorConfig', lang: 'ini', exts: ['editorconfig'] },
  nfo: { label: 'NFO 信息', lang: 'plain', exts: ['nfo'] },
  asc: { label: 'ASCII 文本', lang: 'plain', exts: ['asc'] },
  js: { label: 'JavaScript', lang: 'code', exts: ['js', 'mjs', 'cjs'] },
  ts: { label: 'TypeScript', lang: 'code', exts: ['ts'] },
  py: { label: 'Python', lang: 'script', exts: ['py'] },
  html: { label: 'HTML', lang: 'xml', exts: ['html', 'htm'] },
  css: { label: 'CSS', lang: 'css', exts: ['css'] },
  sh: { label: 'Shell 脚本', lang: 'script', exts: ['sh', 'bash'] },
  sql: { label: 'SQL', lang: 'sql', exts: ['sql'] },
};
const EXT_TO_TYPE = {};
Object.keys(FILE_TYPES).forEach(k => FILE_TYPES[k].exts.forEach(e => { EXT_TO_TYPE[e] = FILE_TYPES[k]; }));
// 已知二进制后缀：直接拒绝，不尝试按文本读。
const KNOWN_BINARY = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'gz', 'bz2', 'xz', 'rar', '7z', 'tar', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'bmp', 'ico', 'mp3', 'mp4', 'wav', 'avi', 'mov', 'mkv', 'exe', 'dmg', 'ttf', 'otf', 'woff', 'woff2', 'sqlite', 'db', 'bin', 'dat', 'so', 'dll', 'class']);

const detectFileType = filename => {
  const parts = (filename || '').split('.');
  const ext = parts.length > 1 ? parts.pop().toLowerCase() : '';
  return { ext, type: EXT_TO_TYPE[ext] || null };
};

// 文本校验：含 NUL 或大量不可见字符即判定为非文本。
const isTextContent = text => {
  if (text.includes('\0')) return false;
  let bad = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if ((c < 32 && c !== 9 && c !== 10 && c !== 13 && c !== 12) || c === 127) bad++;
  }
  return bad <= Math.max(10, text.length * 0.01);
};

// 轻量语法高亮：逐行分词，先转义再着色，规则内只用非捕获组。
const TOKEN_RULES = {
  yaml: [
    ['#[^\\n]*', 'com'],
    ["'(?:[^']|'')*'", 'str'],
    ['"(?:[^"\\\\]|\\\\.)*"', 'str'],
    ['^\\s*-?\\s*[\\w\\u4e00-\\u9fa5][\\w\\u4e00-\\u9fa5 ._-]*?(?=\\s*:)', 'key'],
    ['\\b\\d[\\d_]*(?:\\.\\d+)?\\b', 'num'],
    ['\\b(?:true|false|null|~|yes|no|on|off)\\b', 'kw'],
  ],
  json: [
    ['"(?:[^"\\\\]|\\\\.)*"(?=\\s*:)', 'key'],
    ['"(?:[^"\\\\]|\\\\.)*"', 'str'],
    ['-?\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b', 'num'],
    ['\\b(?:true|false|null)\\b', 'kw'],
  ],
  toml: [
    ['#[^\\n]*', 'com'],
    ['^\\s*\\[[^\\]\\n]*\\]', 'sec'],
    ['^[A-Za-z0-9_.-]+(?=\\s*=)', 'key'],
    ["'(?:[^'\\\\]|\\\\.)*'", 'str'],
    ['"(?:[^"\\\\]|\\\\.)*"', 'str'],
    ['\\b\\d{4}-\\d{2}-\\d{2}(?:[T ]\\d{2}:\\d{2}:\\d{2})?\\b', 'num'],
    ['\\b\\d[\\d_]*(?:\\.\\d+)?\\b', 'num'],
    ['\\b(?:true|false)\\b', 'kw'],
  ],
  ini: [
    ['^\\s*\\[[^\\]\\n]*\\]', 'sec'],
    ['^[ \\t]*[;#][^\\n]*', 'com'],
    ['^[^=:\\n]+(?=\\s*[=:])', 'key'],
    ['\\b\\d+(?:\\.\\d+)?\\b', 'num'],
  ],
  xml: [
    ['<!--[^\\n]*-->', 'com'],
    ['</?[A-Za-z_][\\w:.-]*', 'tag'],
    ['[\\w:.-]+(?=\\s*=)', 'attr'],
    ['"[^"\\n]*"', 'str'],
    ["'[^'\\n]*'", 'str'],
    ['&[\\w#]+;', 'num'],
  ],
  md: [
    ['^#{1,6}\\s[^\\n]*', 'head'],
    ['`[^`\\n]+`', 'str'],
    ['\\*\\*[^*\\n]+\\*\\*', 'kw'],
    ['\\[[^\\]\\n]+\\]\\([^)\\n]+\\)', 'str'],
    ['^\\s*(?:[-*+]|\\d+\\.)\\s', 'key'],
  ],
  code: [
    ['//[^\\n]*', 'com'],
    ['/\\*[^\\n]*\\*/', 'com'],
    ["'(?:[^'\\\\]|\\\\.)*'", 'str'],
    ['"(?:[^"\\\\]|\\\\.)*"', 'str'],
    ['`(?:[^`\\\\]|\\\\.)*`', 'str'],
    ['\\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|export|from|default|typeof|instanceof|try|catch|finally|throw|async|await|this|true|false|null|undefined|void|delete|in|of)\\b', 'kw'],
    ['\\b\\d+(?:\\.\\d+)?\\b', 'num'],
  ],
  css: [
    ['/\\*[^\\n]*\\*/', 'com'],
    ["'(?:[^'\\\\]|\\\\.)*'", 'str'],
    ['"(?:[^"\\\\]|\\\\.)*"', 'str'],
    ['@[\\w-]+', 'kw'],
    ['#[0-9a-fA-F]{3,8}\\b', 'num'],
    ['\\b\\d+(?:\\.\\d+)?(?:px|em|rem|%|vh|vw|s|ms)?\\b', 'num'],
  ],
  script: [
    ['#[^\\n]*', 'com'],
    ["'''(?:[^']|'[^']|''[^'])*'''", 'str'],
    ["'(?:[^'\\\\]|\\\\.)*'", 'str'],
    ['"(?:[^"\\\\]|\\\\.)*"', 'str'],
    ['\\b(?:def|class|return|if|elif|else|for|while|import|from|as|try|except|finally|with|lambda|True|False|None|and|or|not|in|is|echo|export|local|function|fi|done|then|do|case|esac)\\b', 'kw'],
    ['\\b\\d+(?:\\.\\d+)?\\b', 'num'],
  ],
  sql: [
    ['--[^\\n]*', 'com'],
    ["'(?:[^']|'')*'", 'str'],
    ['\\b(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|NOT|NULL|AND|OR|JOIN|LEFT|RIGHT|INNER|ON|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|AS|DISTINCT|IN|LIKE|BETWEEN|UNION|ALL|DROP|ALTER|INDEX)\\b', 'kw'],
    ['\\b\\d+(?:\\.\\d+)?\\b', 'num'],
  ],
};
const highlightText = (text, lang) => {
  const rules = TOKEN_RULES[lang];
  const lines = text.split('\n');
  if (!rules) return lines.map(escapeHtml).join('\n');
  const flags = lang === 'sql' ? 'gi' : 'g';
  const re = new RegExp(rules.map(r => '(' + r[0] + ')').join('|'), flags);
  return lines.map(line => {
    let out = '', last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(line)) !== null) {
      if (m[0] === '') { re.lastIndex++; continue; }
      const gi = m.slice(1).findIndex(g => g !== undefined);
      out += escapeHtml(line.slice(last, m.index));
      out += '<span class="fr-tok fr-' + rules[gi][1] + '">' + escapeHtml(m[0]) + '</span>';
      last = m.index + m[0].length;
    }
    out += escapeHtml(line.slice(last));
    return out;
  }).join('\n');
};

const formatSize = bytes => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
};

const root = document.querySelector('#file-reader-workbench');
if (root) {
  const MAX_FILE_SIZE = 20 * 1024 * 1024;
  const MAX_LINES = 20000;
  const fileInput = root.querySelector('#file-reader-file');
  const dropzone = root.querySelector('#file-reader-dropzone');
  const info = root.querySelector('#file-reader-info');
  const view = root.querySelector('#file-reader-view');
  const gutter = root.querySelector('#file-reader-gutter');
  const codeEl = root.querySelector('#file-reader-code');
  const copyBtn = root.querySelector('#file-reader-copy');
  const status = root.querySelector('#file-reader-status');
  const setStatus = message => { status.textContent = message; };
  let fullText = '';
  const reset = () => {
    fullText = '';
    info.hidden = true; view.hidden = true; copyBtn.disabled = true;
    info.innerHTML = ''; gutter.textContent = ''; codeEl.innerHTML = '';
  };
  const readFile = async file => {
    reset();
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) { setStatus('文件不能超过 20 MB'); return; }
    const { ext, type } = detectFileType(file.name);
    if (KNOWN_BINARY.has(ext)) { setStatus('不是文本文件，无法打开阅读：这是已知二进制文件。常见文本文件都能打开，未列出的后缀只要是纯文本也能打开。'); return; }
    setStatus('正在读取文件…');
    let text;
    try {
      const buf = await file.arrayBuffer();
      text = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    } catch (e) {
      setStatus('不是文本文件，无法打开阅读：文件不是有效的 UTF-8 文本。');
      return;
    }
    if (!isTextContent(text)) { setStatus('不是文本文件，无法打开阅读：文件内容包含大量不可见字符。'); return; }
    fullText = text;
    let lines = text === '' ? [] : text.split('\n');
    if (lines.length && lines[lines.length - 1] === '') lines.pop();
    const totalLines = lines.length;
    const shown = lines.slice(0, MAX_LINES);
    const lang = type ? type.lang : 'plain';
    const label = type ? type.label : '纯文本';
    gutter.textContent = shown.map((_, i) => i + 1).join('\n');
    codeEl.innerHTML = highlightText(shown.join('\n'), lang);
    info.hidden = false;
    info.innerHTML = '<span><strong>' + escapeHtml(file.name) + '</strong></span><span>' + formatSize(file.size) + '</span><span>' + totalLines + ' 行</span><span>类型：' + label + '</span>';
    view.hidden = false;
    copyBtn.disabled = false;
    setStatus(totalLines === 0 ? '文件为空，没有可显示的内容。' : (totalLines > MAX_LINES ? '已打开阅读：共 ' + totalLines + ' 行，仅显示前 ' + MAX_LINES + ' 行；复制全文可查看全部内容。' : '已打开阅读：共 ' + totalLines + ' 行。'));
  };
  copyBtn.addEventListener('click', async () => {
    if (!fullText) { setStatus('没有可复制的内容'); return; }
    try { await navigator.clipboard.writeText(fullText); setStatus('已复制到剪贴板'); }
    catch (e) { setStatus('复制失败：浏览器未授予剪贴板权限，请手动选择复制'); }
  });
  fileInput.addEventListener('change', () => readFile(fileInput.files && fileInput.files[0]));
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
  dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('is-dragging'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragging'));
  dropzone.addEventListener('drop', e => {
    e.preventDefault(); dropzone.classList.remove('is-dragging');
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) { const dt = new DataTransfer(); dt.items.add(f); fileInput.files = dt.files; readFile(f); }
  });
}
