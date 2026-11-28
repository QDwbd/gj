import fs from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const toolText = fs.readFileSync(new URL('../src/data/tools.ts', import.meta.url), 'utf8');
let passed=0; const failures=[];
const excludedOps = ['qr-generator','barcode-generator'];
const operations = [...new Set([...toolText.matchAll(/"operation": "([^"]+)"/g)].map(m => m[1]))].filter(op => !excludedOps.includes(op));
const source = fs.readFileSync(new URL('../public/scripts/tool-engine.js', import.meta.url), 'utf8');
const pageSource = fs.readFileSync(new URL('../src/pages/tools/[slug].astro', import.meta.url), 'utf8');
const indexSource = fs.readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const barcodeSource = fs.readFileSync(new URL('../src/scripts/barcode-tools.js', import.meta.url), 'utf8');
const samples = {
  'html-encode':'<x>',
  'html-decode':'&lt;x&gt;',
  'url-encode':'hello world',
  'url-decode':'hello%20world',
  'base64-encode':'hello',
  'base64-decode':'aGVsbG8=',
  'password-gen':'generate',
  'hash-sha256':'hello',
  'hash-sha1':'hello',
  'hash-sha512':'hello',
  'hmac-sha256':'hello',
  'jwt-decode':'eyJhbGciOiJub25lIn0.eyJzdWIiOiIxIn0.',
  'url-parse':'https://example.com/path?a=1#x',
  'querystring-parse':'?a=1&b=two',
  'querystring-build':'{"a":1,"b":"two"}',
  'binary-encode':'hi',
  'binary-decode':'01101000 01101001',
  'hex-encode':'hi',
  'hex-decode':'68 69',
  'unicode-inspect':'中',
  'password-strength':'Abc123!xyz456',
  'keypair-gen':'Ed25519',
};
const controlDefaults = {
  'uuid-count':'5',
  'filter-pattern':'ERROR|WARN',
  'filter-flags':'i',
  'line-prefix':'>> ',
  'line-suffix':';',
  'line-quote':'"',
  'substring-start':'<title>',
  'substring-end':'</title>',
  'diff-second':'apple\nberry\norange',
  'find-text':'foo',
  'replace-text':'bar',
  'secret-key':'test-key',
  'chunk-size':'3'
};
function makeElement(id='') { return {id,value:'',textContent:'',placeholder:'',dataset:{},style:{},children:[],listeners:{},hidden:false,appendChild(el){this.children.push(el)},addEventListener(name,fn){this.listeners[name]=fn},setAttribute(){},select(){},closest(){return null},querySelector(){return null},set innerHTML(v){this._html=v;this.value=String(v).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'")},get innerHTML(){return this._html||''}}; }
const expectedContains = {
  'base64-encode':'aGVsbG8=',
  'url-encode':'hello%20world',
  'querystring-parse':'"a": "1"',
  'keypair-gen':'-----BEGIN PUBLIC KEY-----',
};
Object.assign(samples, {'base64url-encode':'hello', 'base64url-decode':'aGVsbG8', 'uuid-bulk':'generate'});

Object.assign(expectedContains, {'uuid-bulk':'-'});
Object.assign(expectedContains, {});



Object.assign(samples, {"unicode-escape":"Hi", "unicode-unescape":"\\u4e2d\\u6587"});
Object.assign(expectedContains, {"unicode-escape":"\\u0048\\u0069", "unicode-unescape":"中文"});
const catalogSlugs = [...toolText.matchAll(/"slug":\s*"([^"]+)"/g)].map(m => m[1]);
const duplicateSlugs = catalogSlugs.filter((slug,index) => catalogSlugs.indexOf(slug) !== index);
if (duplicateSlugs.length) failures.push({op:'duplicate tool slugs',status:'FAIL',detail:[...new Set(duplicateSlugs)].join(', ')});
if (toolText.includes('image-remove-background') || toolText.includes('在线抠图工具')) failures.push({op:'removed tool catalog',status:'FAIL',detail:'在线抠图工具仍出现在工具目录中'});
if (toolText.includes('image-mirror') || toolText.includes('镜像图片生成器')) failures.push({op:'removed image mirror generator catalog',status:'FAIL',detail:'镜像图片生成器仍出现在工具目录中'});
if (toolText.includes('image-sepia') || toolText.includes('棕褐色调滤镜')) failures.push({op:'removed sepia filter catalog',status:'FAIL',detail:'棕褐色调滤镜仍出现在工具目录中'});
if (toolText.includes('"slug": "uuid-gen"') || toolText.includes('"slug": "smart-qr"')) failures.push({op:'removed single UUID / smart-qr catalog',status:'FAIL',detail:'单个 UUID 生成或 smart-qr 仍出现在工具目录中'});
const removedSlugs = ['smart-calc','calculator','percentage','percent-change','average','median','sum','random-number','number-base','round-number','unit-convert','temperature','weekday','date-timestamp','timestamp-date','number-format','byte-convert','bmi','calorie-estimate','tip-calculator','discount','split-bill','case-upper','case-lower','text-reverse','line-sort','line-reverse','color-random','list-shuffle','date-diff','loan-payment','smart-color','color-hex-rgb','color-rgb-hex','color-rgb-hsl','color-hsl-rgb','color-contrast','color-luminance','color-invert','color-palette','smart-text','text-count','text-diff','line-dedupe','trim-lines','blank-lines','text-clean','list-duplicates','list-chunk','list-random-pick','list-group-random','case-title','case-sentence','text-replace','text-to-slug','comma-to-lines','lines-to-comma','text-escape-regex','text-unique-words','text-filter','text-prefix','text-suffix','text-wrap-quotes','substring-extract','smart-data','json-format','json-minify','json-validate','json-key-sort','json-stringify','json-unstringify','json-array-dedupe','json-pick-fields','json-merge','json-lines-merge','json-to-array','json-flatten','json-unflatten','json-to-yaml','yaml-to-json','json-to-xml','xml-to-json','xml-format','xml-minify','xml-escape','xml-unescape','csv-to-json','json-to-csv','ini-to-json','json-to-ini','cookie-to-json','url-params-to-json','list-to-json','json-to-list','json-to-js-object','json-to-typescript','json-to-go','json-to-rust','json-to-cpp','json-to-java','json-to-kotlin','json-to-csharp','json-to-php','json-to-sql-table','json-to-html-table','smart-codec','smart-security','smart-image','smart-pdf','smart-file','smart-db'];
const stillPresent = removedSlugs.filter(slug => toolText.includes(`"slug": "${slug}"`));
if (stillPresent.length) failures.push({op:'removed tools catalog',status:'FAIL',detail:`已删除功能仍出现在工具目录中：${stillPresent.join(', ')}`});
if (operations.includes('uuid-gen')) failures.push({op:'removed single UUID operation',status:'FAIL',detail:'uuid-gen 仍出现在待测 operations 中'});
if (['uuid-gen','calculator','morse-encode','rot13','caesar'].some(op => source.includes(`case '${op}'`)) || source.includes('smart-calc')) failures.push({op:'removed code shells in tool-engine',status:'FAIL',detail:'已删除功能的 case 或 smart-calc 仍残留在 tool-engine.js 中'});
// 数学与数字已整体删除：日期间隔、贷款月供不得出现在目录、引擎、工具页、首页中
if (['date-diff','loan-payment'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed math tools',status:'FAIL',detail:'date-diff 或 loan-payment 仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
// 智能颜色工作台已整体删除：smart-color 及 8 个颜色工具不得出现在目录、引擎、工具页、首页中
if (['smart-color','color-workbench','color-hex-rgb','color-rgb-hex','color-rgb-hsl','color-hsl-rgb','color-contrast','color-luminance','color-invert','color-palette'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed color tools',status:'FAIL',detail:'智能颜色工作台或颜色工具仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
// 文本工具已整体删除：smart-text 及 23 个文本子功能不得出现在目录、引擎、工具页、首页中
if (['smart-text','text-workbench','text-count','text-diff','line-dedupe','trim-lines','blank-lines','text-clean','list-duplicates','list-chunk','list-random-pick','list-group-random','case-title','case-sentence','text-replace','text-to-slug','comma-to-lines','lines-to-comma','text-escape-regex','text-unique-words','text-filter','text-prefix','text-suffix','text-wrap-quotes','substring-extract'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed text tools',status:'FAIL',detail:'文本工具仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
// 数据工具已整体删除：smart-data 及 40 个数据子功能不得出现在目录、引擎、工具页、首页中
if (['smart-data','json-workbench','json-format','json-minify','json-validate','json-key-sort','json-stringify','json-unstringify','json-array-dedupe','json-pick-fields','json-merge','json-lines-merge','json-to-array','json-flatten','json-unflatten','json-to-yaml','yaml-to-json','json-to-xml','xml-to-json','xml-format','xml-minify','xml-escape','xml-unescape','csv-to-json','json-to-csv','ini-to-json','json-to-ini','cookie-to-json','url-params-to-json','list-to-json','json-to-list','json-to-js-object','json-to-typescript','json-to-go','json-to-rust','json-to-cpp','json-to-java','json-to-kotlin','json-to-csharp','json-to-php','json-to-sql-table','json-to-html-table'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed data tools',status:'FAIL',detail:'数据工具仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
// 智能工作台已整体删除：6 个 hub 不得出现在目录、引擎、工具页、首页中
if (['smart-codec','smart-security','smart-image','smart-pdf','smart-file','smart-db'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed smart workbenches',status:'FAIL',detail:'智能工作台仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
const declaredOps = [...new Set([...toolText.matchAll(/"operation": "([^"]+)"/g)].map(m => m[1]))].filter(op => !['qr-generator','barcode-generator'].includes(op));
const cases = new Set([...source.matchAll(/case '([^']+)'/g)].map(m => m[1]));
const unmapped = declaredOps.filter(op => !cases.has(op));
if(unmapped.length) failures.push({op:'catalog coverage',status:'FAIL',detail:`Missing handlers: ${unmapped.join(', ')}`});
const allToolOps = new Set([...toolText.matchAll(/"operation": "([^"]+)"/g)].map(m => m[1]));
const extraCases = [...cases].filter(c => !allToolOps.has(c));
if (extraCases.length) failures.push({op:'dead engine cases',status:'FAIL',detail:`引擎里有无页面/下拉引用的 case：${extraCases.join(', ')}`});
// 图片处理单独成大列：首页有图片专区，图片工具不再混在普通分组里；颜色工具已删除
if (!indexSource.includes('id="visual"') || !indexSource.includes('图片处理') || !indexSource.includes('otherGroups.map') || indexSource.includes('groups.map(g => <section') || indexSource.includes('图片与颜色处理') || indexSource.includes('智能颜色工作台') || indexSource.includes('color-workbench')) failures.push({op:'Image featured section',status:'FAIL',detail:'Missing dedicated image section on homepage or color tools still present'});
for (const op of operations) {
  const elements = new Map();
  for (const id of ['tool-input','tool-output','tool-status','tool-controls','output-meta','run-tool','clear-tool','copy-tool']) elements.set('#'+id,makeElement(id));
  const root=makeElement('root'); root.dataset={operation:op,'toolName':op};
  const controls=elements.get('#tool-controls');
  const document={querySelector(sel){if(sel==='.workbench')return root;if(elements.has(sel))return elements.get(sel);const id=sel.startsWith('#')?sel.slice(1):sel;for(const wrap of controls.children){for(const child of wrap.children||[]){if(child.id===id)return child;}}return null;},createElement(tag){return makeElement(tag)},};
  const ctx={document,console,fetch:async()=>({ok:true,json:async()=>({ip:'203.0.113.1'})}),crypto:webcrypto,TextEncoder,TextDecoder,URL,URLSearchParams,Intl,Date,Math,Number,String,Array,Object,JSON,RegExp,Error,Promise,Uint8Array,Uint32Array,parseInt,parseFloat,isNaN,encodeURIComponent,decodeURIComponent,atob,btoa,escape,unescape,navigator:{userAgent:'test',language:'en',platform:'test'},innerWidth:1280,innerHeight:720,screen:{width:1280,height:720,colorDepth:24},devicePixelRatio:1,DOMParser:class{parseFromString(s){return {body:{textContent:s.replace(/<[^>]*>/g,'')}}}},Image:class{constructor(){this.width=1;this.height=1;this.naturalWidth=1;this.naturalHeight=1;}set src(v){this._src=v;this.onload?.();}get src(){return this._src;}}};
  ctx.globalThis=ctx;
  elements.get('#tool-input').value=samples[op] ?? '1';
  try {
    vm.runInNewContext(source,ctx,{timeout:1000});
    for (const el of controls.children) { const input=el.children[0]; if(input) input.value=controlDefaults[input.id] ?? input.value; }
    await elements.get('#run-tool').listeners.click();
    const status=elements.get('#tool-status').textContent;
    if(status==='处理完成') { const expected=expectedContains[op]; const actual=elements.get('#tool-output').value; if(expected && !actual.includes(expected)) failures.push({op,status:'WRONG OUTPUT',detail:`expected to include ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`}); else passed++; } else failures.push({op,status,detail:elements.get('#output-meta').textContent});
  } catch(e) { failures.push({op,status:'HARNESS ERROR',detail:String(e)}); }
}
const browserScripts = [
  'public/scripts/tool-engine.js',
  'src/scripts/barcode-tools.js'
];
for (const path of browserScripts) {
  try {
    execFileSync(process.execPath, ['--check', new URL('../' + path, import.meta.url).pathname], { stdio: 'pipe' });
  } catch (e) {
    failures.push({op:'JavaScript syntax: ' + path,status:'FAIL',detail:String(e.stderr || e.message || e)});
  }
}

if (!pageSource.includes('id="keypair-generate"') || !pageSource.includes('id="keypair-bespoke"') || !pageSource.includes('keypair-type-card') || !pageSource.includes('keypair-private-card') || !toolText.includes('"slug": "keypair-gen"')) failures.push({op:'Keypair generator UI coverage',status:'FAIL',detail:'Missing bespoke keypair generation page, type cards, private key card, or security dropdown option'});
// 音频/视频播放与屏幕录制已删除：不再检查 getDisplayMedia / playbackRate / screen-recorder-workbench。
if (!barcodeSource.includes("import bwipjs from 'bwip-js'") || !barcodeSource.includes('bwipjs.toCanvas') || !pageSource.includes('id="barcode-workbench"')) failures.push({op:'QR/barcode UI coverage',status:'FAIL',detail:'Missing barcode generator UI or implementation'});
if (!pageSource.includes('gradient') || !barcodeSource.includes('gradient')) failures.push({op:'barcode gradient support',status:'FAIL',detail:'Missing gradient support in barcode generator page or script'});
if (!barcodeSource.includes("input.addEventListener('input',()=>{canvas.hidden=true;download.disabled=true;})") || !barcodeSource.includes('canvas.hidden = true; download.disabled = true;')) failures.push({op:'barcode stale output guard',status:'FAIL',detail:'Changing input or encountering generation errors must invalidate the old barcode preview'});
if (indexSource.includes('smart-paste') || indexSource.includes('detect(') || indexSource.includes('智能识别') || indexSource.includes('智能粘贴')) failures.push({op:'homepage smart paste removed',status:'FAIL',detail:'首页仍有智能粘贴入口'});
if (pageSource.includes('text-tool-editor')) failures.push({op:'generic workbench template removed',status:'FAIL',detail:'工具页仍在使用通用双栏模板'});
if (!pageSource.includes('bp-')) failures.push({op:'bespoke layout markers',status:'FAIL',detail:'工具页缺少量身布局标记'});
const bespokeMarkers = ['unicode-chars','qs-table-body','qs-build-body','jwt-signature','strength-verdict','data-hash-link'];
const missingMarkers = bespokeMarkers.filter(m => !pageSource.includes(m));
if (missingMarkers.length) failures.push({op:'bespoke per-op markers',status:'FAIL',detail:'缺少量身标记：' + missingMarkers.join(', ')});
console.log(`Smoke test: ${passed}/${operations.length} operations returned success.`);
if(failures.length) { console.log(JSON.stringify(failures,null,2)); process.exitCode=1; }

const mathCategory = toolText.split(/\{\s*"slug":\s*"/).slice(1).map(block => ({slug:block.match(/^([^"]+)/)?.[1],category:block.match(/"category":\s*"([^"]+)"/)?.[1]})).filter(tool => tool.category === '数学与数字').map(tool => tool.slug);
if (mathCategory.length) throw new Error('数学与数字分类已整体删除，tools.ts 中不应再有该分类的工具：' + mathCategory.join(', '));
