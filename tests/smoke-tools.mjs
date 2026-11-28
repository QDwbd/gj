import fs from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const toolText = fs.readFileSync(new URL('../src/data/tools.ts', import.meta.url), 'utf8');
const groupedColorOperations = ['color-hex-rgb','color-rgb-hex','color-rgb-hsl','color-hsl-rgb','color-contrast','color-palette','color-invert','color-luminance'];
const groupedJsonOperations = ['json-format','json-minify','json-validate','json-to-yaml','yaml-to-json','csv-to-json','json-to-csv','json-key-sort','json-stringify','json-unstringify','json-to-js-object','json-to-csharp','json-to-java','json-to-php','json-pick-fields','json-merge','json-lines-merge','json-to-array','json-flatten','json-unflatten','json-to-xml','xml-to-json','xml-format','xml-minify','xml-escape','xml-unescape','url-params-to-json','json-to-typescript','ini-to-json','json-to-ini','cookie-to-json','json-array-dedupe','json-to-go','json-to-kotlin','json-to-sql-table','json-to-html-table','json-to-rust','json-to-cpp','list-to-json','json-to-list'];
let passed=0; const failures=[];
const excludedOps = ['image-editor','image-to-base64','base64-to-image','svg-to-png','qr-generator','barcode-generator','pdf-page-editor','pdf-merge','pdf-to-images','audio-player','video-speed','screen-recorder','sqlite-browser','excel-to-json','excel-to-html','json-to-excel','image-lab','json-workbench','color-workbench','text-workbench','smart-codec','smart-security','smart-calc'];
const operations = [...new Set([...([...toolText.matchAll(/"operation": "([^"]+)"/g)].map(m => m[1])), ...groupedJsonOperations, ...groupedColorOperations])].filter(op => !excludedOps.includes(op));
const source = fs.readFileSync(new URL('../public/scripts/tool-engine.js', import.meta.url), 'utf8');
const mediaSource = fs.readFileSync(new URL('../public/scripts/media-tools.js', import.meta.url), 'utf8');
const imageEditorSource = fs.readFileSync(new URL('../public/scripts/image-editor.js', import.meta.url), 'utf8');
const imageLabSource = fs.readFileSync(new URL('../public/scripts/image-lab.js', import.meta.url), 'utf8');
const pageSource = fs.readFileSync(new URL('../src/pages/tools/[slug].astro', import.meta.url), 'utf8');
const barcodeSource = fs.readFileSync(new URL('../src/scripts/barcode-tools.js', import.meta.url), 'utf8');
const pdfSource = fs.readFileSync(new URL('../src/scripts/pdf-tools.js', import.meta.url), 'utf8');
const pdfRenderSource = fs.readFileSync(new URL('../src/scripts/pdf-render.js', import.meta.url), 'utf8');
const playbackSource = fs.readFileSync(new URL('../src/scripts/media-playback.js', import.meta.url), 'utf8');
const sqliteSource = fs.readFileSync(new URL('../src/scripts/sqlite-browser.js', import.meta.url), 'utf8');
const excelSource = fs.readFileSync(new URL('../src/scripts/excel-tools.js', import.meta.url), 'utf8');
const samples = {
  'csv-clean':' a \n b ','html-color-name':'rgb(255, 0, 0)','url-safe-base64':'hello','markdown-preview-text':'# Title\n**bold**','text-escape-regex':'a+b?','text-unique-words':'one two one','xml-escape':'<x>','html-encode':'<x>','html-decode':'&lt;x&gt;','text-count':'A😀B','line-dedupe':'a\na\nb','trim-lines':' a \n b ','blank-lines':'a\n\n b',
  'case-title':'hello world','case-sentence':'hello. world','text-replace':'foo foo','text-to-slug':'中文工具 测试!','comma-to-lines':'a, b','lines-to-comma':'a\nb','text-clean':'hello',
  'html-escape':'<p>hi</p>','html-unescape':'&lt;b&gt;','regex-escape':'a+b?','unique-words':'one two one','json-format':'{"a":1}','json-minify':'{ "a": 1 }','json-validate':'{"ok":true}',
  'json-to-yaml':'{"site":"demo","enabled":true}','yaml-to-json':'site: demo\nenabled: true\nitems:\n  - alpha\n  - beta\nmeta:\n  count: 2','html-minify':'<p> a </p>','css-minify':'a { color: red; }','js-minify':'const x = 1;','url-encode':'hello world','url-decode':'hello%20world',
  'base64-encode':'hello','base64-decode':'aGVsbG8=','regex-test':'hello 123','password-gen':'generate','hash-sha256':'hello','hash-sha1':'hello','hash-sha512':'hello','hmac-sha256':'hello','jwt-decode':'eyJhbGciOiJub25lIn0.eyJzdWIiOiIxIn0.',
  'url-parse':'https://example.com/path?a=1#x','querystring-parse':'?a=1&b=two','querystring-build':'{"a":1,"b":"two"}','unix-permissions':'755','cron-explain':'0 9 * * 1','binary-encode':'hi','binary-decode':'01101000 01101001','hex-encode':'hi','hex-decode':'68 69','ascii-table':'A','unicode-inspect':'中',
  'morse-encode':'SOS 123','morse-decode':'... --- ...','rot13':'hello','caesar':'hello','csv-to-json':'name,notes\nAlice,\"likes apples, pears\"\nBob,\"said \"\"hello\"\"\"','json-to-csv':'[{"name":"Alice","notes":"likes apples, pears"}]','markdown-plain':'# Title\n**bold**','html-to-text':'<p>Hello</p>',
  'timestamp-now':'now','date-iso':'2026-10-29','date-utc':'2026-10-29','date-diff':'','days-in-month':'','leap-year':'2024','timezone-offset':'now','roman-numeral':'5','factorial':'5','prime-check':'97','gcd-lcm':'',
  'color-hex-rgb':'#ff0000','color-rgb-hex':'255,0,0','color-rgb-hsl':'255,0,0','color-hsl-rgb':'120,100,50','color-contrast':'#000000 #ffffff','color-palette':'#4263eb','color-invert':'#4263eb','color-luminance':'#4263eb','gradient-css':'#4263eb #a5b4fc','password-strength':'Abc123!xyz456','data-uri':'hello','base64-url-encode':'hello','user-agent-info':'','viewport-info':'','aspect-ratio':'1920 1080','http-status':'404','mime-type':'document.pdf','ip-format':'192.168.1.1','email-validate':'hello@example.com','svg-minify':'<svg> <path /> </svg>','svg-to-data-uri':'<svg></svg>','css-shadow':'','css-border-radius':'','css-flex-center':'','css-grid':'','placeholder-svg':'','list-to-json':'a\nb','json-to-list':'["a","b"]','table-to-markdown':'Name,Age\nAlice,30','json-key-sort':'{"z":1,"a":2}','json-stringify':'hello','json-unstringify':'"hello"','loan-payment':'200000 4.5 30','word-frequency':'this is a test this is only a test','reading-time':'hello world','name-initials':'Ada Lovelace'
};
const controlDefaults = {'xml-root-name':'root','ts-interface-name':'Root','uuid-count':'5','json-fields':'id,name','json-second':'{"nested":{"y":2},"enabled":true}','filter-pattern':'ERROR|WARN','filter-flags':'i','line-prefix':'>> ','line-suffix':';','line-quote':'"','substring-start':'<title>','substring-end':'</title>','diff-second':'apple\nberry\norange','find-text':'foo','replace-text':'bar','regex-pattern':'\\w+','regex-flags':'gi','shift':'3','date-start':'2026-01-01','date-end':'2026-12-31','year-value':'2026','month-value':'10','roman-mode':'to-roman','gcd-a':'24','gcd-b':'36','secret-key':'test-key','chunk-size':'3'};
function makeElement(id='') { return {id,value:'',textContent:'',placeholder:'',dataset:{},style:{},children:[],listeners:{},hidden:false,appendChild(el){this.children.push(el)},addEventListener(name,fn){this.listeners[name]=fn},setAttribute(){},select(){},closest(){return null},querySelector(){return null},set innerHTML(v){this._html=v;this.value=String(v).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'")},get innerHTML(){return this._html||''}}; }
const expectedContains = {'json-to-js-object':'const data = { name: "Alice", age: 30 };','json-to-csharp':'public class Root','json-to-java':'public class Root','json-to-php':'$data = [','json-pick-fields':'"name": "Alice"','json-merge':'"y": 2','json-lines-merge':'"id": 2','json-to-array':'1,','text-filter':'ERROR request failed','text-prefix':'>> apple','text-suffix':'banana;','text-wrap-quotes':'"apple"','substring-extract':'Example Page','text-diff':'- banana\n+ berry',
  'text-replace':'bar bar', 'text-count':'字符数（含空格）：3', 'text-to-slug':'中文工具-测试', 'reading-time':'约 0.1 分钟', 'base64-encode':'aGVsbG8=',
  'url-encode':'hello%20world', 'querystring-parse':'"a": "1"',
  'morse-decode':'SOS', 'roman-numeral':'V', 'date-diff':'绝对天数：364',
  'json-to-csv':'"likes apples, pears"', 'yaml-to-json':'"items": [\n    "alpha",\n    "beta"\n  ]', 'html-color-name':'颜色格式有效', 'csv-clean':'a\nb'
};
Object.assign(samples, {'base64url-encode':'hello','base64url-decode':'aGVsbG8','json-flatten':'{"user":{"name":"Ada","tags":["a","b"]}}','json-unflatten':'{"/user/name":"Ada","/user/tags/0":"a","/user/tags/1":"b"}','xml-unescape':'&lt;root&gt;Tom &amp; Jerry&#33;&lt;/root&gt;','list-duplicates':'apple\nbanana\napple\norange\nbanana','json-to-xml':'{"name":"Ada","active":true}','xml-to-json':'<root><name>Ada</name><id>3</id></root>','xml-format':'<root><name>Ada</name></root>','xml-minify':'<root>\n <name>Ada</name>\n</root>','rot47':'Hello 123!','url-params-to-json':'https://example.com/?a=1&a=2&b=x','json-to-typescript':'{"name":"Ada","age":30,"profile":{"active":true}}','uuid-bulk':'generate','css-format':'a{color:red;margin:0}','sql-format':'select id,name from users where active = 1 order by id','ini-to-json':'app_name=Demo\ndebug=true\n[database]\nhost=localhost\nport=5432','json-to-ini':'{"app_name":"Demo","database":{"host":"localhost","port":5432}}'});
Object.assign(samples, {"json-to-js-object":"{\"name\":\"Alice\",\"age\":30}","json-to-csharp":"{\"name\":\"Alice\",\"age\":30}","json-to-java":"{\"name\":\"Alice\",\"age\":30}","json-to-php":"{\"name\":\"Alice\",\"age\":30}","json-pick-fields":"[{\"id\":1,\"name\":\"Alice\",\"secret\":\"x\"}]","json-merge":"{\"a\":1,\"nested\":{\"x\":1}}","json-lines-merge":"{\"id\":1}\n{\"id\":2}","json-to-array":"{\"a\":1,\"b\":2}","text-filter":"INFO startup\nERROR request failed\nWARN slow response","text-prefix":"apple\nbanana","text-suffix":"apple\nbanana","text-wrap-quotes":"apple\nbanana","substring-extract":"<title>Example Page</title>","text-diff":"apple\nbanana\norange"});
Object.assign(expectedContains, {'json-to-xml':'<root>','xml-to-json':'"root"','xml-format':'<root>','xml-minify':'<root><name>Ada</name></root>','rot47':'w6==@','url-params-to-json':'"a": [\n    "1",\n    "2"','json-to-typescript':'export interface Root','uuid-bulk':'-'});
Object.assign(expectedContains, {'css-format':'color: red;','sql-format':'SELECT'});
Object.assign(expectedContains, {'ini-to-json':'"database": {','json-to-ini':'[database]','cookie-to-json':'"theme": "dark"','json-array-dedupe':'"a": 1','list-chunk':'a\\nb\\nc\\n\\nd\\ne','json-to-go':'type Root struct','json-to-kotlin':'data class Root','json-to-sql-table':'CREATE TABLE "items"','json-to-html-table':'<table>'});
Object.assign(samples, {"cookie-to-json":"session=abc%20123; theme=dark; session=xyz","json-array-dedupe":"[1,1,{\"a\":1},{\"a\":1}]","list-chunk":"a\nb\nc\nd\ne","json-to-go":"{\"name\":\"Ada\",\"age\":30}","json-to-kotlin":"{\"name\":\"Ada\",\"active\":true}","json-to-sql-table":"[{\"id\":1,\"name\":\"Ada\",\"active\":true}]","json-to-html-table":"[{\"name\":\"Ada\"},{\"name\":\"Lin\",\"age\":30}]"});
Object.assign(expectedContains, {"cookie-to-json":"\"theme\": \"dark\"","json-array-dedupe":"\"a\": 1","list-chunk":"a\nb\nc\n\nd\ne","json-to-go":"type Root struct","json-to-kotlin":"data class Root","json-to-sql-table":"CREATE TABLE \"items\"","json-to-html-table":"<table>"});
Object.assign(samples, {"content-type-lookup":".json","tcp-port-lookup":"443","http-method-reference":"GET","unicode-escape":"Hi","unicode-unescape":"\\u4e2d\\u6587","list-random-pick":"a\nb\nc\nd","list-group-random":"a\nb\nc\nd\ne","json-to-rust":"{\"name\":\"Ada\",\"active\":true}","json-to-cpp":"{\"name\":\"Ada\",\"age\":30}"});
Object.assign(expectedContains, {"content-type-lookup":"application/json","tcp-port-lookup":"HTTPS","http-method-reference":"获取资源","unicode-escape":"\\u0048\\u0069","unicode-unescape":"中文","list-group-random":"第 1 组","json-to-rust":"pub struct Root","json-to-cpp":"struct Root"});
const catalogSlugs = [...toolText.matchAll(/"slug":\s*"([^"]+)"/g)].map(m => m[1]);
const duplicateSlugs = catalogSlugs.filter((slug,index) => catalogSlugs.indexOf(slug) !== index);
if (duplicateSlugs.length) failures.push({op:'duplicate tool slugs',status:'FAIL',detail:[...new Set(duplicateSlugs)].join(', ')});
if (toolText.includes('image-remove-background') || toolText.includes('在线抠图工具')) failures.push({op:'removed tool catalog',status:'FAIL',detail:'在线抠图工具仍出现在工具目录中'});
if (toolText.includes('image-mirror') || toolText.includes('镜像图片生成器')) failures.push({op:'removed image mirror generator catalog',status:'FAIL',detail:'镜像图片生成器仍出现在工具目录中'});
if (toolText.includes('image-sepia') || toolText.includes('棕褐色调滤镜')) failures.push({op:'removed sepia filter catalog',status:'FAIL',detail:'棕褐色调滤镜仍出现在工具目录中'});
if (toolText.includes('"slug": "uuid-gen"') || toolText.includes('"slug": "smart-qr"')) failures.push({op:'removed single UUID / smart-qr catalog',status:'FAIL',detail:'单个 UUID 生成或 smart-qr 仍出现在工具目录中'});
const removedSlugs = ['smart-calc','calculator','percentage','percent-change','average','median','sum','random-number','number-base','round-number','unit-convert','temperature','weekday','date-timestamp','timestamp-date','number-format','byte-convert','bmi','calorie-estimate','tip-calculator','discount','split-bill','case-upper','case-lower','text-reverse','line-sort','line-reverse','color-random','list-shuffle'];
const stillPresent = removedSlugs.filter(slug => toolText.includes(`"slug": "${slug}"`));
if (stillPresent.length) failures.push({op:'removed tools catalog',status:'FAIL',detail:`已删除功能仍出现在工具目录中：${stillPresent.join(', ')}`});
if (operations.includes('uuid-gen')) failures.push({op:'removed single UUID operation',status:'FAIL',detail:'uuid-gen 仍出现在待测 operations 中'});
const declaredOps = [...new Set([...toolText.matchAll(/"operation": "([^"]+)"/g)].map(m => m[1]))].filter(op => !['image-editor','image-to-base64','base64-to-image','svg-to-png','qr-generator','barcode-generator','pdf-page-editor','pdf-merge','pdf-to-images','audio-player','video-speed','screen-recorder','sqlite-browser','excel-to-json','excel-to-html','json-to-excel' ,'image-lab','json-workbench','color-workbench','text-workbench','smart-codec','smart-security','smart-calc'].includes(op));
const cases = new Set([...source.matchAll(/case '([^']+)'/g)].map(m => m[1]));
const unmapped = declaredOps.filter(op => !cases.has(op));
if(unmapped.length) failures.push({op:'catalog coverage',status:'FAIL',detail:`Missing handlers: ${unmapped.join(', ')}`});
if (!pageSource.includes('id="json-operation"') || !toolText.includes('"operation": "json-workbench"')) failures.push({op:'JSON workbench UI coverage',status:'FAIL',detail:'Missing unified JSON selector or editor'});
if (!pageSource.includes('id="color-operation"') || !toolText.includes('"operation": "color-workbench"')) failures.push({op:'Color workbench UI coverage',status:'FAIL',detail:'Missing unified color selector or editor'});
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
try { new vm.Script(mediaSource); new vm.Script(imageEditorSource); } catch (e) { failures.push({op:'browser script syntax',status:'FAIL',detail:String(e)}); }
const browserScripts = [
  'public/scripts/tool-engine.js',
  'public/scripts/media-tools.js',
  'public/scripts/image-editor.js',
  'public/scripts/image-lab.js',
  'src/scripts/barcode-tools.js',
  'src/scripts/pdf-tools.js',
  'src/scripts/pdf-render.js',
  'src/scripts/media-playback.js',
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

if (!excelSource.includes("from 'exceljs'") || !excelSource.includes('workbook.xlsx.load') || !excelSource.includes('book.xlsx.writeBuffer') || !pageSource.includes('id="excel-workbench"')) failures.push({op:'Excel tools UI coverage',status:'FAIL',detail:'Missing Excel converter UI or implementation'});
if (!sqliteSource.includes("from 'sql.js'") || !sqliteSource.includes('new SQL.Database') || !sqliteSource.includes('db.export') || !pageSource.includes('id="sqlite-workbench"')) failures.push({op:'SQLite UI coverage',status:'FAIL',detail:'Missing SQLite editor UI or implementation'});
// 音频/视频播放与屏幕录制已删除：不再检查 getDisplayMedia / playbackRate / screen-recorder-workbench。
if (!pdfRenderSource.includes("from 'pdfjs-dist'") || !pdfRenderSource.includes("from 'jszip'") || !pdfRenderSource.includes('getDocument') || !pageSource.includes('id="pdf-image-workbench"')) failures.push({op:'PDF-to-image UI coverage',status:'FAIL',detail:'Missing PDF render UI or implementation'});
if (!pdfSource.includes("import { PDFDocument, degrees } from 'pdf-lib'") || !pdfSource.includes('copyPages') || !pageSource.includes('id="pdf-workbench"')) failures.push({op:'PDF tools UI coverage',status:'FAIL',detail:'Missing PDF editor UI or implementation'});
if (!barcodeSource.includes("import bwipjs from 'bwip-js'") || !barcodeSource.includes('bwipjs.toCanvas') || !pageSource.includes('id="barcode-workbench"')) failures.push({op:'QR/barcode UI coverage',status:'FAIL',detail:'Missing barcode generator UI or implementation'});
if (!pageSource.includes('gradient') || !barcodeSource.includes('gradient')) failures.push({op:'barcode gradient support',status:'FAIL',detail:'Missing gradient support in barcode generator page or script'});
if (!imageLabSource.includes('async function process(file)') || !imageLabSource.includes('for(let i=0;i<files.length;i++)') || !imageLabSource.includes('toBlob(done,type,quality)') || !pageSource.includes('id="image-lab-workbench"')) failures.push({op:'image tools UI coverage',status:'FAIL',detail:'Missing image processing, batch processing, export, or workbench UI'});
if (!imageLabSource.includes("} else if(slug.includes('round')) {") || !imageLabSource.includes("drawRounded(c,num('lab-radius'))") || !imageLabSource.includes("Return the rounded canvas directly") || !imageLabSource.includes("return {canvas:c,name:file.name};")) failures.push({op:'rounded image transparent output',status:'FAIL',detail:'Rounded-corner canvas must be returned before the common pixel-buffer writeback'});
if (!imageLabSource.includes("slug==='image-watermark-tile'") || !imageLabSource.includes("num('lab-opacity')") || !imageLabSource.includes("/100") || !imageLabSource.includes("return {canvas:c,name:file.name};") || !imageLabSource.includes("would otherwise overwrite the watermark") || !imageLabSource.includes("drawRounded = (c, radius)") || !imageLabSource.includes("x.quadraticCurveTo")) failures.push({op:'rounded image and tiled watermark',status:'FAIL',detail:'Missing composited tile watermark output, adjustable opacity, or transparent rounded-corner clipping'});
if (!pageSource.includes('id="lab-transform-mode"') || !imageLabSource.includes("val('lab-transform-mode')==='horizontal'") || !imageLabSource.includes("val('lab-transform-mode')==='vertical'") || !imageLabSource.includes('boundsW=Math.ceil(w*cos+h*sin)')) failures.push({op:'image transform coverage',status:'FAIL',detail:'Missing transform mode selector, flip handlers, or rotation bounds handling'});
if (!pageSource.includes('id="lab-size-mode"') || !imageLabSource.includes('sourceDimensions=null') || !imageLabSource.includes('const ex=Math.max(sx+1,Math.min(w,Math.round(w*(xPercent+widthPercent)/100)))') || !imageLabSource.includes('requestedW>0&&requestedH>0')) failures.push({op:'image size and crop coverage',status:'FAIL',detail:'Missing size mode selector, source dimension handling, crop boundary math, or explicit resize dimensions'});
if (!pageSource.includes('id="lab-opacity"') || !pageSource.includes('id="lab-opacity-number"') || !imageLabSource.includes("syncRangePair(opacityInput,opacityNumber") || !imageLabSource.includes("num('lab-opacity')") || !imageLabSource.includes("/100")) failures.push({op:'tiled watermark opacity control',status:'FAIL',detail:'Missing adjustable opacity controls or canvas alpha binding'});
if (!pageSource.includes('id="lab-amount-number"') || !pageSource.includes('id="lab-threshold-number"') || !pageSource.includes('id="lab-feather-number"') || !imageLabSource.includes('syncRangePair') || !imageLabSource.includes('amountNumber?.addEventListener')) failures.push({op:'image precision controls',status:'FAIL',detail:'Missing visible numeric controls or synchronized slider input'});
if (!imageLabSource.includes("else if (slug.includes('tint')) amountLabel.textContent='颜色深浅';") || !imageLabSource.includes("slug.includes('vignette')||slug.includes('tint')") || !imageLabSource.includes("strength=slug.includes('tint')?Math.max(0,Math.min(100,amount))/100:1") || !imageLabSource.includes("else if(slug.includes('tint')) { amountInput.value='100'; amountInput.max='100'; }")) failures.push({op:'image tint depth percentage',status:'FAIL',detail:'Missing tint depth percentage control, 0–100% range, or blend strength binding'});
if (!pageSource.includes('id="image-crop-width-number"') || !pageSource.includes('id="image-crop-height-number"') || !pageSource.includes('id="image-brightness-value"') || !imageEditorSource.includes('rangePairs.forEach(pair=>syncRangePair(...pair))')) failures.push({op:'image editor precision controls',status:'FAIL',detail:'Missing direct numeric inputs and live percentage labels in the main image editor'});
if (!imageLabSource.includes("const exportQuality=()=>slug.includes('quality')") || !imageLabSource.includes('blobOf(result.canvas,type,exportQuality())') || !imageLabSource.includes('blobOf(item.canvas,type,exportQuality())')) failures.push({op:'image export quality isolation',status:'FAIL',detail:'JPEG quality must use the quality slider only for the quality tool, not unrelated processing strengths'});
if (!imageLabSource.includes('拼接后输出超过浏览器安全尺寸') || !imageLabSource.includes('添加边框后输出超过 1600 万像素')) failures.push({op:'image output memory guard',status:'FAIL',detail:'Large composite outputs must be rejected before allocating oversized canvases'});
if (!barcodeSource.includes("input.addEventListener('input',()=>{canvas.hidden=true;download.disabled=true;})") || !barcodeSource.includes('canvas.hidden = true; download.disabled = true;')) failures.push({op:'barcode stale output guard',status:'FAIL',detail:'Changing input or encountering generation errors must invalidate the old barcode preview'});
if (!sqliteSource.includes('if(db){db.close();db=null;}')) failures.push({op:'SQLite lifecycle',status:'FAIL',detail:'Existing database must be closed before replacing it'});
if (!playbackSource.includes('const clearCurrent=()=>{player.pause();player.removeAttribute(\'src\');player.load();')) failures.push({op:'media playback stale source guard',status:'FAIL',detail:'Invalid replacement files must not leave the previous media active'});
if (!pdfSource.includes("fileInput.addEventListener('change',()=>{outputBlob=null;download.disabled=true;")) failures.push({op:'PDF merge stale output guard',status:'FAIL',detail:'Changing merge inputs must invalidate the previous merged PDF'});
if (!pdfRenderSource.includes('previous.destroy().catch(()=>{})')) failures.push({op:'PDF document lifecycle',status:'FAIL',detail:'PDF.js documents must be destroyed when replacing or resetting the source file'});
if (!mediaSource.includes('actualMime=dataMime?dataMime[1].toLowerCase():mime.value') || !mediaSource.includes('ready=false;canvas.hidden=true;')) failures.push({op:'media output state and MIME',status:'FAIL',detail:'Base64 Data URL MIME and SVG conversion state must match the actual output'});
if (!imageEditorSource.includes("URL.revokeObjectURL(sourceUrl);sourceUrl='';") || !imageEditorSource.includes('download.disabled=true;setStatus(\'无法读取图片')) failures.push({op:'image editor URL lifecycle',status:'FAIL',detail:'Invalid or oversized source images must release object URLs and disable stale exports'});
if (!mediaSource.includes("op === 'image-to-base64'") || !mediaSource.includes("op === 'base64-to-image'") || !mediaSource.includes("op === 'svg-to-png'") || !pageSource.includes('id=\"media-workbench\"')) failures.push({op:'media tools UI coverage',status:'FAIL',detail:'Missing browser-side media handlers or UI'});
console.log(`Smoke test: ${passed}/${operations.length} operations returned success.`);
if(failures.length) { console.log(JSON.stringify(failures,null,2)); process.exitCode=1; }

const mathCategory = toolText.split(/\{\s*"slug":\s*"/).slice(1).map(block => ({slug:block.match(/^([^"]+)/)?.[1],category:block.match(/"category":\s*"([^"]+)"/)?.[1]})).filter(tool => tool.category === '数学与数字').map(tool => tool.slug);
if (JSON.stringify(mathCategory) !== JSON.stringify(['date-diff','loan-payment'])) throw new Error('数学与数字分类必须且只能是 2 个计算单页（按 tools.ts 顺序）');
