const root = document.querySelector('.workbench');
if (root) {
  let op = root.dataset.operation;
  const textOperation = document.querySelector('#text-operation');
  const jsonOperation = document.querySelector('#json-operation');
  const colorOperation = document.querySelector('#color-operation');
  const codecOperation = document.querySelector('#codec-operation');
  const securityOperation = document.querySelector('#security-operation');
  if (op === 'json-workbench') op = jsonOperation?.value || 'json-format';
  if (op === 'color-workbench') op = colorOperation?.value || 'color-hex-rgb';
  if (op === 'text-workbench') op = textOperation?.value || 'text-count';
  if (op === 'smart-codec') op = codecOperation?.value || 'auto';
  if (op === 'smart-security') op = securityOperation?.value || 'password-gen';
  const codecOps = ['auto','url-encode','url-decode','base64-encode','base64-decode','base64url-encode','base64url-decode','hex-encode','hex-decode','binary-encode','binary-decode','unicode-inspect','unicode-escape','unicode-unescape','jwt-decode','url-parse','querystring-parse','querystring-build','html-encode','html-decode'];
  const securityOps = ['password-gen','uuid-bulk','password-strength','hash-sha256','hash-sha1','hash-sha512','hmac-sha256'];
  // 智能识别：按内容特征给出建议 op（通用规则，不只服务于当前工作台）。
  const detectSmart = (raw) => {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+/.test(s)) return 'jwt-decode';
    if (/^https?:\/\/\S+$/.test(s) && s.includes('?')) return 'url-parse';
    if (/^https?:\/\/\S+$/.test(s)) return 'url-parse';
    if (/^#[0-9a-fA-F]{6}$/.test(s) || /^#[0-9a-fA-F]{3}$/.test(s)) return 'color-hex-rgb';
    if (/^[\{\[]/.test(s)) { try { JSON.parse(s); return 'json-format'; } catch {} }
    if (s.includes('\n') && s.split('\n')[0].includes(',') && s.split('\n').length > 1) return 'csv-to-json';
    if (/%[0-9a-fA-F]{2}/.test(s)) return 'url-decode';
    if (/^\\u[0-9a-fA-F]{4}/.test(s)) return 'unicode-unescape';
    if (/^&(?:lt|gt|amp|quot);/.test(s)) return 'html-decode';
    if (/^(?:[A-Za-z0-9+/]{4})+(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s) && s.length >= 8) return 'base64-decode';
    if (/^[01 ]+$/.test(s) && s.replace(/ /g,'').length % 8 === 0) return 'binary-decode';
    if (/^[0-9a-fA-F ]+$/.test(s) && s.replace(/ /g,'').length >= 4) return 'hex-decode';
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return 'date-diff';
    return 'text-count';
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
  const renderTextControls = () => {
    if (!textOperation) return;
    op = textOperation.value;
    controls.innerHTML = '';
    if (op === 'text-diff') addTextArea('diff-second','对比文本（第二份）','');
    if (op === 'text-filter') { addInput('filter-pattern','正则表达式','error|warn'); addInput('filter-flags','正则标志','i'); }
    if (op === 'text-prefix') addInput('line-prefix','添加的前缀','');
    if (op === 'text-suffix') addInput('line-suffix','添加的后缀','');
    if (op === 'text-wrap-quotes') addInput('line-quote','每行使用的引号','"');
    if (op === 'substring-extract') { addInput('substring-start','开始标记','<title>'); addInput('substring-end','结束标记','</title>'); }
    if (op === 'text-replace') { addInput('find-text','查找内容'); addInput('replace-text','替换为'); }
    if (op === 'list-chunk') addInput('chunk-size','每组数量','5','number');
    if (op === 'list-random-pick') addInput('pick-count','抽取数量','1','number');
    if (op === 'list-group-random') addInput('group-count','分组数量','3','number');
    const label = textOperation.options[textOperation.selectedIndex]?.textContent || '文本处理';
    root.querySelector('.workbench-head strong').textContent = label + '工作台';
    input.placeholder = op === 'text-count' ? '粘贴需要统计的文本…' : '输入或粘贴需要处理的文本…';
  };
  if (textOperation) { textOperation.addEventListener('change',renderTextControls); renderTextControls(); }
  const renderJsonControls = () => {
    if (!jsonOperation) return;
    op = jsonOperation.value;
    controls.innerHTML = '';
    if (op === 'json-pick-fields') addInput('json-fields','要提取的字段（逗号分隔）','id,name');
    if (op === 'json-merge') addTextArea('json-second','第二份 JSON（合并到第一份）','{}');
    if (op === 'json-to-xml') addInput('xml-root-name','XML 根节点名称','root');
    if (op === 'json-to-typescript') addInput('ts-interface-name','根接口名称','Root');
    if (['json-to-go','json-to-kotlin','json-to-rust','json-to-cpp'].includes(op)) addInput('model-name','类型名称','Root');
    if (op === 'json-to-sql-table') addInput('sql-table-name','表名','items');
    const label = jsonOperation.options[jsonOperation.selectedIndex]?.textContent || 'JSON 处理';
    root.querySelector('.workbench-head strong').textContent = label + '工作台';
    input.placeholder = op.startsWith('xml-') ? '输入 XML 文档…' : op === 'yaml-to-json' ? '输入 YAML 文档…' : op === 'ini-to-json' ? '输入 INI 配置…' : op === 'csv-to-json' ? '输入 CSV 数据…' : '粘贴 JSON 或待转换的数据…';
  };
  if (jsonOperation) { jsonOperation.addEventListener('change',renderJsonControls); renderJsonControls(); }
  const renderColorControls = () => {
    if (!colorOperation) return;
    op = colorOperation.value;
    controls.innerHTML = '';
    const label = colorOperation.options[colorOperation.selectedIndex]?.textContent || '颜色处理';
    root.querySelector('.workbench-head strong').textContent = label + '工作台';
    input.placeholder = ({
      'color-hex-rgb':'输入 HEX 色值，例如 #4263EB',
      'color-rgb-hex':'输入 RGB 值，例如 66, 99, 235',
      'color-rgb-hsl':'输入 RGB 值，例如 255, 0, 0',
      'color-hsl-rgb':'输入 HSL 值，例如 120, 100, 50',
      'color-contrast':'输入两种 HEX 颜色，例如 #000000 #FFFFFF',
      'color-luminance':'输入 HEX 色值，例如 #4263EB',
      'color-invert':'输入 6 位 HEX 色值，例如 #4263EB',
      'color-palette':'输入 6 位 HEX 主色，例如 #4263EB',
    })[op] || '输入颜色数据…';
  };
  if (colorOperation) { colorOperation.addEventListener('change',renderColorControls); renderColorControls(); }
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
    controls.innerHTML = '';
    if (op === 'uuid-bulk') addInput('uuid-count','生成数量','10','number');
    if (op === 'hmac-sha256') addInput('secret-key','HMAC 密钥');
    const label = securityOperation.options[securityOperation.selectedIndex]?.textContent || '安全生成';
    root.querySelector('.workbench-head strong').textContent = label + '工作台';
    input.placeholder = op === 'password-strength' ? '粘贴要检查的密码…' : op === 'uuid-bulk' ? '点击运行即可批量生成 UUID…' : op.startsWith('hash') || op === 'hmac-sha256' ? '输入要计算摘要的文本…' : '点击运行即可生成…';
  };
  if (securityOperation) { securityOperation.addEventListener('change',renderSecurityControls); renderSecurityControls(); }
;

  if (op === 'json-pick-fields') addInput('json-fields','要提取的字段（逗号分隔）','id,name');
  if (op === 'json-merge') addTextArea('json-second','第二份 JSON（合并到第一份）','{}');
  if (op === 'text-diff') addTextArea('diff-second','对比文本（第二份）','');
  if (op === 'text-filter') { addInput('filter-pattern','正则表达式','error|warn'); addInput('filter-flags','正则标志','i'); }
  if (op === 'text-prefix') addInput('line-prefix','添加的前缀','');
  if (op === 'text-suffix') addInput('line-suffix','添加的后缀','');
  if (op === 'text-wrap-quotes') addInput('line-quote','每行使用的引号','"');
  if (op === 'substring-extract') { addInput('substring-start','开始标记','<title>'); addInput('substring-end','结束标记','</title>'); }
  if (['text-replace'].includes(op)) { addInput('find-text','查找内容'); addInput('replace-text','替换为'); }
  if (op === 'json-to-xml') addInput('xml-root-name','XML 根节点名称','root');
  if (op === 'json-to-typescript') addInput('ts-interface-name','根接口名称','Root');
  if (op === 'uuid-bulk') addInput('uuid-count','生成数量','10','number');
  if (['date-diff'].includes(op)) { addInput('date-start','开始日期','2026-01-01','date'); addInput('date-end','结束日期','2026-12-31','date'); }
  if (op === 'list-chunk') addInput('chunk-size','每组数量','5','number');
  if (['json-to-go','json-to-kotlin','json-to-rust','json-to-cpp'].includes(op)) addInput('model-name','类型名称','Root');
  if (op === 'list-random-pick') addInput('pick-count','抽取数量','1','number');
  if (op === 'list-group-random') addInput('group-count','分组数量','3','number');
  if (op === 'json-to-sql-table') addInput('sql-table-name','表名','items');
  const words = s => s.trim() ? s.trim().split(/\s+/) : [];
  const nums = s => s.split(/[\s,;]+/).filter(Boolean).map(Number);
  const b64encode = s => btoa(unescape(encodeURIComponent(s)));
  const b64decode = s => decodeURIComponent(escape(atob(s.trim())));
  const toHex = s => [...new TextEncoder().encode(s)].map(b=>b.toString(16).padStart(2,'0')).join(' ');
  const fromHex = s => new TextDecoder().decode(new Uint8Array(s.trim().split(/[\s,:-]+/).filter(Boolean).map(x=>parseInt(x,16))));
  const sha = async (s, alg) => [...new Uint8Array(await crypto.subtle.digest(alg,new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const htmlEscape = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const parseCsv = text => {
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
      else if(c==='"'&&cell==='')quoted=true;
      else if(c===','){row.push(cell);cell='';}
      else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}
      else cell+=c;
    }
    if(quoted) throw Error('CSV 中存在未闭合的双引号');
    if(cell!==''||row.length||text.endsWith(',')) {row.push(cell);rows.push(row);}
    return rows.filter(r=>!(r.length===1&&r[0]===''));
  };
  const csvCell = value => {const text=value==null?'':typeof value==='object'?JSON.stringify(value):String(value);return /[\",\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;};
  const htmlUnescape = s => { const d=document.createElement('textarea'); d.innerHTML=s; return d.value; };
  const slug = s => s.normalize('NFKC').toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu,'').replace(/[\s_-]+/g,'-').replace(/^-+|-+$/g,'');
;
  async function run(s) {
    const v = id => document.querySelector('#'+id)?.value ?? '';
    const n = id => Number(v(id));
    switch(op) {
      case 'text-workbench': return `字符数：${[...s].length}\n行数：${s ? s.split(/\r?\n/).length : 0}`;
      case 'text-count': return `字符数（含空格）：${[...s].length}\n字符数（不含空白）：${[...s.replace(/\s/g,'')].length}\n单词数：${words(s).length}\n行数：${s ? s.split(/\r?\n/).length : 0}\n段落数：${s.trim() ? s.trim().split(/\n\s*\n/).length : 0}`;
      case 'line-dedupe': return [...new Set(s.split(/\r?\n/))].join('\n');
      case 'trim-lines': return s.split(/\r?\n/).map(x=>x.trim()).join('\n');
      case 'blank-lines': return s.split(/\r?\n/).filter(x=>x.trim()).join('\n');
      case 'case-title': return s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
      case 'case-sentence': return s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g,c=>c.toUpperCase());
      case 'text-replace': { const f=v('find-text'); if(!f) throw Error('请填写查找内容'); return s.split(f).join(v('replace-text')); }
      case 'text-to-slug': return slug(s);
      case 'comma-to-lines': return s.split(',').map(x=>x.trim()).join('\n');
      case 'lines-to-comma': return s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).join(', ');
      case 'text-clean': return s.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
      case 'xml-escape': return htmlEscape(s);
      case 'html-encode': return htmlEscape(s);
      case 'html-decode': return htmlUnescape(s);
      case 'text-escape-regex': return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      case 'text-unique-words': return [...new Set(s.match(/[\p{L}\p{N}_]+/gu)||[])].join('\n');
      case 'json-format': return JSON.stringify(JSON.parse(s),null,2);
      case 'json-minify': return JSON.stringify(JSON.parse(s));
      case 'json-validate': JSON.parse(s); return 'JSON 有效 ✓';
      case 'json-to-yaml': {
        const value=JSON.parse(s);
        const scalar=x=>x===null?'null':typeof x==='string'?(x===''||/^(true|false|null|[-+]?[0-9]+(?:\.[0-9]+)?|[\s:#{}\[\],&*!|>'"%@`])/.test(x)||/[\n\r]/.test(x)?JSON.stringify(x):x):String(x);
        const emit=(x,indent=0)=>{
          const pad=' '.repeat(indent);
          if(Array.isArray(x)) return x.length?x.map(v=>v&&typeof v==='object'?`${pad}-\n${emit(v,indent+2)}`:`${pad}- ${scalar(v)}`).join('\n'):`${pad}[]`;
          if(x&&typeof x==='object') { const entries=Object.entries(x); return entries.length?entries.map(([k,v])=>v&&typeof v==='object'?`${pad}${JSON.stringify(k)}:\n${emit(v,indent+2)}`:`${pad}${JSON.stringify(k)}: ${scalar(v)}`).join('\n'):`${pad}{}`; }
          return `${pad}${scalar(x)}`;
        };
        return emit(value);
      }
      case 'yaml-to-json': {
        // Practical subset: nested mappings, scalar lists, quoted values and inline JSON arrays/objects.
        // Advanced YAML features (anchors, tags, block scalars, merge keys) are explicitly rejected.
        const lines=s.replace(/\r/g,'').split('\n').filter(line=>line.trim()&&!line.trim().startsWith('#')).map(line=>({indent:line.match(/^ */)[0].length,body:line.trim()}));
        if(!lines.length) return '{}';
        if(lines.some(line=>/\s[&*!]|<<:|[|>]\s*$/.test(line.body))) throw Error('当前轻量解析器不支持 YAML 锚点、标签或块字符串；请使用完整 YAML 解析器');
        const parseScalar=raw=>{const x=raw.trim();if(!x)return null;if(x==='null'||x==='~')return null;if(x==='true')return true;if(x==='false')return false;if(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x))return Number(x);if((x.startsWith('"')&&x.endsWith('"'))||(x.startsWith("'")&&x.endsWith("'"))){if(x[0]==='"'){try{return JSON.parse(x)}catch{throw Error('YAML 双引号字符串格式错误')}}return x.slice(1,-1).replace(/''/g,"'");}if(/^[\[{]/.test(x)){try{return JSON.parse(x)}catch{throw Error('内联数组/对象请使用 JSON 格式')}}return x;};
        let cursor=0;
        const parseBlock=indent=>{
          const array=lines[cursor]?.body.startsWith('- ');
          const result=array?[]:{};
          while(cursor<lines.length&&lines[cursor].indent===indent){
            const body=lines[cursor].body;
            if(array){
              if(!body.startsWith('- '))throw Error('同一层级不能混用 YAML 列表和映射');
              const raw=body.slice(2).trim();cursor++;
              if(!raw){result.push(cursor<lines.length&&lines[cursor].indent>indent?parseBlock(lines[cursor].indent):null);continue;}
              const pair=raw.match(/^([^:]+):(?:\s*(.*))?$/);
              if(pair){const obj={},key=pair[1].trim().replace(/^['"]|['"]$/g,'');const value=(pair[2]||'').trim();obj[key]=value?parseScalar(value):(cursor<lines.length&&lines[cursor].indent>indent?parseBlock(lines[cursor].indent):null);if(cursor<lines.length&&lines[cursor].indent>indent){const extra=parseBlock(lines[cursor].indent);if(!extra||Array.isArray(extra)||typeof extra!=='object')throw Error('列表对象格式错误');Object.assign(obj,extra);}result.push(obj);}
              else result.push(parseScalar(raw));
            } else {
              if(body.startsWith('- '))throw Error('同一层级不能混用 YAML 列表和映射');
              const idx=body.indexOf(':');if(idx<=0)throw Error(`无法解析 YAML 行：${body}`);
              const key=body.slice(0,idx).trim().replace(/^['"]|['"]$/g,'');const raw=body.slice(idx+1).trim();if(!key)throw Error('YAML 键不能为空');if(Object.prototype.hasOwnProperty.call(result,key))throw Error(`YAML 存在重复键：${key}`);cursor++;
              result[key]=raw?parseScalar(raw):(cursor<lines.length&&lines[cursor].indent>indent?parseBlock(lines[cursor].indent):null);
            }
          }
          if(cursor<lines.length&&lines[cursor].indent<indent)return result;
          if(cursor<lines.length&&lines[cursor].indent>indent)throw Error(`YAML 缩进不正确：${lines[cursor].body}`);
          return result;
        };
        const parsed=parseBlock(lines[0].indent);
        if(cursor<lines.length)throw Error(`无法解析 YAML 行：${lines[cursor].body}`);
        return JSON.stringify(parsed,null,2);
      }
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
      case 'csv-to-json': {const rows=parseCsv(s);if(rows.length<1)throw Error('请输入包含表头的 CSV 数据');const head=rows.shift().map(x=>x.trim());if(head.some(x=>!x))throw Error('CSV 表头不能为空');return JSON.stringify(rows.map(row=>Object.fromEntries(head.map((h,i)=>[h,row[i]??'']))),null,2);}
      case 'json-to-csv': {const rows=JSON.parse(s);if(!Array.isArray(rows)||!rows.length||rows.some(o=>!o||typeof o!=='object'||Array.isArray(o)))throw Error('请输入非空 JSON 对象数组');const keys=[...new Set(rows.flatMap(o=>Object.keys(o)))];return [keys.map(csvCell).join(','),...rows.map(o=>keys.map(k=>csvCell(o[k])).join(','))].join('\n');}
      case 'date-diff': {const a=new Date(v('date-start')),b=new Date(v('date-end'));if(Number.isNaN(a.getTime())||Number.isNaN(b.getTime()))throw Error('请选择有效的开始和结束日期');return `相差天数：${Math.round((b-a)/86400000)}\n绝对天数：${Math.abs(Math.round((b-a)/86400000))}`;}

      case 'color-hex-rgb': {const h=s.trim().replace('#','');if(!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(h))throw Error('请输入 #RGB 或 #RRGGBB');const full=h.length===3?[...h].map(c=>c+c).join(''):h;return `RGB(${parseInt(full.slice(0,2),16)}, ${parseInt(full.slice(2,4),16)}, ${parseInt(full.slice(4,6),16)})`;}
      case 'color-rgb-hex': {const m=s.match(/\d+/g)?.map(Number);if(!m||m.length<3||m.slice(0,3).some(x=>x<0||x>255))throw Error('输入 0 到 255 范围内的 RGB 值，例如 rgb(66, 99, 235)');return '#'+m.slice(0,3).map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();}
      case 'color-rgb-hsl': {const values=s.match(/\d+/g)?.slice(0,3).map(Number);if(!values||values.length<3||values.some(x=>x<0||x>255))throw Error('输入 0 到 255 范围内的 RGB 值，例如 255, 0, 0');const [r,g,b]=values.map(x=>x/255);const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0,l=(max+min)/2,ss=0;if(d){ss=d/(1-Math.abs(2*l-1));switch(max){case r:h=((g-b)/d)%6;break;case g:h=(b-r)/d+2;break;default:h=(r-g)/d+4;}h*=60;if(h<0)h+=360;}return `hsl(${Math.round(h)}, ${Math.round(ss*100)}%, ${Math.round(l*100)}%)`;}
      case 'color-hsl-rgb': {const m=s.match(/[\d.]+/g)?.map(Number);if(!m||m.length<3||m[0]<0||m[0]>360||m[1]<0||m[1]>100||m[2]<0||m[2]>100)throw Error('请输入有效 HSL 值：色相 0–360，饱和度和亮度 0–100，例如 120, 100, 50');let [h,ss,l]=m;ss/=100;l/=100;const c=(1-Math.abs(2*l-1))*ss,x=c*(1-Math.abs((h/60)%2-1)),z=l-c/2;let rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return 'rgb('+rgb.map(v=>Math.round((v+z)*255)).join(', ')+')';}
      case 'color-contrast': {const cs=s.match(/#?[0-9a-fA-F]{6}\b/g);if(!cs||cs.length<2)throw Error('输入两种 HEX 颜色，例如 #000000 #ffffff');const lum=h=>{const c=h.replace('#','').match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};const a=lum(cs[0]),b=lum(cs[1]);return `对比度：${((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)}:1`;}
      case 'color-palette': {let h=s.trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(h))throw Error('输入 6 位 HEX 色值');const n=parseInt(h,16);return [-40,-20,0,20,40].map(d=>{let r=Math.max(0,Math.min(255,((n>>16)&255)+d)),g=Math.max(0,Math.min(255,((n>>8)&255)+d)),b=Math.max(0,Math.min(255,(n&255)+d));return '#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()}).join('\n');}
      case 'color-invert': {const h=s.trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(h))throw Error('请输入 6 位 HEX 色值');return '#'+(0xffffff-parseInt(h,16)).toString(16).padStart(6,'0').toUpperCase();}
      case 'color-luminance': {const h=s.trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(h))throw Error('请输入 6 位 HEX 色值');const c=h.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return String(.2126*c[0]+.7152*c[1]+.0722*c[2]);}
      case 'password-strength': {let score=0;if(s.length>=12)score++;if(s.length>=16)score++;if(/[a-z]/.test(s)&&/[A-Z]/.test(s))score++;if(/\d/.test(s))score++;if(/[^A-Za-z0-9]/.test(s))score++;return `长度：${s.length}\n强度估算：${['很弱','较弱','一般','较强','强','很强'][score]}\n提示：这是本地启发式估算，不代表密码绝对安全。`;}
      case 'list-to-json': return JSON.stringify(s.split(/\r?\n/).filter(x=>x.length),null,2);
      case 'json-to-list': {const a=JSON.parse(s);if(!Array.isArray(a))throw Error('输入必须是 JSON 数组');return a.join('\n');}
      case 'json-key-sort': {const sort=o=>Array.isArray(o)?o.map(sort):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sort(o[k])])):o;return JSON.stringify(sort(JSON.parse(s)),null,2);}
      case 'json-stringify': return JSON.stringify(s);
      case 'json-unstringify': {const x=JSON.parse(s);return typeof x==='string'?x:JSON.stringify(x,null,2);}
      case 'loan-payment': {const a=nums(s);if(a.length<3||!a.every(Number.isFinite)||a[0]<=0||a[1]<0||a[2]<=0)throw Error('输入有效的贷款本金、非负年利率、年限，例如 200000 4.5 30');const [p,rate,years]=a,r=rate/1200,m=years*12;return `月供估算：${(r===0?p/m:p*r/(1-Math.pow(1+r,-m))).toFixed(2)}\n未包含税费、保险及其他费用。`;}
      case 'json-to-js-object': { const x=JSON.parse(s); const emit=v=>Array.isArray(v)?'['+v.map(emit).join(', ')+']':v&&typeof v==='object'?'{ '+Object.entries(v).map(([k,z])=>((/^[A-Za-z_$][\w$]*$/.test(k)&&k!=='__proto__')?k:JSON.stringify(k))+': '+emit(z)).join(', ')+' }':JSON.stringify(v); return 'const data = '+emit(x)+';'; }
      case 'json-to-csharp': { const x=JSON.parse(s),o=Array.isArray(x)?x[0]:x;if(!o||typeof o!=='object'||Array.isArray(o))throw Error('请输入 JSON 对象或对象数组');const nm=k=>{let n=k.replace(/[^\p{L}\p{N}_]+/gu,' ').trim().split(/\s+/).map(t=>t[0]?.toUpperCase()+t.slice(1)).join('');return /^[\p{L}_]/u.test(n)?n:'Field'+n};const ty=v=>v===null?'object?':typeof v==='string'?'string':typeof v==='boolean'?'bool':typeof v==='number'?(Number.isInteger(v)?'long':'double'):Array.isArray(v)?'List<object>':'Dictionary<string, object>';return 'using System;\nusing System.Collections.Generic;\n\npublic class Root\n{\n'+Object.entries(o).map(([k,v])=>'    public '+ty(v)+' '+nm(k)+' { get; set; }'+(typeof v==='string'?' = "";':'')).join('\n')+'\n}';}
      case 'json-to-java': { const x=JSON.parse(s),o=Array.isArray(x)?x[0]:x;if(!o||typeof o!=='object'||Array.isArray(o))throw Error('请输入 JSON 对象或对象数组');const nm=k=>k.replace(/[^\p{L}\p{N}_$]+/gu,' ').trim().split(/\s+/).map((t,i)=>i?t[0].toUpperCase()+t.slice(1):t).join('');const ty=v=>v===null?'Object':typeof v==='string'?'String':typeof v==='boolean'?'Boolean':typeof v==='number'?(Number.isInteger(v)?'Long':'Double'):Array.isArray(v)?'List<Object>':'Map<String, Object>';return 'import java.util.*;\n\npublic class Root {\n'+Object.entries(o).map(([k,v])=>'    private '+ty(v)+' '+nm(k)+';').join('\n')+'\n}';}
      case 'json-to-php': { const x=JSON.parse(s),q=v=>"'"+String(v).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'",emit=v=>Array.isArray(v)?'['+v.map(emit).join(', ')+']':v&&typeof v==='object'?'['+Object.entries(v).map(([k,z])=>q(k)+' => '+emit(z)).join(', ')+']':typeof v==='string'?q(v):v===null?'null':String(v);return '<?php\n$data = '+emit(x)+';\n';}
      case 'json-pick-fields': {const x=JSON.parse(s),keys=v('json-fields').split(',').map(k=>k.trim()).filter(Boolean);if(!keys.length)throw Error('请输入要提取的字段');const pick=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(keys.filter(k=>Object.prototype.hasOwnProperty.call(o,k)).map(k=>[k,o[k]])):o;return JSON.stringify(Array.isArray(x)?x.map(pick):pick(x),null,2);}
      case 'json-merge': {const a=JSON.parse(s),b=JSON.parse(v('json-second'));if(!a||Array.isArray(a)||typeof a!=='object'||!b||Array.isArray(b)||typeof b!=='object')throw Error('两份输入都必须是 JSON 对象');const merge=(x,y)=>{const o={...x};for(const [k,z] of Object.entries(y))o[k]=z&&typeof z==='object'&&!Array.isArray(z)&&x[k]&&typeof x[k]==='object'&&!Array.isArray(x[k])?merge(x[k],z):z;return o;};return JSON.stringify(merge(a,b),null,2);}
      case 'json-lines-merge': {const lines=s.split(/\r?\n/).filter(x=>x.trim()),out=[];for(let i=0;i<lines.length;i++){try{out.push(JSON.parse(lines[i]));}catch{throw Error('第 '+(i+1)+' 行不是有效 JSON');}}return JSON.stringify(out,null,2);}
      case 'json-to-array': {const x=JSON.parse(s);if(Array.isArray(x))return JSON.stringify(x,null,2);if(!x||typeof x!=='object')throw Error('请输入 JSON 对象或数组');return JSON.stringify(Object.values(x),null,2);}
      case 'text-filter': {const p=v('filter-pattern');if(!p)throw Error('请输入筛选正则表达式');let re;try{re=new RegExp(p,v('filter-flags').replace(/[^dgimsuvy]/g,''));}catch(e){throw Error('正则表达式无效：'+e.message);}return s.split(/\r?\n/).filter(line=>{re.lastIndex=0;return re.test(line);}).join('\n');}
      case 'text-prefix': return s.split(/\r?\n/).map(line=>v('line-prefix')+line).join('\n');
      case 'text-suffix': return s.split(/\r?\n/).map(line=>line+v('line-suffix')).join('\n');
      case 'text-wrap-quotes': {const q=v('line-quote');if(!q)throw Error('请输入要使用的引号');return s.split(/\r?\n/).map(line=>q+line.replace(/\\/g,'\\\\').split(q).join('\\'+q)+q).join('\n');}
      case 'substring-extract': {const a=v('substring-start'),b=v('substring-end');if(!a||!b)throw Error('请填写开始和结束标记');const i=s.indexOf(a);if(i<0)throw Error('未找到开始标记：'+a);const j=s.indexOf(b,i+a.length);if(j<0)throw Error('未找到结束标记：'+b);return s.slice(i+a.length,j);}
      case 'text-diff': {const a=s.split(/\r?\n/),b=v('diff-second').split(/\r?\n/);if(a.length*b.length>1000000)throw Error('文本过大，请将每份文本控制在约 1000 行以内');const dp=Array.from({length:a.length+1},()=>new Uint32Array(b.length+1));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);const out=[];let i=0,j=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){out.push('  '+a[i]);i++;j++;}else if(dp[i+1][j]>=dp[i][j+1])out.push('- '+a[i++]);else out.push('+ '+b[j++]);}while(i<a.length)out.push('- '+a[i++]);while(j<b.length)out.push('+ '+b[j++]);return out.join('\n');}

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
      case 'json-flatten': {
        const value = JSON.parse(s), out = {};
        const walk = (node, path) => {
          if (node !== null && typeof node === 'object') {
            const entries = Array.isArray(node) ? node.map((v, i) => [String(i), v]) : Object.entries(node);
            if (!entries.length) out[path || '/'] = node;
            else for (const [key, child] of entries) walk(child, path + '/' + String(key).replace(/~/g, '~0').replace(/\//g, '~1'));
          } else out[path || '/'] = node;
        };
        walk(value, '');
        return JSON.stringify(out, null, 2);
      }
      case 'json-unflatten': {
        const flat = JSON.parse(s);
        if (!flat || typeof flat !== 'object' || Array.isArray(flat)) throw Error('请输入 JSON Pointer 路径到值的对象');
        const rootNode = {};
        const decodeKey = key => key.replace(/~1/g, '/').replace(/~0/g, '~');
        for (const [pointer, value] of Object.entries(flat)) {
          const parts = pointer === '/' || pointer === '' ? [] : pointer.replace(/^\//, '').split('/').map(decodeKey);
          if (!parts.length) { rootNode.value = value; rootNode.hasRoot = true; continue; }
          let node = rootNode;
          for (let i = 0; i < parts.length; i++) {
            const key = parts[i], last = i === parts.length - 1;
            if (last) {
              if (Object.prototype.hasOwnProperty.call(node, key)) throw Error('路径冲突：' + pointer);
              node[key] = value;
            } else {
              if (node[key] == null) node[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
              if (typeof node[key] !== 'object') throw Error('路径冲突：' + pointer);
              node = node[key];
            }
          }
        }
        const convert = node => {
          if (!node || typeof node !== 'object') return node;
          for (const key of Object.keys(node)) node[key] = convert(node[key]);
          if (Array.isArray(node)) return node;
          const keys = Object.keys(node);
          if (keys.length && keys.every((key, i) => key === String(i))) return keys.map(key => node[key]);
          return node;
        };
        return JSON.stringify(rootNode.hasRoot ? rootNode.value : convert(rootNode), null, 2);
      }
      case 'xml-unescape': {
        const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };
        return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, entity) => {
          if (entity[0] === '#') {
            const hex = entity[1]?.toLowerCase() === 'x';
            const point = parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
            if (!Number.isFinite(point) || point < 0 || point > 0x10ffff || (point >= 0xd800 && point <= 0xdfff)) return match;
            return String.fromCodePoint(point);
          }
          return entities[entity.toLowerCase()] ?? match;
        });
      }
      case 'list-duplicates': {
        const counts = new Map();
        for (const line of s.split(/\r?\n/)) {
          const item = line.trim();
          if (item) counts.set(item, (counts.get(item) || 0) + 1);
        }
        const duplicates = [...counts].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
        return duplicates.length ? '重复项目（项目\t出现次数）\n' + duplicates.map(([item, count]) => item + '\t' + count).join('\n') : '未发现重复项目';
      }
      case 'json-to-xml': {
        const value = JSON.parse(s);
        const rootName = (v('xml-root-name') || 'root').trim();
        if (!/^[A-Za-z_][\w.:-]*$/.test(rootName)) throw Error('根节点名称无效');
        const escXml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
        const tag = key => /^[A-Za-z_][\w.:-]*$/.test(key) ? key : 'item';
        const emit = (node, name) => {
          if (Array.isArray(node)) return node.map(item => emit(item, name === rootName ? 'item' : name)).join('');
          if (node !== null && typeof node === 'object') return '<' + name + '>' + Object.entries(node).map(([key, val]) => emit(val, tag(key))).join('') + '</' + name + '>';
          return '<' + name + '>' + (node === null ? '' : escXml(node)) + '</' + name + '>';
        };
        return '<?xml version="1.0" encoding="UTF-8"?>\n' + emit(value, rootName);
      }
      case 'xml-to-json': {
        const xml = s.trim();
        if (!xml || !/^<\?xml[\s\S]*?\?>\s*<|^<[\w:.-]+(?:\s|>|\/)/i.test(xml)) throw Error('请输入有效的 XML 文档');
        if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml)) throw Error('为避免外部实体风险，不支持 DOCTYPE/ENTITY 声明');
        const tokens = xml.match(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/?[^>]+>|[^<]+/g) || [];
        const stack = [];
        let root = null;
        const decode = text => text.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) => {
          if (e[0] === '#') { const hex = e[1]?.toLowerCase() === 'x'; const n = parseInt(e.slice(hex ? 2 : 1), hex ? 16 : 10); return Number.isFinite(n) && n >= 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : m; }
          return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"})[e.toLowerCase()] ?? m;
        });
        const attach = (parent, name, value) => {
          if (Object.prototype.hasOwnProperty.call(parent, name)) parent[name] = Array.isArray(parent[name]) ? [...parent[name], value] : [parent[name], value];
          else parent[name] = value;
        };
        for (const token of tokens) {
          if (/^<!--|^<\?/.test(token)) continue;
          if (/^<!\[CDATA\[/.test(token)) { if (!stack.length) throw Error('XML 文本节点位置无效'); stack[stack.length - 1].text += token.slice(9, -3); continue; }
          if (/^<!/.test(token)) throw Error('不支持的 XML 声明');
          if (/^<\//.test(token)) {
            const name = token.slice(2, -1).trim();
            const node = stack.pop();
            if (!node || node.name !== name) throw Error('XML 标签不匹配：' + name);
            let value = node.value;
            if (Object.keys(value).length === 0) value = decode(node.text.trim());
            else {
              if (node.text.trim()) value['#text'] = decode(node.text.trim());
              if (Object.keys(node.attrs).length) value['@attributes'] = node.attrs;
            }
            if (stack.length) attach(stack[stack.length - 1].value, node.name, value);
            else { if (root !== null) throw Error('XML 只能有一个根节点'); root = { [node.name]: value }; }
            continue;
          }
          if (/^</.test(token)) {
            const selfClosing = /\/>$/.test(token);
            const match = token.match(/^<([^\s/>]+)([\s\S]*?)\/?>$/);
            if (!match) throw Error('XML 标签格式无效');
            const name = match[1], attrText = match[2];
            const attrs = {};
            const attrRe = /([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
            let attr;
            while ((attr = attrRe.exec(attrText))) attrs[attr[1]] = decode(attr[3] ?? attr[4] ?? '');
            const node = { name, attrs, text: '', value: {} };
            if (selfClosing) {
              let value = Object.keys(attrs).length ? {'@attributes': attrs} : '';
              if (stack.length) attach(stack[stack.length - 1].value, name, value);
              else { if (root !== null) throw Error('XML 只能有一个根节点'); root = { [name]: value }; }
            } else stack.push(node);
          } else if (stack.length) stack[stack.length - 1].text += token;
          else if (token.trim()) throw Error('根节点外存在文本');
        }
        if (stack.length || root === null) throw Error('XML 标签未闭合或缺少根节点');
        return JSON.stringify(root, null, 2);
      }
      case 'xml-format': {
        const xml = s.trim();
        if (!xml) throw Error('请输入 XML');
        const tokens = xml.match(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/?[^>]+>|[^<]+/g) || [];
        let depth = 0, out = '';
        for (const token of tokens) {
          if (!token.trim() && !/^<!\[CDATA\[/.test(token)) continue;
          if (/^<\//.test(token)) depth = Math.max(0, depth - 1);
          const line = '  '.repeat(depth) + token.trim();
          out += (out ? '\n' : '') + line;
          if (/^<[^!?/][^>]*[^/]?>$/.test(token.trim()) && !/^<!/.test(token)) depth++;
        }
        if (!out || (out.match(/</g) || []).length !== (out.match(/>/g) || []).length) throw Error('XML 标签格式可能无效');
        return out;
      }
      case 'xml-minify': {
        const xml = s.trim();
        if (!xml) throw Error('请输入 XML');
        const min = xml.replace(/>\s+</g, '><').replace(/\s+/g, ' ').replace(/\s+(?=\/?>)/g, '');
        if ((min.match(/</g) || []).length !== (min.match(/>/g) || []).length) throw Error('XML 标签格式可能无效');
        return min;
      }
      case 'url-params-to-json': {
        let url;
        try { url = new URL(s.trim(), 'https://example.invalid'); } catch { throw Error('URL 格式无效'); }
        const out = {};
        for (const [key, value] of url.searchParams) {
          if (Object.prototype.hasOwnProperty.call(out, key)) out[key] = Array.isArray(out[key]) ? [...out[key], value] : [out[key], value];
          else out[key] = value;
        }
        return JSON.stringify(out, null, 2);
      }
      case 'json-to-typescript': {
        const data = JSON.parse(s);
        const rootName = (v('ts-interface-name') || 'Root').trim();
        if (!/^[A-Za-z_$][\w$]*$/.test(rootName)) throw Error('接口名称无效');
        const interfaces = [];
        const nameFor = key => { const n = key.replace(/[^A-Za-z0-9_$]+/g, ' ').trim().split(/\s+/).map((p, i) => i ? p[0].toUpperCase() + p.slice(1) : p).join(''); return /^[A-Za-z_$]/.test(n) ? n : 'Field' + n; };
        const typeOf = (value, name) => {
          if (value === null) return 'null';
          if (Array.isArray(value)) { if (!value.length) return 'unknown[]'; const types = [...new Set(value.map(item => typeOf(item, name + 'Item')))]; return '(' + types.join(' | ') + ')[]'; }
          if (typeof value === 'object') {
            const typeName = nameFor(name);
            const fields = Object.entries(value).map(([key, val]) => '  ' + (/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)) + (val === null ? '?' : '') + ': ' + typeOf(val, key) + ';');
            interfaces.push('export interface ' + typeName + ' {\n' + fields.join('\n') + '\n}');
            return typeName;
          }
          return typeof value;
        };
        typeOf(data, rootName);
        return interfaces.reverse().join('\n\n');
      }
      case 'uuid-bulk': {
        const count = Number(v('uuid-count') || 10);
        if (!Number.isInteger(count) || count < 1 || count > 1000) throw Error('数量必须为 1 到 1000 之间的整数');
        const makeUuid = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
        return Array.from({length: count}, makeUuid).join('\n');
      }
      case 'ini-to-json': {
        const out = {}, section = () => {
          const name = currentSection;
          if (name && !Object.prototype.hasOwnProperty.call(out, name)) out[name] = {};
          return name ? out[name] : out;
        };
        let currentSection = '';
        for (const [index, raw] of s.split(/\r?\n/).entries()) {
          const line = raw.trim();
          if (!line || line.startsWith(';') || line.startsWith('#')) continue;
          if (line.startsWith('[') && line.endsWith(']')) {
            currentSection = line.slice(1, -1).trim();
            if (!currentSection) throw Error('第 ' + (index + 1) + ' 行分组名称为空');
            if (Object.prototype.hasOwnProperty.call(out, currentSection) && (typeof out[currentSection] !== 'object' || Array.isArray(out[currentSection]))) throw Error('分组名称与键冲突：' + currentSection);
            if (!out[currentSection]) out[currentSection] = {};
            continue;
          }
          const eq = line.indexOf('=');
          if (eq < 1) throw Error('第 ' + (index + 1) + ' 行缺少 key=value');
          const key = line.slice(0, eq).trim(), value = line.slice(eq + 1).trim();
          if (!key) throw Error('第 ' + (index + 1) + ' 行键名为空');
          const target = section();
          if (Object.prototype.hasOwnProperty.call(target, key)) target[key] = Array.isArray(target[key]) ? [...target[key], value] : [target[key], value];
          else target[key] = value;
        }
        return JSON.stringify(out, null, 2);
      }
      case 'json-to-ini': {
        const value = JSON.parse(s);
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('请输入 JSON 对象');
        const scalar = v => v === null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
        const root = [], sections = [];
        for (const [key, val] of Object.entries(value)) {
          if (val && typeof val === 'object' && !Array.isArray(val)) {
            const lines = Object.entries(val).map(([k, v]) => k + '=' + scalar(v));
            sections.push('[' + key + ']' + (lines.length ? '\n' + lines.join('\n') : ''));
          } else root.push(key + '=' + scalar(val));
        }
        return [...(root.length ? [root.join('\n')] : []), ...sections].join('\n\n');
      }

      case 'cookie-to-json': {
        const raw = s.trim().replace(/^Cookie:\s*/i, '');
        if (!raw) throw Error('请输入 Cookie 请求头内容');
        const out = {};
        for (const part of raw.split(';')) {
          const idx = part.indexOf('=');
          if (idx < 1) { if (part.trim()) throw Error('Cookie 项格式无效，应为 name=value'); continue; }
          const key = part.slice(0, idx).trim(), value = part.slice(idx + 1).trim();
          if (!key) throw Error('Cookie 名称不能为空');
          let decoded; try { decoded = decodeURIComponent(value); } catch { decoded = value; }
          if (Object.prototype.hasOwnProperty.call(out, key)) out[key] = Array.isArray(out[key]) ? [...out[key], decoded] : [out[key], decoded];
          else out[key] = decoded;
        }
        return JSON.stringify(out, null, 2);
      }
      case 'json-array-dedupe': {
        const data = JSON.parse(s);
        if (!Array.isArray(data)) throw Error('请输入 JSON 数组');
        const seen = new Set();
        const stable = value => Array.isArray(value) ? '[' + value.map(stable).join(',') + ']' : value && typeof value === 'object' ? '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + stable(value[k])).join(',') + '}' : JSON.stringify(value);
        return JSON.stringify(data.filter(item => { const key = stable(item); if (seen.has(key)) return false; seen.add(key); return true; }), null, 2);
      }
      case 'list-chunk': {
        const size = Number(v('chunk-size') || 5);
        if (!Number.isInteger(size) || size < 1 || size > 10000) throw Error('每组数量必须是 1 到 10000 的整数');
        const lines = s.split(/\r?\n/).filter(line => line.length > 0);
        const groups = [];
        for (let i = 0; i < lines.length; i += size) groups.push(lines.slice(i, i + size).join('\n'));
        return groups.join('\n\n');
      }
      case 'json-to-go': {
        const data = JSON.parse(s), rootName = (v('model-name') || 'Root').trim();
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(rootName)) throw Error('类型名称必须以字母或下划线开头');
        const exported = key => key.replace(/[^A-Za-z0-9_]/g, ' ').split(/\s+/).filter(Boolean).map(x => x[0].toUpperCase()+x.slice(1)).join('') || 'Field';
        const infer = value => {
          if (value === null) return 'interface{}';
          if (Array.isArray(value)) return value.length ? '[]' + infer(value[0]) : '[]interface{}';
          if (typeof value === 'object') { const fields = Object.entries(value).map(([k,val]) => '\t'+exported(k)+' '+infer(val)+' \x60json:"'+k+'"\x60'); return 'struct {\n'+fields.join('\n')+'\n}'; }
          if (typeof value === 'string') return 'string';
          if (typeof value === 'boolean') return 'bool';
          if (typeof value === 'number') return Number.isInteger(value) ? 'int64' : 'float64';
          return 'interface{}';
        };
        return 'type '+rootName+' '+infer(data);
      }
      case 'json-to-kotlin': {
        const data = JSON.parse(s), rootName = (v('model-name') || 'Root').trim();
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(rootName)) throw Error('类型名称必须以字母或下划线开头');
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('根节点必须是 JSON 对象');
        const typeOf = value => value === null ? 'Any?' : Array.isArray(value) ? (value.length ? 'List<'+typeOf(value[0])+'>' : 'List<Any>') : typeof value === 'string' ? 'String' : typeof value === 'boolean' ? 'Boolean' : typeof value === 'number' ? (Number.isInteger(value) ? 'Long' : 'Double') : 'Any';
        const fields = Object.entries(data).map(([key,value]) => {
          const prop = /^[A-Za-z_][A-Za-z0-9_]*$/.test(key) ? key : '\x60'+key.replace(/\x60/g,'')+'\x60';
          return '    val '+prop+': '+typeOf(value);
        });
        return 'data class '+rootName+'(\n'+fields.join(',\n')+'\n)';
      }
      case 'json-to-sql-table': {
        const data = JSON.parse(s), table = (v('sql-table-name') || 'items').trim();
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(table)) throw Error('表名只能包含字母、数字和下划线，且不能以数字开头');
        const rows = Array.isArray(data) ? data : [data];
        if (!rows.length || !rows[0] || typeof rows[0] !== 'object' || Array.isArray(rows[0])) throw Error('请输入 JSON 对象或对象数组');
        const merged = Object.assign({}, ...rows);
        const sqlType = val => val === null ? 'TEXT' : typeof val === 'boolean' ? 'BOOLEAN' : typeof val === 'number' ? (Number.isInteger(val) ? 'BIGINT' : 'DOUBLE PRECISION') : typeof val === 'object' ? 'JSON' : 'TEXT';
        const cols = Object.entries(merged).map(([key,val]) => {
          if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) throw Error('字段名含有 SQL 标识符不支持的字符：'+key);
          return '  "'+key+'" '+sqlType(val);
        });
        return 'CREATE TABLE "'+table+'" (\n'+cols.join(',\n')+'\n);';
      }
      case 'json-to-html-table': {
        const data = JSON.parse(s);
        if (!Array.isArray(data) || !data.length || data.some(row => !row || typeof row !== 'object' || Array.isArray(row))) throw Error('请输入非空 JSON 对象数组');
        const keys = [...new Set(data.flatMap(row => Object.keys(row)))];
        const cell = value => esc(value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value));
        return '<table>\n  <thead>\n    <tr>'+keys.map(k=>'<th>'+cell(k)+'</th>').join('')+'</tr>\n  </thead>\n  <tbody>\n'+data.map(row=>'    <tr>'+keys.map(k=>'<td>'+cell(row[k])+'</td>').join('')+'</tr>').join('\n')+'\n  </tbody>\n</table>';
      }

      case 'unicode-escape': return [...s].map(ch => [...ch].map(unit => '\\u' + unit.charCodeAt(0).toString(16).padStart(4,'0')).join('')).join('');
      case 'unicode-unescape': return s.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex,16)));
      case 'list-random-pick': {
        const lines=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
        if(!lines.length) throw Error('请输入名单，每行一个项目');
        const count=Number(v('pick-count')||1);
        if(!Number.isInteger(count)||count<1||count>lines.length) throw Error('抽取数量必须在 1 到名单行数之间');
        for(let i=lines.length-1;i>0;i--){const r=new Uint32Array(1);crypto.getRandomValues(r);const j=r[0]%(i+1);[lines[i],lines[j]]=[lines[j],lines[i]];}
        return lines.slice(0,count).join('\n');
      }
      case 'list-group-random': {
        const lines=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
        if(!lines.length) throw Error('请输入名单，每行一个项目');
        const count=Number(v('group-count')||3);
        if(!Number.isInteger(count)||count<1||count>lines.length) throw Error('分组数量必须在 1 到名单行数之间');
        for(let i=lines.length-1;i>0;i--){const r=new Uint32Array(1);crypto.getRandomValues(r);const j=r[0]%(i+1);[lines[i],lines[j]]=[lines[j],lines[i]];}
        const groups=Array.from({length:count},()=>[]);
        lines.forEach((line,i)=>groups[i%count].push(line));
        return groups.map((g,i)=>'第 '+(i+1)+' 组（'+g.length+' 项）\n'+g.join('\n')).join('\n\n');
      }
      case 'json-to-rust': {
        const data=JSON.parse(s), name=(v('model-name')||'Root').trim();
        if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) throw Error('类型名称必须以字母或下划线开头');
        if(!data||typeof data!=='object'||Array.isArray(data)) throw Error('根节点必须是 JSON 对象');
        const snake=k=>k.replace(/([a-z0-9])([A-Z])/g,'$1_$2').replace(/[^A-Za-z0-9_]+/g,'_').toLowerCase().replace(/^([0-9])/,'_$1');
        const typeOf=x=>x===null?'serde_json::Value':Array.isArray(x)?(x.length?'Vec<'+typeOf(x[0])+'>':'Vec<serde_json::Value>'):typeof x==='string'?'String':typeof x==='boolean'?'bool':typeof x==='number'?(Number.isInteger(x)?'i64':'f64'):'serde_json::Value';
        const fields=Object.entries(data).map(([k,val])=>{const field=snake(k);return (field!==k?'    #[serde(rename = "'+k+'")]\n':'')+'    pub '+field+': '+typeOf(val)+',';});
        return '#[derive(Debug, serde::Serialize, serde::Deserialize)]\npub struct '+name+' {\n'+fields.join('\n')+'\n}';
      }
      case 'json-to-cpp': {
        const data=JSON.parse(s), name=(v('model-name')||'Root').trim();
        if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) throw Error('类型名称必须以字母或下划线开头');
        if(!data||typeof data!=='object'||Array.isArray(data)) throw Error('根节点必须是 JSON 对象');
        const typeOf=x=>x===null?'nlohmann::json':Array.isArray(x)?(x.length?'std::vector<'+typeOf(x[0])+'>' : 'std::vector<nlohmann::json>'):typeof x==='string'?'std::string':typeof x==='boolean'?'bool':typeof x==='number'?(Number.isInteger(x)?'std::int64_t':'double'):'nlohmann::json';
        const fields=Object.entries(data).map(([k,val])=>{if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(k)) throw Error('字段名不符合 C++ 标识符规范：'+k);return '    '+typeOf(val)+' '+k+'{};';});
        return '#include <cstdint>\n#include <string>\n#include <vector>\n#include <nlohmann/json.hpp>\n\nstruct '+name+' {\n'+fields.join('\n')+'\n};';
      }
      default: throw Error(`此工具尚未实现：${op}。请反馈此页面，避免输出看似成功的错误结果。`);
    }
  }
  const examples = {
    "json-to-js-object":"{\"name\":\"Alice\",\"age\":30}",
    "json-to-csharp":"{\"name\":\"Alice\",\"age\":30}",
    "json-to-java":"{\"name\":\"Alice\",\"age\":30}",
    "json-to-php":"{\"name\":\"Alice\",\"age\":30}",
    "json-pick-fields":"[{\"id\":1,\"name\":\"Alice\",\"secret\":\"x\"}]",
    "json-merge":"{\"a\":1,\"nested\":{\"x\":1}}",
    "json-lines-merge":"{\"id\":1}\n{\"id\":2}",
    "json-to-array":"{\"a\":1,\"b\":2}",
    "text-filter":"INFO startup\nERROR request failed\nWARN slow response",
    "text-prefix":"apple\nbanana",
    "text-suffix":"apple\nbanana",
    "text-wrap-quotes":"apple\nbanana",
    "substring-extract":"<title>Example Page</title>",
    "text-diff":"apple\nbanana\norange",
    'text-count':'粘贴要统计的文本…',
    'text-escape-regex':'a+b?',
    'text-unique-words':'输入要提取唯一单词的文本…',
    'xml-escape':'<root>文本</root>',
    'html-encode':'需要编码的 HTML 文本',
    'html-decode':'&lt;div&gt;文本&lt;/div&gt;',
    'json-format':'{\n  \"name\": \"Alice\",\n  \"count\": 3\n}',
    'json-minify':'{\"name\":\"Alice\",\"count\":3}',
    'json-validate':'{\"ok\":true}',
    'json-to-yaml':'{\"site\":\"demo\",\"enabled\":true}',
    'yaml-to-json':'site: demo\nenabled: true',
    'url-parse':'https://example.com/path?a=1#top',
    'querystring-parse':'?q=hello&page=2',
    'querystring-build':'{\"q\":\"hello world\",\"page\":2}',
    'date-diff':'日期请在上方选择',
    'color-hex-rgb':'#4263eb',
    'color-rgb-hex':'rgb(66, 99, 235)',
    'color-rgb-hsl':'255, 0, 0',
    'color-hsl-rgb':'120, 100, 50',
    'color-contrast':'#000000 #ffffff',
    'color-palette':'#4263eb',
    'color-invert':'#4263eb',
    'color-luminance':'#4263eb',
    'loan-payment':'200000 4.5 30',
    'csv-to-json':'name,age\nAlice,30\nBob,28',
    'json-to-csv':'[{\"name\":\"Alice\",\"age\":30}]',
    'json-key-sort':'{\"z\":1,\"a\":2}',
    'binary-encode':'Hello',
    'binary-decode':'01001000 01101001',
    'hex-encode':'Hello',
    'hex-decode':'48 69',
    'list-to-json':'apple\nbanana\norange',
    'json-to-list':'[\"apple\",\"banana\"]'
  };
  if (examples[op]) input.placeholder = examples[op];
  if (op === 'date-diff') {
    const label=input.closest?.('label');
    input.setAttribute?.('aria-label','按上方字段填写参数；本输入框可留空');
  }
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
  input.addEventListener('input',updateTextStats);
  updateTextStats();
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
          meta.textContent = detected ? `已识别为 ${detected}，请到对应工作台处理（JSON/CSV 去数据工作台，颜色去颜色工作台）` : '请先粘贴内容，再点智能识别';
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
  input.addEventListener('keydown',event=>{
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
    const target = {'json-format':'smart-data','json-minify':'smart-data','csv-to-json':'smart-data','color-hex-rgb':'smart-color','text-count':'smart-text'}[detected];
    if (banner) banner.textContent = detected ? `识别结果：${detected}${target && !location.pathname.includes(target) ? ' → 建议前往 ' + target + ' 工作台' : ''}` : '请先粘贴内容';
    const selects = [codecOperation, securityOperation, jsonOperation, colorOperation, textOperation].filter(Boolean);
    for (const sel of selects) {
      if ([...sel.options].some(o => o.value === detected)) { sel.value = detected; sel.dispatchEvent(new Event('change')); document.querySelector('#run-tool')?.click(); return; }
    }
    if (target && !location.pathname.includes(target)) {
      try { sessionStorage.setItem('gj-smart-paste', input.value); } catch {}
      location.href = `/tools/${target}/?q=` + encodeURIComponent(input.value);
    }
  });
  // 从首页智能粘贴框带过来的内容：?q= 参数优先，其次 sessionStorage。
  try {
    const params = new URLSearchParams(location.search);
    const opParam = params.get('op');
    if (opParam) {
      const selects = [[codecOperation, renderCodecControls], [securityOperation, renderSecurityControls], [jsonOperation, renderJsonControls], [colorOperation, renderColorControls], [textOperation, renderTextControls]].filter(([sel]) => sel);
      for (const [sel, render] of selects) { if ([...sel.options].some(o => o.value === opParam)) { sel.value = opParam; render(); break; } }
    }
    const carried = params.get('q') || sessionStorage.getItem('gj-smart-paste') || '';
    if (carried) { input.value = carried; sessionStorage.removeItem('gj-smart-paste'); updateTextStats(); if (op === 'auto') document.querySelector('#smart-detect')?.click(); }
  } catch {}
}
