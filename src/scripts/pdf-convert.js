import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
const root = document.querySelector('#pdf-convert-workbench');
if (root) {
  const op = root.dataset.pdfOperation;
  const saveBlob = (blob, filename) => {

    const file = /\.(pdf|txt)$/i.test(filename) ? new Blob([blob], { type: 'application/octet-stream' }) : blob;
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1200);
  };
  const isPdfFile = file => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (op === 'pdf-image-codec') {
    const fileInput = document.querySelector('#images-pdf-files');
    const list = document.querySelector('#images-pdf-list');
    const generate = document.querySelector('#images-pdf-generate');
    const download = document.querySelector('#images-pdf-download');
    const status = document.querySelector('#images-pdf-status');
    const setStatus = message => { status.textContent = message; };
    let files = [];
    let outputBlob = null;
    download.disabled = true;
    const renderList = () => {
      list.replaceChildren();
      if (!files.length) { list.textContent = '尚未选择图片'; return; }
      files.forEach((file, index) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #e5e7eb';
        const name = document.createElement('span');
        name.style.cssText = 'flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        name.textContent = (index + 1) + '. ' + file.name + '（' + Math.round(file.size / 1024) + ' KB）';
        const up = document.createElement('button');
        up.className = 'secondary-button'; up.type = 'button'; up.textContent = '上移'; up.disabled = index === 0;
        up.addEventListener('click', () => { const item = files.splice(index, 1)[0]; files.splice(index - 1, 0, item); outputBlob = null; download.disabled = true; renderList(); setStatus('顺序已调整，请重新生成 PDF。'); });
        const down = document.createElement('button');
        down.className = 'secondary-button'; down.type = 'button'; down.textContent = '下移'; down.disabled = index === files.length - 1;
        down.addEventListener('click', () => { const item = files.splice(index, 1)[0]; files.splice(index + 1, 0, item); outputBlob = null; download.disabled = true; renderList(); setStatus('顺序已调整，请重新生成 PDF。'); });
        const del = document.createElement('button');
        del.className = 'secondary-button'; del.type = 'button'; del.textContent = '删除';
        del.addEventListener('click', () => { files.splice(index, 1); outputBlob = null; download.disabled = true; renderList(); setStatus(files.length ? '已删除 1 张图片，请重新生成 PDF。' : '已删除全部图片。'); });
        row.append(name, up, down, del);
        list.appendChild(row);
      });
    };
    const loadImageElement = file => new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(Error('无法解码图片：' + file.name)); };
      img.src = url;
    });
    const imageToPngBytes = async file => {
      const img = await loadImageElement(file);
      if (img.naturalWidth * img.naturalHeight > 16000000) throw Error('图片像素超过 1600 万：' + file.name);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const blob = await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(Error('图片转码失败：' + file.name)), 'image/png'));
      return new Uint8Array(await blob.arrayBuffer());
    };
    renderList();
    fileInput.addEventListener('change', () => {
      outputBlob = null; download.disabled = true;
      const picked = Array.from(fileInput.files || []);
      if (!picked.length) { files = []; renderList(); return; }
      if (picked.length > 50) { setStatus('一次最多选择 50 张图片'); return; }
      if (picked.some(f => !f.type.startsWith('image/') && !/\.(jpe?g|png|webp|gif|avif)$/i.test(f.name))) { setStatus('列表中包含非图片文件，仅支持 JPG / PNG / WebP / GIF / AVIF'); return; }
      if (picked.reduce((sum, f) => sum + f.size, 0) > 100 * 1024 * 1024) { setStatus('所选图片总大小不能超过 100 MB'); return; }
      files = picked;
      renderList();
      setStatus('已选择 ' + files.length + ' 张图片，可上下移动调整顺序后生成 PDF。');
    });
    generate.addEventListener('click', async () => {
      if (!files.length) { setStatus('请先选择图片'); return; }
      try {
        const out = await PDFDocument.create();
        for (const file of files) {
          const bytes = new Uint8Array(await file.arrayBuffer());
          let embedded;
          if (file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name)) embedded = await out.embedJpg(bytes);
          else if (file.type === 'image/png' || /\.png$/i.test(file.name)) embedded = await out.embedPng(bytes);
          else embedded = await out.embedPng(await imageToPngBytes(file));
          const page = out.addPage([595.28, 841.89]);
          const scale = Math.min(595.28 / embedded.width, 841.89 / embedded.height);
          const width = embedded.width * scale, height = embedded.height * scale;
          page.drawImage(embedded, { x: (595.28 - width) / 2, y: (841.89 - height) / 2, width, height });
        }
        const pdfBytes = await out.save();
        outputBlob = new Blob([pdfBytes], { type: 'application/pdf' });
        download.disabled = false;
        setStatus('生成完成：' + files.length + ' 张图片、' + files.length + ' 页 A4（' + Math.round(outputBlob.size / 1024) + ' KB）。');
      } catch (e) { outputBlob = null; download.disabled = true; setStatus('生成失败：' + (e?.message || String(e))); }
    });
    download.addEventListener('click', () => { if (outputBlob) saveBlob(outputBlob, 'images.pdf'); });
  }
  if (op === 'pdf-to-text') {
    const fileInput = document.querySelector('#pdf-text-file');
    const output = document.querySelector('#pdf-text-output');
    const copy = document.querySelector('#pdf-text-copy');
    const download = document.querySelector('#pdf-text-download');
    const status = document.querySelector('#pdf-text-status');
    const setStatus = message => { status.textContent = message; };
    let pdfDocument = null;
    let sourceName = 'document.txt';
    download.disabled = true;
    fileInput.addEventListener('change', async () => {
      output.value = ''; download.disabled = true;
      if (pdfDocument) { const previous = pdfDocument; pdfDocument = null; previous.destroy().catch(() => {}); }
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!isPdfFile(file)) { setStatus('请选择 PDF 文件'); return; }
      if (file.size > 80 * 1024 * 1024) { setStatus('PDF 文件不能超过 80 MB'); return; }
      try {
        setStatus('正在读取并提取文字…');
        pdfDocument = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        const pages = [];
        for (let n = 1; n <= pdfDocument.numPages; n++) {
          const page = await pdfDocument.getPage(n);
          const content = await page.getTextContent();
          pages.push(content.items.map(item => item.str).join(' '));
          setStatus('正在提取文字：' + n + ' / ' + pdfDocument.numPages + ' 页');
        }
        output.value = pages.join('\n\n');
        sourceName = file.name.replace(/\.pdf$/i, '') + '.txt';
        download.disabled = false;
        setStatus(output.value.trim() ? '提取完成：' + pdfDocument.numPages + ' 页，共 ' + output.value.length + ' 字符。' : '提取完成：未找到可提取的文字，该 PDF 可能是扫描版图片。');
      } catch (e) { pdfDocument = null; download.disabled = true; setStatus('提取失败：文件可能损坏、受密码保护或格式不受支持。'); }
    });
    copy.addEventListener('click', async () => {
      if (!output.value) { setStatus('没有可复制的文字'); return; }
      try {
        await navigator.clipboard.writeText(output.value);
        setStatus('已复制提取的文字。');
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = output.value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '0';
        ta.style.width = '2em'; ta.style.height = '2em'; ta.style.padding = '0';
        ta.style.border = 'none'; ta.style.outline = 'none'; ta.style.boxShadow = 'none';
        ta.style.background = 'transparent'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        try { ta.setSelectionRange(0, ta.value.length); } catch (err) {}
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(ta);
        if (ok) setStatus('已复制提取的文字。');
        else { try { output.focus(); output.select(); } catch (err2) {} setStatus('复制失败：请手动选中文本框内容复制。'); }
      }
    });
    download.addEventListener('click', () => { if (output.value || pdfDocument) saveBlob(new Blob([output.value], { type: 'text/plain;charset=utf-8' }), sourceName); });
  }
  if (op === 'pdf-split') {
    const fileInput = document.querySelector('#pdf-split-file');
    const rangesInput = document.querySelector('#pdf-split-ranges');
    const generate = document.querySelector('#pdf-split-generate');
    const list = document.querySelector('#pdf-split-list');
    const downloadAll = document.querySelector('#pdf-split-download-all');
    const status = document.querySelector('#pdf-split-status');
    const setStatus = message => { status.textContent = message; };
    let sourceDocument = null;
    let sourceName = 'document';
    let outputs = [];
    let zipBlob = null;
    downloadAll.disabled = true;
    const clearResults = () => { outputs = []; zipBlob = null; list.replaceChildren(); downloadAll.disabled = true; };
    const parseRanges = (raw, total) => {
      const groups = [];
      for (const part of raw.split(',').map(x => x.trim()).filter(Boolean)) {
        const range = part.match(/^(\d+)\s*-\s*(\d+)$/);
        if (range) {
          const start = Number(range[1]), end = Number(range[2]);
          if (start < 1 || end < start || end > total) throw Error('页码范围无效：' + part);
          const pages = [];
          for (let n = start; n <= end; n++) pages.push(n);
          groups.push(pages);
        } else if (/^\d+$/.test(part)) {
          const n = Number(part);
          if (n < 1 || n > total) throw Error('页码超出范围：' + part);
          groups.push([n]);
        } else throw Error('页码格式错误：请使用 1-3,5,7-9 这样的格式');
      }
      return groups;
    };
    fileInput.addEventListener('change', async () => {
      clearResults(); sourceDocument = null;
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!isPdfFile(file)) { setStatus('请选择 PDF 文件'); return; }
      if (file.size > 80 * 1024 * 1024) { setStatus('PDF 文件不能超过 80 MB'); return; }
      try {
        sourceDocument = await PDFDocument.load(await file.arrayBuffer());
        sourceName = file.name.replace(/\.pdf$/i, '');
        setStatus('已读取 ' + sourceDocument.getPageCount() + ' 页。填写页码范围（如 1-3,5,7-9）后拆分。');
      } catch (e) { sourceDocument = null; setStatus('无法读取 PDF：文件可能损坏、受密码保护或格式不受支持。'); }
    });
    rangesInput.addEventListener('input', () => { clearResults(); setStatus(sourceDocument ? '范围已修改，请重新拆分。' : '请先选择可读取的 PDF 文件'); });
    generate.addEventListener('click', async () => {
      if (!sourceDocument) { setStatus('请先选择可读取的 PDF 文件'); return; }
      clearResults();
      try {
        const raw = rangesInput.value.trim();
        if (!raw) throw Error('请填写页码范围，例如 1-3,5,7-9');
        const groups = parseRanges(raw, sourceDocument.getPageCount());
        if (!groups.length) throw Error('请填写至少一个页码范围');
        if (groups.length > 50) throw Error('一次最多拆分 50 个范围');
        const totalPages = groups.reduce((sum, g) => sum + g.length, 0);
        if (totalPages > 1000) throw Error('拆分结果总页数超过 1000 页限制');
        for (const pages of groups) {
          const out = await PDFDocument.create();
          const copied = await out.copyPages(sourceDocument, pages.map(n => n - 1));
          copied.forEach(page => out.addPage(page));
          const bytes = await out.save();
          const start = pages[0], end = pages[pages.length - 1];
          const filename = pages.length === 1 ? sourceName + '-p' + start + '.pdf' : sourceName + '-p' + start + '-' + end + '.pdf';
          outputs.push({ name: filename, blob: new Blob([bytes], { type: 'application/pdf' }), label: pages.length === 1 ? '第 ' + start + ' 页（1 页）' : '第 ' + start + '–' + end + ' 页（' + pages.length + ' 页）' });
        }
        outputs.forEach(item => {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #e5e7eb';
          const label = document.createElement('span');
          label.style.cssText = 'flex:1';
          label.textContent = item.label + ' · ' + item.name;
          const button = document.createElement('button');
          button.className = 'secondary-button'; button.type = 'button'; button.textContent = '下载';
          button.addEventListener('click', () => saveBlob(item.blob, item.name));
          row.append(label, button);
          list.appendChild(row);
        });

        try {
          const zip = new JSZip();
          outputs.forEach(item => zip.file(item.name, item.blob));
          zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
          downloadAll.disabled = false;
        } catch (zipError) { zipBlob = null; downloadAll.disabled = true; }
        setStatus('拆分完成：' + outputs.length + ' 个文件、共 ' + totalPages + ' 页。');
      } catch (e) { clearResults(); setStatus('拆分失败：' + (e?.message || String(e))); }
    });
    downloadAll.addEventListener('click', () => {
      if (!outputs.length || !zipBlob) return;
      saveBlob(zipBlob, sourceName + '-split.zip');
      setStatus('已打包下载全部 ' + outputs.length + ' 个文件（' + Math.round(zipBlob.size / 1024) + ' KB）。');
    });
  }
}
