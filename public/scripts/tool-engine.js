const root = document.querySelector('.workbench');
if (root) {
  let op = root.dataset.operation;
  const codecOperation = document.querySelector('#codec-operation');
  const securityOperation = document.querySelector('#security-operation');
  if (op === 'smart-codec') op = codecOperation?.value || 'auto';
  if (op === 'smart-security') op = securityOperation?.value || 'password-gen';
  const codecOps = ['auto','url-encode','url-decode','base64-encode','base64-decode','base64url-encode','base64url-decode','hex-encode','hex-decode','binary-encode','binary-decode','unicode-inspect','unicode-escape','unicode-unescape','jwt-decode','url-parse','querystring-parse','querystring-build','html-encode','html-decode'];
  const securityOps = ['password-gen','uuid-bulk','keypair-gen','password-strength','hash-sha256','hash-sha1','hash-sha512','hmac-sha256'];
  // 智能识别：按内容特征给出建议 op（通用规则，不只服务于当前工作台）。
  const detectSmart = (raw) => {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+/.test(s)) return 'jwt-decode';
    if (/^https?:\/\/\S+$/.test(s) && s.includes('?')) return 'url-parse';
    if (/^https?:\/\/\S+$/.test(s)) return 'url-parse';
    if (/%[0-9a-fA-F]{2}/.test(s)) return 'url-decode';
    if (/^\\u[0-9a-fA-F]{4}/.test(s)) return 'unicode-unescape';
    if (/^&(?:lt|gt|amp|quot);/.test(s)) return 'html-decode';
    if (/^(?:[A-Za-z0-9+/]{4})+(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s) && s.length >= 8) return 'base64-decode';
    if (/^[01 ]+$/.test(s) && s.replace(/ /g,'').length % 8 === 0) return 'binary-decode';
    if (/^[0-9a-fA-F ]+$/.test(s) && s.replace(/ /g,'').length >= 4) return 'hex-decode';
    return '';
  };
  globalThis.__detectSmart = detectSmart;
  globalThis.__codecOps = codecOps; globalThis.__securityOps = securityOps;
  const input = document.querySelector('#tool-input');
  const output = document.querySelector('#tool-output');
  const status = document.querySelector('#tool-status');
  const controls = document.querySelector('#tool-controls');
  const meta = document.querySelector('#output-meta');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const addInput = (id, label, value='', type='text') => {
    const existing = document.querySelector('#' + id);
    if (existing) return existing;
    const wrap = document.createElement('label'); wrap.textContent = label;
    const el = document.createElement('input'); el.id=id; el.type=type; el.value=value; wrap.appendChild(el); controls.appendChild(wrap); return el;
  };
  const addTextArea = (id, label, value='') => { const existing = document.querySelector('#' + id); if (existing) return existing; const wrap=document.createElement('label'); wrap.textContent=label; const el=document.createElement('textarea'); el.id=id; el.value=value; el.rows=4; wrap.appendChild(el); controls.appendChild(wrap); return el; };
  const renderCodecControls = () => {
    if (!codecOperation) return;
    op = codecOperation.value;
    controls.innerHTML = '';
    const label = codecOperation.options[codecOperation.selectedIndex]?.textContent || '智能编解码';
    root.querySelector('.workbench-head strong').textContent = label + '工作台';
    input.placeholder = op === 'auto' ? '粘贴任意内容，点“智能识别”自动判断格式…' : op === 'jwt-decode' ? '粘贴 JWT（eyJ 开头，三段）…' : op === 'url-parse' ? '粘贴完整 URL，例如 https://example.com/path?a=1…' : op.startsWith('base64') ? '粘贴 Base64 / Base64URL 文本…' : op.startsWith('hex') ? '粘贴十六进制文本…' : op.startsWith('binary') ? '粘贴 8 位二进制文本…' : '输入或粘贴需要处理的内容…';
  };
  if (codecOperation) { codecOperation.addEventListener('change',renderCodecControls); renderCodecControls(); }
  const renderSecurityControls = () => {
    if (!securityOperation) return;
    op = securityOperation.value;
    if (controls) controls.innerHTML = '';
    if (op === 'uuid-bulk') addInput('uuid-count','生成数量','10','number');
    if (op === 'hmac-sha256') addInput('secret-key','HMAC 密钥');
    const label = securityOperation.options[securityOperation.selectedIndex]?.textContent || '安全生成';
    root.querySelector('.workbench-head strong').textContent = label + '工作台';
    if (input) input.placeholder = op === 'password-strength' ? '粘贴要检查的密码…' : op === 'uuid-bulk' ? '点击运行即可批量生成 UUID…' : op.startsWith('hash') || op === 'hmac-sha256' ? '输入要计算摘要的文本…' : '点击运行即可生成…';
  };
  if (securityOperation) { securityOperation.addEventListener('change',renderSecurityControls); renderSecurityControls(); }
;

  if (op === 'uuid-bulk') addInput('uuid-count','生成数量','10','number');
  const b64encode = s => btoa(unescape(encodeURIComponent(s)));
  const b64decode = s => decodeURIComponent(escape(atob(s.trim())));
  const toHex = s => [...new TextEncoder().encode(s)].map(b=>b.toString(16).padStart(2,'0')).join(' ');
  const fromHex = s => new TextDecoder().decode(new Uint8Array(s.trim().split(/[\s,:-]+/).filter(Boolean).map(x=>parseInt(x,16))));
  const sha = async (s, alg) => [...new Uint8Array(await crypto.subtle.digest(alg,new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const arrayBufferToPem = (buf, label) => { const bytes = new Uint8Array(buf); let binary = ''; for (const b of bytes) binary += String.fromCharCode(b); const b64 = btoa(binary); const lines = []; for (let i = 0; i < b64.length; i += 64) lines.push(b64.slice(i, i + 64)); return `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----`; };
  const htmlEscape = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const htmlUnescape = s => { const d=document.createElement('textarea'); d.innerHTML=s; return d.value; };
;
  async function run(s) {
    const v = id => document.querySelector('#'+id)?.value ?? '';
    const n = id => Number(v(id));
    switch(op) {

      case 'html-encode': return htmlEscape(s);
      case 'html-decode': return htmlUnescape(s);





      case 'url-encode': return encodeURIComponent(s);
      case 'url-decode': return decodeURIComponent(s.trim());
      case 'base64-encode': return b64encode(s);
      case 'base64-decode': return b64decode(s);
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
      case 'hash-sha256': return await sha(s,'SHA-256');
      case 'hash-sha1': return await sha(s,'SHA-1');
      case 'hash-sha512': return await sha(s,'SHA-512');
      case 'hmac-sha256': {if(!v('secret-key'))throw Error('请填写 HMAC 密钥');const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(v('secret-key')),{name:'HMAC',hash:'SHA-256'},false,['sign']);const sig=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(s));return [...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');}
      case 'jwt-decode': {const p=s.trim().split('.');if(p.length<2)throw Error('JWT 应包含至少两段');return JSON.stringify({header:JSON.parse(b64decode(p[0].replace(/-/g,'+').replace(/_/g,'/'))),payload:JSON.parse(b64decode(p[1].replace(/-/g,'+').replace(/_/g,'/'))),warning:'仅解码，不验证签名'},null,2);}
      case 'url-parse': {const u=new URL(s.trim());return JSON.stringify({href:u.href,protocol:u.protocol,host:u.host,hostname:u.hostname,port:u.port,pathname:u.pathname,search:u.search,hash:u.hash},null,2);}
      case 'querystring-parse': {let q=s.trim();if(/^https?:\/\//i.test(q)){q=new URL(q).search;}else{q=q.includes('?')?q.slice(q.indexOf('?')+1):q.replace(/^\?/,'');}return JSON.stringify(Object.fromEntries(new URLSearchParams(q)),null,2);}
      case 'querystring-build': {const o=JSON.parse(s);return new URLSearchParams(o).toString();}
      case 'binary-encode': return [...new TextEncoder().encode(s)].map(b=>b.toString(2).padStart(8,'0')).join(' ');
      case 'binary-decode': return new TextDecoder().decode(new Uint8Array(s.trim().split(/\s+/).map(x=>parseInt(x,2))));
      case 'hex-encode': return toHex(s);
      case 'hex-decode': return fromHex(s);

      case 'unicode-inspect': return [...s].map(c=>`${c}  U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')}  UTF-16: ${Array.from({length:c.length},(_,i)=>c.charCodeAt(i).toString(16).padStart(4,'0')).join(' ')}`).join('\n');


      case 'password-strength': {let score=0;if(s.length>=12)score++;if(s.length>=16)score++;if(/[a-z]/.test(s)&&/[A-Z]/.test(s))score++;if(/\d/.test(s))score++;if(/[^A-Za-z0-9]/.test(s))score++;return `长度：${s.length}\n强度估算：${['很弱','较弱','一般','较强','强','很强'][score]}\n提示：这是本地启发式估算，不代表密码绝对安全。`;}





      case 'base64url-encode': {
        const bytes = new TextEncoder().encode(s);
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
      }
      case 'base64url-decode': {
        const raw = s.trim();
        if (!/^[A-Za-z0-9_-]*$/.test(raw) || raw.length % 4 === 1) throw Error('Base64URL 格式无效');
        const normalized = raw.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - raw.length % 4) % 4);
        let binary;
        try { binary = atob(normalized); } catch { throw Error('Base64URL 格式无效'); }
        try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, c => c.charCodeAt(0))); }
        catch { throw Error('解码结果不是有效的 UTF-8 文本'); }
      }





      case 'uuid-bulk': {
        const count = Number(v('uuid-count') || 10);
        if (!Number.isInteger(count) || count < 1 || count > 1000) throw Error('数量必须为 1 到 1000 之间的整数');
        const makeUuid = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
        return Array.from({length: count}, makeUuid).join('\n');
      }
      case 'keypair-gen': {
        const norm = (s || '').trim().toUpperCase().replace(/[-\s]/g, '') || 'ED25519';
        let alg, usages;
        if (norm === 'ED25519') { alg = { name: 'Ed25519' }; usages = ['sign', 'verify']; }
        else if (norm === 'X25519') { alg = { name: 'X25519' }; usages = ['deriveKey', 'deriveBits']; }
        else if (/^RSA(2048|3072|4096)?$/.test(norm)) { alg = { name: 'RSASSA-PKCS1-v1_5', modulusLength: Number(norm.slice(3)) || 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }; usages = ['sign', 'verify']; }
        else if (/^ECDSA(P256|P384|P521)?$/.test(norm)) { alg = { name: 'ECDSA', namedCurve: norm.slice(5) ? 'P-' + norm.slice(6) : 'P-256' }; usages = ['sign', 'verify']; }
        else if (/^ECDH(P256|P384|P521)?$/.test(norm)) { alg = { name: 'ECDH', namedCurve: norm.slice(4) ? 'P-' + norm.slice(5) : 'P-256' }; usages = ['deriveKey', 'deriveBits']; }
        else throw Error('密钥类型无效，请用 Ed25519、X25519、RSA-2048、ECDSA-P-256、ECDH-P-256 等');
        const pair = await crypto.subtle.generateKey(alg, true, usages);
        const pub = await crypto.subtle.exportKey('spki', pair.publicKey);
        const priv = await crypto.subtle.exportKey('pkcs8', pair.privateKey);
        return arrayBufferToPem(pub, 'PUBLIC KEY') + '\n\n' + arrayBufferToPem(priv, 'PRIVATE KEY');
      }







      case 'unicode-escape': return [...s].map(ch => [...ch].map(unit => '\\u' + unit.charCodeAt(0).toString(16).padStart(4,'0')).join('')).join('');
      case 'unicode-unescape': return s.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex,16)));


      default: throw Error(`此工具尚未实现：${op}。请反馈此页面，避免输出看似成功的错误结果。`);
    }
  }
  const examples = {
    'html-encode':'需要编码的 HTML 文本',
    'html-decode':'&lt;div&gt;文本&lt;/div&gt;',
    'url-parse':'https://example.com/path?a=1#top',
    'querystring-parse':'?q=hello&page=2',
    'querystring-build':'{"q":"hello world","page":2}',
    'binary-encode':'Hello',
    'binary-decode':'01001000 01101001',
    'hex-encode':'Hello',
    'hex-decode':'48 69',
    'keypair-gen':'Ed25519'
  };
  if (examples[op] && input) input.placeholder = examples[op];
  // A few controls used by advanced tools
  if (['hmac-sha256'].includes(op)) addInput('secret-key','HMAC 密钥');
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
      if (op === 'auto') {
        const detected = detectSmart(input.value);
        if (codecOps.includes(detected) && detected !== 'auto') {
          op = detected;
          if (codecOperation) { codecOperation.value = detected; renderCodecControls(); }
        } else {
          status.textContent='处理失败';
          meta.textContent = detected ? `已识别为 ${detected}，请到对应工作台处理` : '请先粘贴内容，再点智能识别';
          if(outputStats) outputStats.textContent='请检查输入格式';
          return;
        }
      }
      const result=await run(input.value);
      output.value=String(result);
      status.textContent='处理完成';
      meta.textContent=`${[...output.value].length.toLocaleString()} 个字符`;
      if(outputStats)outputStats.textContent=[...output.value].length.toLocaleString()+' 字符 · '+(output.value?output.value.split(/\\r\\n|\\r|\\n/).length:0)+' 行';
    } catch(e) {
      output.value='';
      status.textContent='处理失败';
      meta.textContent=e?.message||'请检查输入格式';
      if(outputStats)outputStats.textContent='请检查输入格式';
    }
  });
  if (input) input.addEventListener('keydown',event=>{
    if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){
      event.preventDefault();
      document.querySelector('#run-tool')?.click();
    }
  });
  document.querySelector('#clear-tool')?.addEventListener('click',()=>{input.value='';output.value='';status.textContent='等待输入';meta.textContent='结果仅在本页显示';if(outputStats)outputStats.textContent='等待处理';updateTextStats();input.focus();});
  document.querySelector('#copy-tool')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(output.value);status.textContent='已复制';}catch{output.select();status.textContent='请手动复制';}});
  if (op === 'password-gen') input.value = 'generate';
  // 智能识别按钮（工作台顶部横幅）：识别后切到对应下拉并运行；识别到别的工作台时提示跳转。
  document.querySelector('#smart-detect')?.addEventListener('click', () => {
    const detected = detectSmart(input.value);
    const banner = document.querySelector('#smart-result');
    if (banner) banner.textContent = detected ? `识别结果：${detected}` : '请先粘贴内容';
    const selects = [codecOperation, securityOperation].filter(Boolean);
    for (const sel of selects) {
      if ([...sel.options].some(o => o.value === detected)) { sel.value = detected; sel.dispatchEvent(new Event('change')); document.querySelector('#run-tool')?.click(); return; }
    }
  });
  // 从首页智能粘贴框带过来的内容：?q= 参数优先，其次 sessionStorage。
  try {
    const params = new URLSearchParams(location.search);
    const opParam = params.get('op');
    if (opParam) {
      const selects = [[codecOperation, renderCodecControls], [securityOperation, renderSecurityControls]].filter(([sel]) => sel);
      for (const [sel, render] of selects) { if ([...sel.options].some(o => o.value === opParam)) { sel.value = opParam; render(); break; } }
    }
    const carried = params.get('q') || sessionStorage.getItem('gj-smart-paste') || '';
    if (carried && input) { input.value = carried; sessionStorage.removeItem('gj-smart-paste'); updateTextStats(); if (op === 'auto') document.querySelector('#smart-detect')?.click(); }
  } catch {}
}
