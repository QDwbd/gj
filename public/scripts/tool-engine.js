const root = document.querySelector('.workbench');
if (root) {
  let op = root.dataset.operation;
  const input = document.querySelector('#tool-input');
  const output = document.querySelector('#tool-output');
  const status = document.querySelector('#tool-status');
  const controls = document.querySelector('#tool-controls');
  const meta = document.querySelector('#output-meta');
  const addInput = (id, label, value='', type='text') => {
    const existing = document.querySelector('#' + id);
    if (existing) return existing;
    const wrap = document.createElement('label'); wrap.textContent = label;
    const el = document.createElement('input'); el.id=id; el.type=type; el.value=value; wrap.appendChild(el); controls.appendChild(wrap); return el;
  };
;

  if (op === 'uuid-bulk') addInput('uuid-count','生成数量','10','number');
  const b64encode = s => btoa(unescape(encodeURIComponent(s)));
  const b64decode = s => decodeURIComponent(escape(atob(s.trim())));
;

  const dir = () => document.querySelector('#codec-direction')?.value === 'decode' ? 'decode' : 'encode';
  async function run(s) {
    const v = id => document.querySelector('#'+id)?.value ?? '';
    switch(op) {

      case 'base64-codec': return dir() === 'decode' ? b64decode(s) : b64encode(s);
      case 'password-gen': {
        const lenEl = document.querySelector('#pw-length');
        const hasCustom = !!lenEl;
        const len = hasCustom ? Math.min(64, Math.max(8, Number(lenEl.value) || 20)) : 20;
        let chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%*-_';
        if (hasCustom) {
          let pool = '';
          if (document.querySelector('#pw-upper')?.checked) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
          if (document.querySelector('#pw-lower')?.checked) pool += 'abcdefghijkmnopqrstuvwxyz';
          if (document.querySelector('#pw-digit')?.checked) pool += '23456789';
          if (document.querySelector('#pw-symbol')?.checked) pool += '!@#$%*-_';
          if (pool) chars = pool;
        }
        return Array.from({length:5},()=>{const a=new Uint32Array(len);crypto.getRandomValues(a);return [...a].map(x=>chars[x%chars.length]).join('')}).join('\n');
      }
      case 'binary-codec': return dir() === 'decode' ? new TextDecoder().decode(new Uint8Array(s.trim().split(/\s+/).map(x=>parseInt(x,2)))) : [...new TextEncoder().encode(s)].map(b=>b.toString(2).padStart(8,'0')).join(' ');



      case 'base64url-codec': {
        if (dir() === 'decode') {
          const raw = s.trim();
          if (!/^[A-Za-z0-9_-]*$/.test(raw) || raw.length % 4 === 1) throw Error('Base64URL 格式无效');
          const normalized = raw.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - raw.length % 4) % 4);
          let binary;
          try { binary = atob(normalized); } catch { throw Error('Base64URL 格式无效'); }
          try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, c => c.charCodeAt(0))); }
          catch { throw Error('解码结果不是有效的 UTF-8 文本'); }
        }
        const bytes = new TextEncoder().encode(s);
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
      }

      case 'uuid-bulk': {
        const count = Number(v('uuid-count') || 10);
        if (!Number.isInteger(count) || count < 1 || count > 1000) throw Error('数量必须为 1 到 1000 之间的整数');
        const makeUuid = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
        return Array.from({length: count}, makeUuid).join('\n');
      }

      default: throw Error(`此工具尚未实现：${op}。请反馈此页面，避免输出看似成功的错误结果。`);
    }
  }
  const examples = {
    'base64-codec':'Hello, world!',
    'base64url-codec':'Hello, world!',
    'binary-codec':'Hi',
  };
  if (examples[op] && input) input.placeholder = examples[op];

  const inputStats=document.querySelector('#text-input-stats');
  const outputStats=document.querySelector('#text-output-stats');
  const updateTextStats=()=>{
    if(!inputStats)return;
    const value=input.value;
    const chars=[...value].length;
    const lines=value?value.split(/\r\n|\r|\n/).length:0;
    const bytes=new TextEncoder().encode(value).length;
    inputStats.textContent=chars.toLocaleString()+' 字符 · '+lines+' 行 · '+bytes.toLocaleString()+' 字节';
  };
  if (input) { input.addEventListener('input',updateTextStats); updateTextStats(); }
  document.querySelector('#run-tool')?.addEventListener('click', async () => {
    status.textContent='处理中…';
    try {
      const result=await run(input ? input.value : '');
      const text=String(result);
      root.dataset.lastResult=text;
      if(output)output.value=text;
      status.textContent='处理完成';
      if(meta)meta.textContent=`${[...text].length.toLocaleString()} 个字符`;
      if(outputStats)outputStats.textContent=[...text].length.toLocaleString()+' 字符 · '+(text?text.split(/\r\n|\r|\n/).length:0)+' 行';
    } catch(e) {
      if(output)output.value='';
      root.dataset.lastResult='';
      status.textContent='处理失败';
      if(meta)meta.textContent=e?.message||'请检查输入格式';
      if(outputStats)outputStats.textContent='请检查输入格式';
    }
  });
  if (input) input.addEventListener('keydown',event=>{
    if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){
      event.preventDefault();
      document.querySelector('#run-tool')?.click();
    }
  });
  document.querySelector('#clear-tool')?.addEventListener('click',()=>{input.value='';if(output)output.value='';status.textContent='等待输入';if(meta)meta.textContent='结果仅在本页显示';if(outputStats)outputStats.textContent='等待处理';updateTextStats();input.focus();});
  const fallbackCopy = text => { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.top='0'; ta.style.left='0'; ta.style.width='2em'; ta.style.height='2em'; ta.style.padding='0'; ta.style.border='none'; ta.style.outline='none'; ta.style.boxShadow='none'; ta.style.background='transparent'; ta.style.opacity='0'; document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, ta.value.length); } catch (e) {} let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); return ok; };
  document.querySelector('#copy-tool')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(output.value);status.textContent='已复制';}catch{if(fallbackCopy(output.value)){status.textContent='已复制';}else{output.select();status.textContent='请手动复制';}}});

  const setCodecDir = d => {
    const dirEl = document.querySelector('#codec-direction');
    if (dirEl) dirEl.value = d;
    document.querySelectorAll?.('[data-codec-dir]')?.forEach(b => b.classList.toggle('is-active', b.dataset.codecDir === d));
  };
  document.querySelectorAll?.('[data-codec-dir]')?.forEach(b => b.addEventListener('click', () => setCodecDir(b.dataset.codecDir)));

  try {
    const params = new URLSearchParams(location.search);
    const carried = params.get('q') || '';
    if (carried && input) { input.value = carried; updateTextStats(); }
  } catch {}
}
