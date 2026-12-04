import mammoth from 'mammoth';
import { marked } from 'marked';
import { PDFDocument } from 'pdf-lib';

const root = document.querySelector('#doc-convert-workbench');
if (root) {
  const op = root.dataset.docOperation;
  const MAX_FILE_SIZE = 20 * 1024 * 1024;
  const MAX_PDF_PAGES = 200;
  const saveBlob = (blob, filename) => {

    const file = /\.(pdf|txt|html)$/i.test(filename) ? new Blob([blob], { type: 'application/octet-stream' }) : blob;
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1200);
  };
  const fallbackCopy = text => {
    const tmp = document.createElement('textarea');
    tmp.value = text;
    tmp.setAttribute('readonly', '');
    tmp.style.position = 'fixed'; tmp.style.top = '0'; tmp.style.left = '0';
    tmp.style.width = '2em'; tmp.style.height = '2em'; tmp.style.padding = '0';
    tmp.style.border = 'none'; tmp.style.outline = 'none'; tmp.style.boxShadow = 'none';
    tmp.style.background = 'transparent'; tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.focus(); tmp.select();
    try { tmp.setSelectionRange(0, tmp.value.length); } catch (e) {}
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(tmp);
    return ok;
  };
  const copyText = async (text, statusEl, setStatus) => {
    if (!text) { setStatus('没有可复制的内容'); return; }
    try {
      await navigator.clipboard.writeText(text);
      setStatus('已复制到剪贴板');
    } catch (e) {
      if (fallbackCopy(text)) setStatus('已复制到剪贴板');
      else setStatus('复制失败：浏览器未授予剪贴板权限，请手动选择复制');
    }
  };
  const baseName = name => name.replace(/\.[^.]+$/, '');

  const paginateLines = (lines, linesPerPage) => {
    const pages = [];
    for (let i = 0; i < lines.length; i += linesPerPage) pages.push(lines.slice(i, i + linesPerPage));
    return pages.length ? pages : [[]];
  };
  if (op === 'docx-to-text') {
    const fileInput = document.querySelector('#docx-file');
    const output = document.querySelector('#docx-output');
    const copyBtn = document.querySelector('#docx-copy');
    const downloadBtn = document.querySelector('#docx-download');
    const status = document.querySelector('#docx-status');
    const setStatus = message => { status.textContent = message; };
    let outputText = '';
    let outputName = 'converted.txt';
    downloadBtn.disabled = true;
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      output.value = ''; outputText = ''; downloadBtn.disabled = true;
      if (!file) return;
      if (!file.name.toLowerCase().endsWith('.docx')) { setStatus('请选择 .docx 文件（Word 文档）'); return; }
      if (file.size > MAX_FILE_SIZE) { setStatus('文件不能超过 20 MB'); return; }
      setStatus('正在提取文本…');
      try {
        const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
        outputText = result.value || '';
        output.value = outputText;
        outputName = baseName(file.name) + '.txt';
        if (!outputText.trim()) { downloadBtn.disabled = true; setStatus('已读取文件，但未提取到文本：文档可能为空或只有图片、表格对象'); return; }
        downloadBtn.disabled = false;
        const warn = result.messages && result.messages.length ? '（另有 ' + result.messages.length + ' 条转换提示被忽略）' : '';
        setStatus('提取完成：' + outputText.length + ' 字符' + warn + '。');
      } catch (e) { outputText = ''; output.value = ''; downloadBtn.disabled = true; setStatus('无法读取该 Word 文件：文件可能损坏或不是有效的 .docx 格式'); }
    });
    copyBtn.addEventListener('click', () => copyText(outputText, status, setStatus));
    downloadBtn.addEventListener('click', () => { if (outputText) saveBlob(new Blob([outputText], { type: 'text/plain;charset=utf-8' }), outputName); });
  }
  if (op === 'markdown-to-html') {
    const input = document.querySelector('#md-input');
    const fileInput = document.querySelector('#md-file');
    const convertBtn = document.querySelector('#md-convert');
    const preview = document.querySelector('#md-preview');
    const output = document.querySelector('#md-output');
    const copyBtn = document.querySelector('#md-copy');
    const downloadBtn = document.querySelector('#md-download');
    const status = document.querySelector('#md-status');
    const setStatus = message => { status.textContent = message; };
    let outputHtml = '';
    let outputName = 'converted.html';
    downloadBtn.disabled = true;
    const invalidate = () => { outputHtml = ''; output.value = ''; preview.innerHTML = ''; downloadBtn.disabled = true; };
    const convert = () => {
      const md = input.value;
      if (!md.trim()) { invalidate(); setStatus('请先输入或上传 Markdown 内容'); return; }
      try {
        outputHtml = marked.parse(md);
        output.value = outputHtml;
        preview.innerHTML = outputHtml;
        downloadBtn.disabled = false;
        setStatus('转换完成：HTML ' + outputHtml.length + ' 字符。');
      } catch (e) { invalidate(); setStatus('转换失败：' + (e && e.message ? e.message : String(e))); }
    };
    input.addEventListener('input', () => { invalidate(); setStatus('内容已更改，请重新转换'); });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      invalidate();
      if (!file) return;
      if (!/\.md$|\.markdown$|\.txt$/i.test(file.name)) { setStatus('请选择 .md、.markdown 或 .txt 文件'); return; }
      if (file.size > MAX_FILE_SIZE) { setStatus('文件不能超过 20 MB'); return; }
      try {
        input.value = await file.text();
        outputName = baseName(file.name) + '.html';
        convert();
      } catch (e) { setStatus('无法读取文件：' + (e && e.message ? e.message : String(e))); }
    });
    convertBtn.addEventListener('click', convert);
    copyBtn.addEventListener('click', () => copyText(outputHtml, status, setStatus));
    downloadBtn.addEventListener('click', () => { if (outputHtml) saveBlob(new Blob([outputHtml], { type: 'text/html;charset=utf-8' }), outputName); });
  }
  if (op === 'txt-to-pdf') {
    const input = document.querySelector('#txt-pdf-input');
    const fileInput = document.querySelector('#txt-pdf-file');
    const generateBtn = document.querySelector('#txt-pdf-generate');
    const downloadBtn = document.querySelector('#txt-pdf-download');
    const status = document.querySelector('#txt-pdf-status');
    const setStatus = message => { status.textContent = message; };
    let outputBlob = null;
    let outputName = 'converted.pdf';
    downloadBtn.disabled = true;
    const invalidate = () => { outputBlob = null; downloadBtn.disabled = true; };
    input.addEventListener('input', () => { invalidate(); setStatus('内容已更改，请重新生成 PDF'); });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      invalidate();
      if (!file) return;
      if (!file.name.toLowerCase().endsWith('.txt')) { setStatus('请选择 .txt 文件'); return; }
      if (file.size > MAX_FILE_SIZE) { setStatus('文件不能超过 20 MB'); return; }
      try {
        input.value = await file.text();
        outputName = baseName(file.name) + '.pdf';
        setStatus('已读取 ' + file.name + '（' + input.value.length + ' 字符），请点击“生成 PDF”。');
      } catch (e) { setStatus('无法读取文件：' + (e && e.message ? e.message : String(e))); }
    });
    generateBtn.addEventListener('click', async () => {
      const text = input.value;
      if (!text.trim()) { invalidate(); setStatus('请先输入、粘贴或上传文本'); return; }
      setStatus('正在生成 PDF…');
      try {

        const SCALE = 2;
        const PAGE_W = 595.28, PAGE_H = 841.89;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(PAGE_W * SCALE);
        canvas.height = Math.round(PAGE_H * SCALE);
        const ctx = canvas.getContext('2d');
        const FONT_PX = 28;
        const LINE_HEIGHT = Math.round(FONT_PX * 1.6);
        const MARGIN_X = 96, MARGIN_TOP = 112, MARGIN_BOTTOM = 112;
        const maxWidth = canvas.width - MARGIN_X * 2;
        ctx.font = FONT_PX + 'px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", sans-serif';
        ctx.textBaseline = 'top';

        const wrapLine = line => {
          const wrapped = [];
          let cur = '';
          for (const ch of line.replace(/\t/g, '    ')) {
            if (ctx.measureText(cur + ch).width > maxWidth && cur) { wrapped.push(cur); cur = ch; }
            else cur += ch;
          }
          wrapped.push(cur);
          return wrapped;
        };
        const allLines = [];
        for (const raw of text.split('\n')) allLines.push(...wrapLine(raw));
        const linesPerPage = Math.max(1, Math.floor((canvas.height - MARGIN_TOP - MARGIN_BOTTOM) / LINE_HEIGHT));
        const pages = paginateLines(allLines, linesPerPage);
        if (pages.length > MAX_PDF_PAGES) { invalidate(); setStatus('文本过长：需要 ' + pages.length + ' 页，单次最多生成 200 页，请缩短文本后重试'); return; }
        const pdf = await PDFDocument.create();
        for (const pageLines of pages) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = '#111111';
          pageLines.forEach((line, i) => { ctx.fillText(line, MARGIN_X, MARGIN_TOP + i * LINE_HEIGHT); });
          const pngBytes = await new Promise((resolve, reject) => {
            canvas.toBlob(blob => {
              if (!blob) { reject(new Error('canvas 转图片失败')); return; }
              blob.arrayBuffer().then(resolve, reject);
            }, 'image/png');
          });
          const image = await pdf.embedPng(pngBytes);
          const page = pdf.addPage([PAGE_W, PAGE_H]);
          page.drawImage(image, { x: 0, y: 0, width: PAGE_W, height: PAGE_H });
        }
        const bytes = await pdf.save();
        outputBlob = new Blob([bytes], { type: 'application/pdf' });
        downloadBtn.disabled = false;
        setStatus('生成完成：' + pages.length + ' 页（' + Math.round(outputBlob.size / 1024) + ' KB），可下载 PDF。');
      } catch (e) { invalidate(); setStatus('生成失败：' + (e && e.message ? e.message : String(e))); }
    });
    downloadBtn.addEventListener('click', () => { if (outputBlob) saveBlob(outputBlob, outputName); });
  }
}
