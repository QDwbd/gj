import fs from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const toolText = fs.readFileSync(new URL('../src/data/tools.ts', import.meta.url), 'utf8');
let passed=0; const failures=[];
const FILE_OPS = ['image-base64-codec','svg-to-png','image-lab','pdf-merge','pdf-page-editor','pdf-image-codec','pdf-to-text','pdf-split','json-excel-codec','excel-to-html','csv-excel-codec','docx-to-text','markdown-to-html','txt-to-pdf','sqlite-browser','file-reader','file-editor'];
const excludedOps = ['qr-generator','barcode-generator', ...FILE_OPS];
const operations = [...new Set([...toolText.matchAll(/"operation": "([^"]+)"/g)].map(m => m[1]))].filter(op => !excludedOps.includes(op));
const source = fs.readFileSync(new URL('../public/scripts/tool-engine.js', import.meta.url), 'utf8');
const mediaSource = fs.readFileSync(new URL('../public/scripts/media-tools.js', import.meta.url), 'utf8');
const imageLabSource = fs.readFileSync(new URL('../public/scripts/image-lab.js', import.meta.url), 'utf8');
const pdfSource = fs.readFileSync(new URL('../src/scripts/pdf-tools.js', import.meta.url), 'utf8');
const pdfRenderSource = fs.readFileSync(new URL('../src/scripts/pdf-render.js', import.meta.url), 'utf8');
const sqliteSource = fs.readFileSync(new URL('../src/scripts/sqlite-browser.js', import.meta.url), 'utf8');
const excelSource = fs.readFileSync(new URL('../src/scripts/excel-tools.js', import.meta.url), 'utf8');
const pdfConvertSource = fs.readFileSync(new URL('../src/scripts/pdf-convert.js', import.meta.url), 'utf8');
const docConvertSource = fs.readFileSync(new URL('../src/scripts/doc-convert.js', import.meta.url), 'utf8');
const fileReaderSource = fs.readFileSync(new URL('../src/scripts/file-reader.js', import.meta.url), 'utf8');
const fileEditorSource = fs.readFileSync(new URL('../src/scripts/file-editor.js', import.meta.url), 'utf8');
const pageSource = fs.readFileSync(new URL('../src/pages/tools/[slug].astro', import.meta.url), 'utf8');
const indexSource = fs.readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const barcodeSource = fs.readFileSync(new URL('../src/scripts/barcode-tools.js', import.meta.url), 'utf8');
const samples = {
  'html-codec':'<x>',
  'url-codec':'hello world',
  'base64-codec':'hello',
  'base64url-codec':'hello',
  'password-gen':'generate',
  'hash-sha256':'hello',
  'hash-sha1':'hello',
  'hash-sha512':'hello',
  'hmac-sha256':'hello',
  'jwt-decode':'eyJhbGciOiJub25lIn0.eyJzdWIiOiIxIn0.',
  'url-parse':'https://example.com/path?a=1#x',
  'querystring-parse':'?a=1&b=two',
  'querystring-build':'{"a":1,"b":"two"}',
  'binary-codec':'hi',
  'hex-codec':'hi',
  'unicode-inspect':'中',
  'unicode-codec':'Hi',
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
  'base64-codec':'aGVsbG8=',
  'url-codec':'hello%20world',
  'querystring-parse':'"a": "1"',
  'keypair-gen':'-----BEGIN PUBLIC KEY-----',
};
Object.assign(samples, {'uuid-bulk':'generate'});

Object.assign(expectedContains, {'uuid-bulk':'-'});
Object.assign(expectedContains, {});



Object.assign(expectedContains, {"unicode-codec":"\\u0048\\u0069"});
const catalogSlugs = [...toolText.matchAll(/"slug":\s*"([^"]+)"/g)].map(m => m[1]);
const duplicateSlugs = catalogSlugs.filter((slug,index) => catalogSlugs.indexOf(slug) !== index);
if (duplicateSlugs.length) failures.push({op:'duplicate tool slugs',status:'FAIL',detail:[...new Set(duplicateSlugs)].join(', ')});
if (toolText.includes('image-remove-background') || toolText.includes('在线抠图工具')) failures.push({op:'removed tool catalog',status:'FAIL',detail:'在线抠图工具仍出现在工具目录中'});
if (toolText.includes('image-mirror') || toolText.includes('镜像图片生成器')) failures.push({op:'removed image mirror generator catalog',status:'FAIL',detail:'镜像图片生成器仍出现在工具目录中'});
if (toolText.includes('image-sepia') || toolText.includes('棕褐色调滤镜')) failures.push({op:'removed sepia filter catalog',status:'FAIL',detail:'棕褐色调滤镜仍出现在工具目录中'});
if (toolText.includes('"slug": "uuid-gen"') || toolText.includes('"slug": "smart-qr"')) failures.push({op:'removed single UUID / smart-qr catalog',status:'FAIL',detail:'单个 UUID 生成或 smart-qr 仍出现在工具目录中'});
const removedSlugs = ['smart-calc','calculator','percentage','percent-change','average','median','sum','random-number','number-base','round-number','unit-convert','temperature','weekday','date-timestamp','timestamp-date','number-format','byte-convert','bmi','calorie-estimate','tip-calculator','discount','split-bill','case-upper','case-lower','text-reverse','line-sort','line-reverse','color-random','list-shuffle','date-diff','loan-payment','smart-color','color-hex-rgb','color-rgb-hex','color-rgb-hsl','color-hsl-rgb','color-contrast','color-luminance','color-invert','color-palette','smart-text','text-count','text-diff','line-dedupe','trim-lines','blank-lines','text-clean','list-duplicates','list-chunk','list-random-pick','list-group-random','case-title','case-sentence','text-replace','text-to-slug','comma-to-lines','lines-to-comma','text-escape-regex','text-unique-words','text-filter','text-prefix','text-suffix','text-wrap-quotes','substring-extract','smart-data','json-format','json-minify','json-validate','json-key-sort','json-stringify','json-unstringify','json-array-dedupe','json-pick-fields','json-merge','json-lines-merge','json-to-array','json-flatten','json-unflatten','json-to-yaml','yaml-to-json','json-to-xml','xml-to-json','xml-format','xml-minify','xml-escape','xml-unescape','csv-to-json','json-to-csv','ini-to-json','json-to-ini','cookie-to-json','url-params-to-json','list-to-json','json-to-list','json-to-js-object','json-to-typescript','json-to-go','json-to-rust','json-to-cpp','json-to-java','json-to-kotlin','json-to-csharp','json-to-php','json-to-sql-table','json-to-html-table','smart-codec','smart-security','smart-image','smart-pdf','smart-file','smart-db','image-editor','url-encode','url-decode','base64-encode','base64-decode','base64url-encode','base64url-decode','hex-encode','hex-decode','binary-encode','binary-decode','unicode-escape','unicode-unescape','html-encode','html-decode','image-to-base64','base64-to-image'];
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
if (['image-editor'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed image editor',status:'FAIL',detail:'图片编辑仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
// 7 对拆分的编解码工具已合并为 7 个可切换方向的编解码工具：旧的编码/解码页不得出现在目录、引擎、工具页、首页中
if (['url-encode','url-decode','base64-encode','base64-decode','base64url-encode','base64url-decode','hex-encode','hex-decode','binary-encode','binary-decode','unicode-escape','unicode-unescape','html-encode','html-decode'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed split codec tools',status:'FAIL',detail:'拆分的编解码工具仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
const declaredOps = [...new Set([...toolText.matchAll(/"operation": "([^"]+)"/g)].map(m => m[1]))].filter(op => !['qr-generator','barcode-generator', ...FILE_OPS].includes(op));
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
  'public/scripts/media-tools.js',
  'public/scripts/image-lab.js',
  'src/scripts/barcode-tools.js',
  'src/scripts/pdf-tools.js',
  'src/scripts/pdf-render.js',
  'src/scripts/pdf-convert.js',
  'src/scripts/doc-convert.js',
  'src/scripts/sqlite-browser.js',
  'src/scripts/excel-tools.js'
];
for (const path of browserScripts) {
  try {
    execFileSync(process.execPath, ['--check', new URL('../' + path, import.meta.url).pathname], { stdio: 'pipe' });
  } catch (e) {
    failures.push({op:'JavaScript syntax: ' + path,status:'FAIL',detail:String(e.stderr || e.message || e)});
  }
}

if (!pageSource.includes('id="keypair-generate"') || !pageSource.includes('id="keypair-bespoke"') || !pageSource.includes('keypair-type-card') || !pageSource.includes('keypair-private-card') || !toolText.includes('"slug": "keypair-gen"')) failures.push({op:'Keypair generator UI coverage',status:'FAIL',detail:'Missing bespoke keypair generation page, type cards, private key card, or security dropdown option'});
// 恢复的图片 / 文件 / 数据库工具：10 个独立工具页必须存在，脚本与 UI 缺一不可（工作台页本身仍是删除的）
const restoredSlugs = ['image-base64-codec','svg-to-png','image-lab','pdf-merge','pdf-page-editor','pdf-image-codec','json-excel-codec','excel-to-html','sqlite-browser'];
const missingRestored = restoredSlugs.filter(s => !toolText.includes(`"slug": "${s}"`));
if (missingRestored.length) failures.push({op:'restored file tools catalog',status:'FAIL',detail:'恢复的工具未出现在工具目录中：' + missingRestored.join(', ')});
if (!excelSource.includes("from 'exceljs'") || !excelSource.includes('workbook.xlsx.load') || !excelSource.includes('book.xlsx.writeBuffer') || !pageSource.includes('id="excel-workbench"')) failures.push({op:'Excel tools UI coverage',status:'FAIL',detail:'Missing Excel converter UI or implementation'});
if (!sqliteSource.includes("from 'sql.js'") || !sqliteSource.includes('new SQL.Database') || !sqliteSource.includes('db.export') || !pageSource.includes('id="sqlite-workbench"')) failures.push({op:'SQLite UI coverage',status:'FAIL',detail:'Missing SQLite editor UI or implementation'});
if (!pdfRenderSource.includes("from 'pdfjs-dist'") || !pdfRenderSource.includes("from 'jszip'") || !pdfRenderSource.includes('getDocument') || !pageSource.includes('id="pdf-image-workbench"')) failures.push({op:'PDF-to-image UI coverage',status:'FAIL',detail:'Missing PDF render UI or implementation'});
if (!pdfSource.includes("import { PDFDocument, degrees } from 'pdf-lib'") || !pdfSource.includes('copyPages') || !pageSource.includes('id="pdf-workbench"')) failures.push({op:'PDF tools UI coverage',status:'FAIL',detail:'Missing PDF editor UI or implementation'});
if (!imageLabSource.includes('async function process(file)') || !imageLabSource.includes('for(let i=0;i<files.length;i++)') || !imageLabSource.includes('toBlob(done,type,quality)') || !pageSource.includes('id="image-lab-workbench"')) failures.push({op:'image tools UI coverage',status:'FAIL',detail:'Missing image processing, batch processing, export, or workbench UI'});
if (!imageLabSource.includes("} else if(slug.includes('round')) {") || !imageLabSource.includes("drawRounded(c,num('lab-radius'))") || !imageLabSource.includes("Return the rounded canvas directly") || !imageLabSource.includes("return {canvas:c,name:file.name};")) failures.push({op:'rounded image transparent output',status:'FAIL',detail:'Rounded-corner canvas must be returned before the common pixel-buffer writeback'});
if (!imageLabSource.includes("slug==='image-watermark-tile'") || !imageLabSource.includes("num('lab-opacity')") || !imageLabSource.includes("/100") || !imageLabSource.includes("return {canvas:c,name:file.name};") || !imageLabSource.includes("would otherwise overwrite the watermark") || !imageLabSource.includes("drawRounded = (c, radius)") || !imageLabSource.includes("x.quadraticCurveTo")) failures.push({op:'rounded image and tiled watermark',status:'FAIL',detail:'Missing composited tile watermark output, adjustable opacity, or transparent rounded-corner clipping'});
if (!pageSource.includes('id="lab-transform-mode"') || !imageLabSource.includes("val('lab-transform-mode')==='horizontal'") || !imageLabSource.includes("val('lab-transform-mode')==='vertical'") || !imageLabSource.includes('boundsW=Math.ceil(w*cos+h*sin)')) failures.push({op:'image transform coverage',status:'FAIL',detail:'Missing transform mode selector, flip handlers, or rotation bounds handling'});
// 图片编辑并入专业图片处理：棕褐色效果与角落水印两个模式必须可选且有处理逻辑
if (!pageSource.includes('value="image-sepia"') || !pageSource.includes('value="image-corner-mark"') || !imageLabSource.includes("slug.includes('sepia')") || !imageLabSource.includes("slug.includes('corner-mark')") || !imageLabSource.includes("rgba(255,255,255,.9)") || !imageLabSource.includes("amountLabel.textContent='棕褐色强度'")) failures.push({op:'image lab merged editor modes',status:'FAIL',detail:'Missing sepia or corner watermark mode in professional image processing'});
if (!pageSource.includes('id="lab-size-mode"') || !imageLabSource.includes('sourceDimensions=null') || !imageLabSource.includes('const ex=Math.max(sx+1,Math.min(w,Math.round(w*(xPercent+widthPercent)/100)))') || !imageLabSource.includes('requestedW>0&&requestedH>0')) failures.push({op:'image size and crop coverage',status:'FAIL',detail:'Missing size mode selector, source dimension handling, crop boundary math, or explicit resize dimensions'});
if (!pageSource.includes('id="lab-opacity"') || !pageSource.includes('id="lab-opacity-number"') || !imageLabSource.includes("syncRangePair(opacityInput,opacityNumber") || !imageLabSource.includes("num('lab-opacity')") || !imageLabSource.includes("/100")) failures.push({op:'tiled watermark opacity control',status:'FAIL',detail:'Missing adjustable opacity controls or canvas alpha binding'});
if (!pageSource.includes('id="lab-amount-number"') || !pageSource.includes('id="lab-threshold-number"') || !pageSource.includes('id="lab-feather-number"') || !imageLabSource.includes('syncRangePair') || !imageLabSource.includes('amountNumber?.addEventListener')) failures.push({op:'image precision controls',status:'FAIL',detail:'Missing visible numeric controls or synchronized slider input'});
if (!imageLabSource.includes("else if (slug.includes('tint')) amountLabel.textContent='颜色深浅';") || !imageLabSource.includes("slug.includes('vignette')||slug.includes('tint')") || !imageLabSource.includes("strength=slug.includes('tint')?Math.max(0,Math.min(100,amount))/100:1") || !imageLabSource.includes("else if(slug.includes('tint')) { amountInput.value='100'; amountInput.max='100'; }")) failures.push({op:'image tint depth percentage',status:'FAIL',detail:'Missing tint depth percentage control, 0–100% range, or blend strength binding'});
if (!imageLabSource.includes("const exportQuality=()=>slug.includes('quality')") || !imageLabSource.includes('blobOf(result.canvas,type,exportQuality())') || !imageLabSource.includes('blobOf(item.canvas,type,exportQuality())')) failures.push({op:'image export quality isolation',status:'FAIL',detail:'JPEG quality must use the quality slider only for the quality tool, not unrelated processing strengths'});
if (!imageLabSource.includes('拼接后输出超过浏览器安全尺寸') || !imageLabSource.includes('添加边框后输出超过 1600 万像素')) failures.push({op:'image output memory guard',status:'FAIL',detail:'Large composite outputs must be rejected before allocating oversized canvases'});
if (!sqliteSource.includes('if(db){db.close();db=null;}')) failures.push({op:'SQLite lifecycle',status:'FAIL',detail:'Existing database must be closed before replacing it'});
if (!pdfSource.includes("fileInput.addEventListener('change',()=>{outputBlob=null;download.disabled=true;")) failures.push({op:'PDF merge stale output guard',status:'FAIL',detail:'Changing merge inputs must invalidate the previous merged PDF'});
if (!pdfRenderSource.includes('previous.destroy().catch(()=>{})')) failures.push({op:'PDF document lifecycle',status:'FAIL',detail:'PDF.js documents must be destroyed when replacing or resetting the source file'});
if (!mediaSource.includes('actualMime=dataMime?dataMime[1].toLowerCase():mime.value') || !mediaSource.includes('ready=false;canvas.hidden=true;')) failures.push({op:'media output state and MIME',status:'FAIL',detail:'Base64 Data URL MIME and SVG conversion state must match the actual output'});
if (!mediaSource.includes("op === 'image-base64-codec'") || !mediaSource.includes("op === 'svg-to-png'") || !pageSource.includes('id="media-workbench"') || !pageSource.includes('id="media-direction"') || !pageSource.includes('data-media-dir="encode"') || !pageSource.includes('data-media-dir="decode"') || !pageSource.includes('id="media-panel-encode"') || !pageSource.includes('id="media-panel-decode"')) failures.push({op:'media tools UI coverage',status:'FAIL',detail:'Missing browser-side media handlers, direction switch, or UI'});
// 图片与 Base64 互转已合并：两个旧工具不得出现在目录、引擎、工具页、首页中
if (['image-to-base64','base64-to-image'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed image-base64 tools',status:'FAIL',detail:'图片转 Base64 或 Base64 转图片仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
// 新增的 8 个文件转换工具：目录、脚本与 UI 缺一不可
const newFileSlugs = ['pdf-to-text','pdf-split','docx-to-text','markdown-to-html','txt-to-pdf','pdf-image-codec','csv-excel-codec'];
const missingNew = newFileSlugs.filter(s => !toolText.includes(`"slug": "${s}"`));
if (missingNew.length) failures.push({op:'new file tools catalog',status:'FAIL',detail:'新增的文件转换工具未出现在工具目录中：' + missingNew.join(', ')});
if (!pdfConvertSource.includes("from 'pdf-lib'") || !pdfConvertSource.includes("from 'pdfjs-dist'") || !pdfConvertSource.includes("from 'jszip'") || !pdfConvertSource.includes('getDocument') || !pdfConvertSource.includes('getTextContent') || !pdfConvertSource.includes('copyPages') || !pdfConvertSource.includes('embedJpg') || !pdfConvertSource.includes('embedPng') || !pageSource.includes('id="pdf-convert-workbench"')) failures.push({op:'PDF convert UI coverage',status:'FAIL',detail:'Missing PDF convert UI or implementation'});
if (!pageSource.includes('id="images-pdf-files"') || !pageSource.includes('id="images-pdf-list"') || !pageSource.includes('id="images-pdf-generate"') || !pageSource.includes('id="images-pdf-download"') || !pageSource.includes('id="images-pdf-status"')) failures.push({op:'images-to-PDF UI coverage',status:'FAIL',detail:'Missing images-to-PDF file input, sortable list, generate or download controls'});
if (!pageSource.includes('id="pdf-text-file"') || !pageSource.includes('id="pdf-text-output"') || !pageSource.includes('id="pdf-text-copy"') || !pageSource.includes('id="pdf-text-download"') || !pageSource.includes('id="pdf-text-status"')) failures.push({op:'PDF-to-text UI coverage',status:'FAIL',detail:'Missing PDF-to-text file input, text output, copy or download controls'});
if (!pageSource.includes('id="pdf-split-file"') || !pageSource.includes('id="pdf-split-ranges"') || !pageSource.includes('id="pdf-split-generate"') || !pageSource.includes('id="pdf-split-list"') || !pageSource.includes('id="pdf-split-download-all"') || !pageSource.includes('id="pdf-split-status"')) failures.push({op:'PDF split UI coverage',status:'FAIL',detail:'Missing PDF split file input, range input, result list or download-all controls'});
if (!pdfConvertSource.includes("op === 'pdf-image-codec'") || !pdfConvertSource.includes("op === 'pdf-to-text'") || !pdfConvertSource.includes("op === 'pdf-split'")) failures.push({op:'PDF convert operations',status:'FAIL',detail:'Missing one of the three pdf-convert operation branches'});
if (!docConvertSource.includes("import mammoth from 'mammoth'") || !docConvertSource.includes('mammoth.extractRawText') || !docConvertSource.includes("import { marked } from 'marked'") || !docConvertSource.includes('marked.parse(') || !docConvertSource.includes("from 'pdf-lib'") || !docConvertSource.includes('embedPng') || !docConvertSource.includes('paginateLines') || !docConvertSource.includes('toBlob') || !pageSource.includes('id="doc-convert-workbench"')) failures.push({op:'doc convert UI coverage',status:'FAIL',detail:'Missing document convert UI or implementation'});
if (!pageSource.includes('id="docx-file"') || !pageSource.includes('id="docx-output"') || !pageSource.includes('id="docx-download"')) failures.push({op:'docx-to-text UI coverage',status:'FAIL',detail:'Missing docx file input, text output or download controls'});
if (!pageSource.includes('id="md-input"') || !pageSource.includes('id="md-preview"') || !pageSource.includes('id="md-output"') || !pageSource.includes('id="md-download"')) failures.push({op:'markdown-to-html UI coverage',status:'FAIL',detail:'Missing markdown input, preview, HTML output or download controls'});
if (!pageSource.includes('id="txt-pdf-input"') || !pageSource.includes('id="txt-pdf-generate"') || !pageSource.includes('id="txt-pdf-download"')) failures.push({op:'txt-to-PDF UI coverage',status:'FAIL',detail:'Missing txt-to-PDF input, generate or download controls'});
if (!fileReaderSource.includes('highlightText') || !fileReaderSource.includes('detectFileType') || !fileReaderSource.includes('isTextContent') || !fileReaderSource.includes('不是文本文件，无法打开阅读') || !fileReaderSource.includes('TextDecoder') || !fileReaderSource.includes("'env'") || !fileReaderSource.includes("'gitignore'") || !fileReaderSource.includes("'editorconfig'") || !fileReaderSource.includes("'rst'") || !fileReaderSource.includes("'diff'") || !fileReaderSource.includes('未列出的后缀只要是纯文本也能打开') || !pageSource.includes('id="file-reader-workbench"') || !pageSource.includes('id="file-reader-file" type="file" />') || !pageSource.includes('id="file-reader-dropzone"') || !pageSource.includes('id="file-reader-gutter"') || !pageSource.includes('id="file-reader-code"') || !pageSource.includes('id="file-reader-copy"')) failures.push({op:'file reader UI coverage',status:'FAIL',detail:'Missing file reader UI, highlight, text validation or copy controls'});
if (!fileEditorSource.includes('detectFileType') || !fileEditorSource.includes('isTextContent') || !fileEditorSource.includes('不是文本文件，无法打开编辑') || !fileEditorSource.includes('TextDecoder') || !fileEditorSource.includes('Blob') || !fileEditorSource.includes('createObjectURL') || !fileEditorSource.includes('有未保存的改动') || !fileEditorSource.includes('beforeunload') || !fileEditorSource.includes('sanitizeFilename') || !fileEditorSource.includes("'env'") || !fileEditorSource.includes("'gitignore'") || !fileEditorSource.includes('未列出的后缀只要是纯文本也能打开') || !pageSource.includes('id="file-editor-workbench"') || !pageSource.includes('id="file-editor-file"') || !pageSource.includes('id="file-editor-dropzone"') || !pageSource.includes('id="file-editor-gutter"') || !pageSource.includes('id="file-editor-textarea"') || !pageSource.includes('id="file-editor-filename"') || !pageSource.includes('id="file-editor-save"') || !pageSource.includes('id="file-editor-new"') || !pageSource.includes('id="file-editor-copy"')) failures.push({op:'file editor UI coverage',status:'FAIL',detail:'Missing file editor UI, text validation, save download or unsaved-change guard'});
if (!excelSource.includes('parseCsv') || !excelSource.includes('toCsv') || !excelSource.includes('csvEscape') || !excelSource.includes("op==='csv-excel-codec'") || !excelSource.includes("op==='json-excel-codec'") || !excelSource.includes("data-excel-dir") || !excelSource.includes("data-excel-panel") || !pageSource.includes('id="csv-file"') || !pageSource.includes('id="csv-delimiter"') || !pageSource.includes('id="csv-has-header"') || !pageSource.includes('id="csv-export"') || !pageSource.includes('id="excel-download"') || !pageSource.includes('id="excel-direction"') || !pageSource.includes('data-excel-dir="xlsx"') || !pageSource.includes('data-excel-panel="json"') || !pageSource.includes('data-excel-panel="csv"')) failures.push({op:'CSV Excel UI coverage',status:'FAIL',detail:'Missing CSV/Excel converter UI, implementation or direction switch'});
// Excel 两对与 PDF 图片一对已合并：旧的单向页不得出现在目录、引擎、工具页、首页中
if (['excel-to-json','json-to-excel','csv-to-excel','excel-to-csv','pdf-to-images','images-to-pdf'].some(s => toolText.includes(s) || source.includes(s) || pageSource.includes(s) || indexSource.includes(s))) failures.push({op:'removed merged converter tools',status:'FAIL',detail:'已合并的单向转换工具仍残留在 tools.ts、tool-engine.js、工具页或首页中'});
if (!pageSource.includes('id="pdf-image-direction"') || !pageSource.includes('data-pdf-dir="to-images"') || !pageSource.includes('data-pdf-dir="to-pdf"') || !pageSource.includes('id="pdf-convert-workbench"')) failures.push({op:'PDF image codec UI coverage',status:'FAIL',detail:'Missing PDF/image converter direction switch or workbench'});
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
