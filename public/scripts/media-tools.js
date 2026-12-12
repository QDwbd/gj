const root = document.querySelector('#media-workbench');
if (root) {
  const op = root.dataset.mediaOperation;
  const status = document.querySelector('#media-status');
  const setStatus = message => { status.textContent = message; };
  if (op === 'image-base64-codec') {
    const directionInput = document.querySelector('#media-direction');
    const encodePanel = document.querySelector('#media-panel-encode');
    const decodePanel = document.querySelector('#media-panel-decode');
    const setDir = dir => {
      directionInput.value = dir;
      encodePanel.hidden = dir !== 'encode';
      decodePanel.hidden = dir !== 'decode';
      document.querySelectorAll('[data-media-dir]').forEach(b => b.classList.toggle('is-active', b.dataset.mediaDir === dir));
    };
    document.querySelectorAll('[data-media-dir]').forEach(b => b.addEventListener('click', () => setDir(b.dataset.mediaDir)));

    const file = document.querySelector('#media-image-file');
    const output = document.querySelector('#media-base64-output');
    const runEncode = () => {
      const f = file.files && file.files[0];
      if (!f) { setStatus('请先选择图片'); return; }
      if (!['image/png','image/jpeg','image/webp','image/gif','image/avif'].includes(f.type)) { setStatus('仅支持 PNG、JPEG、WebP、GIF、AVIF 图片'); return; }
      if (f.size > 20 * 1024 * 1024) { setStatus('文件超过 20 MB 限制'); return; }
      const reader = new FileReader();
      reader.onerror = () => setStatus('读取文件失败');
      reader.onload = () => { output.value = String(reader.result); setStatus('转换完成：' + Math.round(f.size / 1024) + ' KB'); };
      reader.readAsDataURL(f);
    };
    document.querySelector('#media-convert-encode').addEventListener('click', runEncode);
    const fallbackCopy = text => { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.top='0'; ta.style.left='0'; ta.style.width='2em'; ta.style.height='2em'; ta.style.padding='0'; ta.style.border='none'; ta.style.outline='none'; ta.style.boxShadow='none'; ta.style.background='transparent'; ta.style.opacity='0'; document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, ta.value.length); } catch (e) {} let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); return ok; };
    document.querySelector('#media-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(output.value); setStatus('已复制 Data URL'); }
      catch { if (fallbackCopy(output.value)) { setStatus('已复制 Data URL'); } else { output.select(); setStatus('浏览器不允许自动复制，请手动复制'); } }
    });
    document.querySelector('#media-clear-encode').addEventListener('click', () => { file.value = ''; output.value = ''; setStatus('已清空'); });

    const input = document.querySelector('#media-base64-input');
    const preview = document.querySelector('#media-image-preview');
    const mime = document.querySelector('#media-mime');
    let actualMime=mime.value;
    const show = () => {
      const raw = input.value.trim();
      document.querySelector('#media-download-decode').disabled=true;
      if (!raw) { preview.removeAttribute('src'); setStatus('请输入 Base64 或 Data URL'); return; }
      const dataMime=raw.match(/^data:(image\/[a-z0-9.+-]+);base64,/i);
      if(raw.startsWith('data:')&&!dataMime){preview.removeAttribute('src');setStatus('Data URL 格式无效或不是 Base64 图片');return;}
      actualMime=dataMime?dataMime[1].toLowerCase():mime.value;
      const url = dataMime ? raw : 'data:' + actualMime + ';base64,' + raw.replace(/\s/g, '');
      preview.onload = () => { setStatus('图片已解码：' + preview.naturalWidth + ' × ' + preview.naturalHeight + ' px'); document.querySelector('#media-download-decode').disabled = false; };
      preview.onerror = () => { setStatus('解码失败：请检查 Base64 内容与图片 MIME 类型'); document.querySelector('#media-download-decode').disabled = true; };
      preview.src = url;
    };
    document.querySelector('#media-convert-decode').addEventListener('click', show);
    document.querySelector('#media-download-decode').addEventListener('click', () => {
      if (!preview.src || !preview.naturalWidth) return;
      const dataUrl = preview.src;
      const bin = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

      const blob = new Blob([bytes], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'decoded-image.' + ({'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif'}[actualMime] || 'png');
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1200);
    });
    document.querySelector('#media-clear-decode').addEventListener('click', () => { input.value = ''; preview.removeAttribute('src'); document.querySelector('#media-download-decode').disabled = true; setStatus('已清空'); });
    setDir('encode');
  }
  if (op === 'svg-to-png') {
    const input = document.querySelector('#media-svg-input');
    const canvas = document.querySelector('#media-svg-canvas');
    const ctx = canvas.getContext('2d');
    let ready = false;
    document.querySelector('#media-convert').addEventListener('click', () => {
      ready=false;canvas.hidden=true;document.querySelector('#media-download').disabled=true;
      const svg = input.value.trim();
      if (!svg.startsWith('<svg') && !/^<\?xml[\s\S]*?<svg/.test(svg)) { setStatus('请输入有效的 SVG 标记'); return; }
      if (/<script\b|<foreignObject\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/)|url\(\s*["']?https?:|<!DOCTYPE|<!ENTITY/i.test(svg)) { setStatus('出于安全考虑，SVG 不可包含脚本、外部资源或事件处理器'); return; }
      const width = Number(document.querySelector('#media-svg-width').value), height = Number(document.querySelector('#media-svg-height').value);
      if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 4096 || height > 4096 || width * height > 16000000) { setStatus('宽高必须为 1–4096 px，且总像素不超过 1600 万'); return; }
      const blob = new Blob([svg], {type:'image/svg+xml;charset=utf-8'});
      const url = URL.createObjectURL(blob), img = new Image();
      img.onload = () => {
        canvas.width = width; canvas.height = height;
        ctx.clearRect(0,0,width,height); ctx.drawImage(img,0,0,width,height);
        URL.revokeObjectURL(url); ready = true;
        canvas.hidden = false; document.querySelector('#media-download').disabled = false;
        setStatus('已渲染为 PNG：' + width + ' × ' + height + ' px');
      };
      img.onerror = () => { URL.revokeObjectURL(url); ready = false; setStatus('SVG 无法解析，请检查标签与属性'); };
      img.src = url;
      setStatus('正在渲染 SVG…');
    });
    document.querySelector('#media-download').addEventListener('click', () => {
      if (!ready) return;

      try {
        const dataUrl = canvas.toDataURL('image/png');
        const bin = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

        const blob = new Blob([bytes], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = 'converted.svg.png'; document.body.appendChild(a); a.click();
        setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
      } catch { setStatus('PNG 导出失败'); }
    });
    document.querySelector('#media-clear').addEventListener('click', () => { input.value = ''; canvas.hidden = true; ready = false; document.querySelector('#media-download').disabled = true; setStatus('已清空'); });
  }
  if (op === 'image-overlay') {
    const topFile = document.querySelector('#overlay-top-file');
    const baseFile = document.querySelector('#overlay-base-file');
    const topInfo = document.querySelector('#overlay-top-info');
    const baseInfo = document.querySelector('#overlay-base-info');
    const canvas = document.querySelector('#overlay-canvas');
    const downloadBtn = document.querySelector('#overlay-download');
    const MAX_BYTES = 25 * 1024 * 1024;
    const TYPES = ['image/png','image/jpeg','image/webp','image/gif','image/avif'];
    let top = null, base = null, outputBytes = null;
    const loadSeq = { top: 0, base: 0 };
    const invalidate = () => { outputBytes = null; downloadBtn.disabled = true; canvas.hidden = true; };
    const loadImage = (file, label) => new Promise((resolve, reject) => {
      if (!TYPES.includes(file.type)) { reject(new Error(label + '仅支持 PNG、JPEG、WebP、GIF、AVIF 图片')); return; }
      if (file.size > MAX_BYTES) { reject(new Error(label + '超过 25 MB 限制')); return; }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ file, img, url, width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(label + '无法读取，请换一张图片')); };
      img.src = url;
    });
    const generate = () => {
      invalidate();
      if (!top || !base) { setStatus(!top && !base ? '请选择图一和图二' : !top ? '还差图一（上层）' : '还差图二（下层底图）'); return; }
      try {
        canvas.width = base.width;
        canvas.height = base.height;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, base.width, base.height);
        ctx.drawImage(base.img, 0, 0);
        const x = Math.round((base.width - top.width) / 2);
        const y = Math.round((base.height - top.height) / 2);
        ctx.drawImage(top.img, x, y);
        const dataUrl = canvas.toDataURL('image/png');
        if (!dataUrl.startsWith('data:image/png;base64,') || dataUrl.length < 100) throw new Error('too-large');
        const bin = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        outputBytes = bytes;
        canvas.hidden = false;
        downloadBtn.disabled = false;
        const clipped = top.width > base.width || top.height > base.height;
        const animated = top.file.type === 'image/gif' || base.file.type === 'image/gif';
        setStatus('已生成：输出 ' + base.width + ' × ' + base.height + ' px（与图二相同），图一 ' + top.width + ' × ' + top.height + ' px 原尺寸居中叠放，PNG ' + Math.max(1, Math.round(bytes.length / 1024)) + ' KB' + (clipped ? '；图一超出图二的部分已裁掉' : '') + (animated ? '；动图只取第一帧' : ''));
      } catch {
        invalidate();
        setStatus('生成失败：图片像素太大，浏览器无法生成原始尺寸的 PNG；为不改变清晰度，这里没有缩小处理，请换小一点的图');
      }
    };
    const pick = async (slot, input, info, label) => {
      const seq = ++loadSeq[slot];
      const file = input.files && input.files[0];
      invalidate();
      if (!file) {
        if (slot === 'top') { if (top) URL.revokeObjectURL(top.url); top = null; } else { if (base) URL.revokeObjectURL(base.url); base = null; }
        info.textContent = '尚未选择' + label;
        return;
      }
      info.textContent = '正在读取' + label + '…';
      try {
        const loaded = await loadImage(file, label);
        if (seq !== loadSeq[slot]) { URL.revokeObjectURL(loaded.url); return; }
        if (slot === 'top') { if (top) URL.revokeObjectURL(top.url); top = loaded; } else { if (base) URL.revokeObjectURL(base.url); base = loaded; }
        info.textContent = label + '：' + file.name + ' · ' + loaded.width + ' × ' + loaded.height + ' px';
        generate();
      } catch (e) {
        if (seq !== loadSeq[slot]) return;
        info.textContent = '尚未选择' + label;
        input.value = '';
        setStatus(e.message);
      }
    };
    topFile.addEventListener('change', () => pick('top', topFile, topInfo, '图一'));
    baseFile.addEventListener('change', () => pick('base', baseFile, baseInfo, '图二'));
    document.querySelector('#overlay-generate').addEventListener('click', generate);
    downloadBtn.addEventListener('click', () => {
      if (!outputBytes) return;
      const blob = new Blob([outputBytes], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'overlay.png'; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    });
    document.querySelector('#overlay-clear').addEventListener('click', () => {
      loadSeq.top++; loadSeq.base++;
      if (top) URL.revokeObjectURL(top.url);
      if (base) URL.revokeObjectURL(base.url);
      top = null; base = null;
      topFile.value = ''; baseFile.value = '';
      topInfo.textContent = '尚未选择图一';
      baseInfo.textContent = '尚未选择图二';
      invalidate();
      setStatus('已清空');
    });
  }
}
