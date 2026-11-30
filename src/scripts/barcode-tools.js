import bwipjs from 'bwip-js';

const root = document.querySelector('#barcode-workbench');
if (root) {
  const op = root.dataset.barcodeOperation;
  const input = document.querySelector('#barcode-text');
  const canvas = document.querySelector('#barcode-canvas');
  const status = document.querySelector('#barcode-status');
  const download = document.querySelector('#barcode-download');
  const setStatus = message => { status.textContent = message; };
  const hexToRgb = hex => {
    const h = String(hex || '#000000').replace('#', '');
    const full = h.length === 3 ? [...h].map(c => c + c).join('') : h;
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
  };
  const gradientMode = () => document.querySelector('#gradient-mode')?.value || 'solid';
  const gradientType = () => document.querySelector('#gradient-type')?.value || 'linear-x';
  // gradient 插值：按像素位置算出 0..1 的进度 t，再在起始色与结束色之间线性插值。
  // linear-x 按 x；linear-y 按 y；linear-diag 按 (x+y)；linear-diag2 按 (x + (高-y))；
  // radial 按到中心距离 / 到角落的最大距离；conic 按 atan2 角度 / 360°。
  const gradientT = (x, y, w, h, type) => {
    const cx = (w - 1) / 2, cy = (h - 1) / 2;
    switch (type) {
      case 'linear-y': return h > 1 ? y / (h - 1) : 0;
      case 'linear-diag': return (w + h) > 2 ? (x + y) / ((w - 1) + (h - 1)) : 0;
      case 'linear-diag2': return (w + h) > 2 ? (x + (h - 1 - y)) / ((w - 1) + (h - 1)) : 0;
      case 'radial': {
        const max = Math.hypot(cx, cy) || 1;
        return Math.min(1, Math.hypot(x - cx, y - cy) / max);
      }
      case 'conic': {
        const deg = (Math.atan2(y - cy, x - cx) * 180 / Math.PI + 360) % 360;
        return deg / 360;
      }
      case 'linear-x':
      default: return w > 1 ? x / (w - 1) : 0;
    }
  };
  const applyGradient = () => {
    if (gradientMode() !== 'gradient' || !canvas.width || !canvas.height) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    const from = hexToRgb(document.querySelector('#gradient-from')?.value || '#3A87FE');
    const to = hexToRgb(document.querySelector('#gradient-to')?.value || '#FF6250');
    const bg = hexToRgb(document.querySelector('#barcode-background')?.value || '#ffffff');
    const type = gradientType();
    const image = ctx.getImageData(0, 0, w, h);
    const data = image.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        // 深色模块：与背景色差异足够大的像素视为模块，按位置算渐变色；浅色像素保持背景色。
        const diff = Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]);
        if (diff > 60) {
          const t = gradientT(x, y, w, h, type);
          data[i] = Math.round(from[0] + (to[0] - from[0]) * t);
          data[i + 1] = Math.round(from[1] + (to[1] - from[1]) * t);
          data[i + 2] = Math.round(from[2] + (to[2] - from[2]) * t);
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  };
  const updateGradientPreview = () => {
    const bar = document.querySelector('#gradient-preview');
    if (!bar) return;
    const from = document.querySelector('#gradient-from')?.value || '#3A87FE';
    const to = document.querySelector('#gradient-to')?.value || '#FF6250';
    if (gradientMode() === 'gradient') {
      const css = {
        'linear-x': `linear-gradient(90deg, ${from}, ${to})`,
        'linear-y': `linear-gradient(180deg, ${from}, ${to})`,
        'linear-diag': `linear-gradient(135deg, ${from}, ${to})`,
        'linear-diag2': `linear-gradient(225deg, ${from}, ${to})`,
        'radial': `radial-gradient(circle, ${from}, ${to})`,
        'conic': `conic-gradient(from 0deg, ${from}, ${to})`
      }[gradientType()] || `linear-gradient(90deg, ${from}, ${to})`;
      bar.style.background = css;
    } else {
      bar.style.background = document.querySelector('#barcode-foreground')?.value || '#000000';
    }
  };
  const render = () => {
    canvas.hidden = true; download.disabled = true;
    const text = input.value;
    if (!text.trim()) { setStatus('请输入要编码的内容'); download.disabled = true; return; }
    if (text.length > 2048) { setStatus('内容过长，请限制在 2048 个字符以内'); download.disabled = true; return; }
    const bcid = op === 'qr-generator' ? 'qrcode' : document.querySelector('#barcode-type').value;
    const scale = Number(document.querySelector('#barcode-scale').value);
    const padding = Number(document.querySelector('#barcode-padding').value);
    const options = {
      bcid,
      text,
      scale,
      padding,
      backgroundcolor: document.querySelector('#barcode-background').value.replace('#',''),
      // 渐变模式下先以纯黑渲染做底，再逐像素重着色；纯色模式保持原有前景色行为。
      barcolor: gradientMode() === 'gradient' ? '000000' : document.querySelector('#barcode-foreground').value.replace('#','')
    };
    if (bcid !== 'qrcode') {
      options.height = Number(document.querySelector('#barcode-height').value);
      options.includetext = document.querySelector('#barcode-human-readable').checked;
      options.textxalign = 'center';
    }
    try {
      bwipjs.toCanvas(canvas, options);
      // 生成成功后、显示之前做渐变重着色；生成失败时不重着色。
      applyGradient();
      canvas.hidden = false;
      download.disabled = false;
      setStatus((bcid === 'qrcode' ? '二维码' : '条码') + '生成成功：' + canvas.width + ' × ' + canvas.height + ' px');
    } catch (error) {
      download.disabled = true;
      canvas.hidden = true;
      setStatus('生成失败：' + (error?.message || String(error)) + '。请检查内容是否符合所选编码标准。');
    }
  };
  input.addEventListener('input',()=>{canvas.hidden=true;download.disabled=true;});
  document.querySelector('#barcode-generate').addEventListener('click', render);
  document.querySelector('#barcode-reset').addEventListener('click', () => {
    input.value = op === 'qr-generator' ? 'https://example.com' : '5901234123457';
    document.querySelector('#barcode-scale').value = '3';
    document.querySelector('#barcode-padding').value = '10';
    const height = document.querySelector('#barcode-height'); if (height) height.value = '15';
    const humanReadable = document.querySelector('#barcode-human-readable'); if (humanReadable) humanReadable.checked = true;
    document.querySelector('#barcode-background').value = '#ffffff';
    document.querySelector('#barcode-foreground').value = '#000000';
    // 渐变重置：模式回渐变、起始 #3A87FE、结束 #FF6250、格式回 linear-diag（线性对角）。
    const mode = document.querySelector('#gradient-mode'); if (mode) mode.value = 'gradient';
    const from = document.querySelector('#gradient-from'); if (from) from.value = '#3A87FE';
    const to = document.querySelector('#gradient-to'); if (to) to.value = '#FF6250';
    const type = document.querySelector('#gradient-type'); if (type) type.value = 'linear-diag';
    updateGradientPreview();
    if (op === 'barcode-generator') document.querySelector('#barcode-type').value = 'code128';
    canvas.hidden = true; download.disabled = true; setStatus('已重置，请点击生成');
  });
  download.addEventListener('click', () => {
    if (canvas.hidden || !canvas.width) return;
    // iOS Safari 要求下载同步发生在点按手势里：toBlob 回调是异步的，点按后才点链接会被当作导航打开预览。
    // 改成同步的 toDataURL → atob → Blob，全程在点击处理里完成。
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const bin = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      // PNG 用 octet-stream：iOS Safari 看到 image/png 会直接打开预览而不是下载，文件名仍是 .png。
      const blob = new Blob([bytes], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (op === 'qr-generator' ? 'qrcode' : 'barcode') + '.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1200);
      setStatus('已导出 ' + a.download);
    } catch { setStatus('导出失败，请重试'); }
  });
  // 渐变控制：改动即更新预览条；已生成过则重新渲染以应用新渐变。
  ['#gradient-mode', '#gradient-from', '#gradient-to', '#gradient-type', '#barcode-foreground'].forEach(sel => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.addEventListener('input', () => { updateGradientPreview(); });
    el.addEventListener('change', () => { updateGradientPreview(); if (!canvas.hidden && canvas.width) render(); });
  });
  updateGradientPreview();
  if (op === 'qr-generator') input.value = 'https://example.com';
  if (op === 'barcode-generator') input.value = '5901234123457';
}
