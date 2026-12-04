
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

const KNOWN_BINARY = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'gz', 'bz2', 'xz', 'rar', '7z', 'tar', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'bmp', 'ico', 'mp3', 'mp4', 'wav', 'avi', 'mov', 'mkv', 'exe', 'dmg', 'ttf', 'otf', 'woff', 'woff2', 'sqlite', 'db', 'bin', 'dat', 'so', 'dll', 'class']);

const detectFileType = filename => {
  const parts = (filename || '').split('.');
  const ext = parts.length > 1 ? parts.pop().toLowerCase() : '';
  return { ext, type: EXT_TO_TYPE[ext] || null };
};

const isTextContent = text => {
  if (text.includes('\0')) return false;
  let bad = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if ((c < 32 && c !== 9 && c !== 10 && c !== 13 && c !== 12) || c === 127) bad++;
  }
  return bad <= Math.max(10, text.length * 0.01);
};

const formatSize = bytes => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
};

const sanitizeFilename = name => {
  const cleaned = (name || '').replace(/[/\\:*?"<>|]/g, '').trim();
  return cleaned || '未命名.txt';
};

const root = document.querySelector('#file-editor-workbench');
if (root) {
  const MAX_FILE_SIZE = 20 * 1024 * 1024;
  const fileInput = root.querySelector('#file-editor-file');
  const dropzone = root.querySelector('#file-editor-dropzone');
  const info = root.querySelector('#file-editor-info');
  const view = root.querySelector('#file-editor-view');
  const gutter = root.querySelector('#file-editor-gutter');
  const textarea = root.querySelector('#file-editor-textarea');
  const filenameInput = root.querySelector('#file-editor-filename');
  const saveBtn = root.querySelector('#file-editor-save');
  const copyBtn = root.querySelector('#file-editor-copy');
  const newBtn = root.querySelector('#file-editor-new');
  const status = root.querySelector('#file-editor-status');
  const setStatus = message => { status.textContent = message; };
  let opened = false;
  let loadedText = '';
  let currentType = null;
  let originalSize = 0;
  const isDirty = () => opened && textarea.value !== loadedText;
  const lineCount = () => {
    const v = textarea.value;
    if (v === '') return 0;
    const parts = v.split('\n');
    if (parts.length && parts[parts.length - 1] === '') parts.pop();
    return parts.length;
  };
  const updateGutter = () => {
    const n = lineCount();
    let nums = '';
    for (let i = 1; i <= n; i++) nums += i + (i < n ? '\n' : '');
    gutter.textContent = nums;
  };
  const updateInfo = () => {
    const v = textarea.value;
    const label = currentType ? currentType.label : '纯文本';
    const sizeText = opened && originalSize > 0 ? formatSize(originalSize) : formatSize(new TextEncoder().encode(v).length);
    info.innerHTML = '<span><strong>' + escapeHtml(filenameInput.value || '未命名.txt') + '</strong></span><span>' + sizeText + '</span><span>' + lineCount() + ' 行</span><span>' + v.length + ' 字符</span><span>类型：' + label + '</span>';
  };
  const updateSaveState = () => {
    saveBtn.disabled = !isDirty();
    copyBtn.disabled = !opened;
  };
  const refresh = () => { updateGutter(); updateInfo(); updateSaveState(); };
  const reset = () => {
    opened = false; loadedText = ''; currentType = null; originalSize = 0;
    textarea.value = ''; filenameInput.value = '';
    info.hidden = true; view.hidden = true;
    saveBtn.disabled = true; copyBtn.disabled = true;
    gutter.textContent = '';
  };
  const readFile = async file => {
    reset();
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) { setStatus('文件不能超过 20 MB'); return; }
    const { ext, type } = detectFileType(file.name);
    if (KNOWN_BINARY.has(ext)) { setStatus('不是文本文件，无法打开编辑：这是已知二进制文件。常见文本文件都能打开，未列出的后缀只要是纯文本也能打开。'); return; }
    setStatus('正在读取文件…');
    let text;
    try {
      const buf = await file.arrayBuffer();
      text = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    } catch (e) {
      setStatus('不是文本文件，无法打开编辑：文件不是有效的 UTF-8 文本。');
      return;
    }
    if (!isTextContent(text)) { setStatus('不是文本文件，无法打开编辑：文件内容包含大量不可见字符。'); return; }
    opened = true;
    loadedText = text;
    currentType = type;
    originalSize = file.size;
    textarea.value = text;
    filenameInput.value = file.name;
    info.hidden = false; view.hidden = false;
    refresh();
    setStatus(text === '' ? '文件为空，已打开编辑，输入内容后点保存下载。' : '已打开编辑：共 ' + lineCount() + ' 行，改完点保存下载。');
  };
  const saveFile = () => {
    if (!isDirty()) { setStatus(opened ? '内容没有改动，不需要保存。' : '请先打开或新建一个文件。'); return; }
    const name = sanitizeFilename(filenameInput.value);
    filenameInput.value = name;

    const blob = new Blob([textarea.value], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    loadedText = textarea.value;
    originalSize = new TextEncoder().encode(loadedText).length;
    refresh();
    setStatus('已保存：' + name + '（下载完成）。');
  };
  const newFile = () => {
    reset();
    opened = true;
    loadedText = '';
    currentType = null;
    originalSize = 0;
    textarea.value = '';
    filenameInput.value = '未命名.txt';
    info.hidden = false; view.hidden = false;
    refresh();
    setStatus('已新建空白文件，输入内容后点保存下载。');
    textarea.focus();
  };
  textarea.addEventListener('input', () => {
    refresh();
    if (isDirty()) setStatus('有未保存的改动，记得点保存下载。');
  });
  textarea.addEventListener('scroll', () => { gutter.scrollTop = textarea.scrollTop; });
  saveBtn.addEventListener('click', saveFile);
  const fallbackCopy = text => { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.top='0'; ta.style.left='0'; ta.style.width='2em'; ta.style.height='2em'; ta.style.padding='0'; ta.style.border='none'; ta.style.outline='none'; ta.style.boxShadow='none'; ta.style.background='transparent'; ta.style.opacity='0'; document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, ta.value.length); } catch (e) {} let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); return ok; };
  copyBtn.addEventListener('click', async () => {
    if (!opened) { setStatus('没有可复制的内容'); return; }
    try { await navigator.clipboard.writeText(textarea.value); setStatus('已复制到剪贴板'); }
    catch (e) { if (fallbackCopy(textarea.value)) { setStatus('已复制到剪贴板'); } else { setStatus('复制失败：浏览器未授予剪贴板权限，请手动选择复制'); } }
  });
  newBtn.addEventListener('click', newFile);
  filenameInput.addEventListener('input', updateInfo);
  window.addEventListener('beforeunload', e => {
    if (isDirty()) { e.preventDefault(); e.returnValue = ''; }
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
