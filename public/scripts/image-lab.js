const root = document.querySelector('#image-lab-workbench');
if (root) {
  let slug = root.dataset.imageSlug;
  const filesInput = root.querySelector('#lab-files');
  const status = root.querySelector('#lab-status');
  const preview = root.querySelector('#lab-preview');
  const download = root.querySelector('#lab-download');
  let outputs = [];
  const fileList = root.querySelector('#lab-file-list');
  const countLabel = root.querySelector('#lab-preview-count');
  const dropzone = root.querySelector('#lab-dropzone');
  let selectedFiles = [];
  const computeSettings = s => ({
    amount: s==='image-size' || ['grayscale','sharpen','emboss','engrave','blur','pixelate','brightness','watermark','corner-mark','noise','sepia','contrast','saturation','vignette','scale-up','scale-down','quality','tint'].some(k=>s.includes(k)),
    color: ['remove-background','replace-color','tint','watermark','border','background','rectangle-fit'].some(k=>s.includes(k)),
    angle: s.includes('rotate') || s==='image-transform',
    'transform-mode': s==='image-transform',
    'size-mode': s==='image-size',
    radius: s.includes('round') || s.includes('border'),
    text: s.includes('watermark') || s.includes('corner-mark'),
    font: s.includes('watermark') || s.includes('corner-mark'),
    opacity: s==='image-watermark-tile',
    dimensions: s==='image-size' || ['resize','icon','background','rectangle-fit','crop'].some(k=>s.includes(k)),
    'crop-region': s.includes('crop') || s==='image-size',
    'ratio-lock': s==='image-size' || ['resize','icon','crop'].some(k=>s.includes(k)),
    'fit-mode': s==='image-size' || ['resize','icon','rectangle-fit','background'].some(k=>s.includes(k)),
    'source-info': s==='image-size' || ['resize','icon','crop','rectangle-fit','background'].some(k=>s.includes(k)),
    mode: s.includes('grayscale') || s.includes('copy'),
    format: s.includes('format') || s.includes('convert') || s.includes('quality')
  });
  const amountLabel = root.querySelector('#lab-amount-label');
  const amountInput=root.querySelector('#lab-amount'), amountValue=root.querySelector('#lab-amount-value'), amountNumber=root.querySelector('#lab-amount-number'), amountUnit=root.querySelector('#lab-amount-unit');
  const transformMode=root.querySelector('#lab-transform-mode'), sizeMode=root.querySelector('#lab-size-mode');
  const syncGroupedSettings=()=>{
    if(slug==='image-transform'){
      root.querySelector('[data-setting="angle"]').hidden=transformMode.value!=='rotate';
    }
    if(slug==='image-size'&&sizeMode){
      const mode=sizeMode.value;
      if(amountInput.dataset.sizeMode!==mode){amountInput.value=mode==='scale-up'?'150':mode==='scale-down'?'50':'100';amountInput.dataset.sizeMode=mode;}
      root.querySelector('[data-setting="crop-region"]').hidden=mode!=='crop';
      root.querySelector('[data-setting="ratio-lock"]').hidden=mode==='scale-up'||mode==='scale-down';
      root.querySelector('[data-setting="fit-mode"]').hidden=mode==='crop'||mode==='scale-up'||mode==='scale-down';
      root.querySelector('[data-setting="dimensions"]').hidden=mode==='scale-up'||mode==='scale-down';
      root.querySelector('[data-setting="amount"]').hidden=mode!=='scale-up'&&mode!=='scale-down';
      root.querySelector('#lab-amount-label').textContent=mode==='scale-up'?'放大比例':mode==='scale-down'?'缩小比例':'缩放比例';
      amountInput.min=mode==='scale-down'?'1':'100';amountInput.max=mode==='scale-down'?'100':'800';if(amountNumber){amountNumber.min=amountInput.min;amountNumber.max=amountInput.max;}
      if(mode==='scale-up'&&Number(amountInput.value)<100)amountInput.value='150';
      if(mode==='scale-down'&&Number(amountInput.value)>100)amountInput.value='50';
      syncAmount();
    }
  };
  transformMode?.addEventListener('change',syncGroupedSettings);sizeMode?.addEventListener('change',syncGroupedSettings);
  const syncRangePair=(range,number,output)=>{if(!range||!number)return;const update=()=>{number.value=range.value;if(output)output.textContent=range.value;};range.addEventListener('input',update);number.addEventListener('input',()=>{if(number.value!=='' ){const n=Math.min(Number(range.max),Math.max(Number(range.min),Number(number.value)));range.value=String(n);if(output)output.textContent=String(n);}});number.addEventListener('change',()=>{const n=Math.min(Number(range.max),Math.max(Number(range.min),Number(number.value)||0));number.value=String(n);range.value=String(n);if(output)output.textContent=String(n);});update();};
  const opacityInput=root.querySelector('#lab-opacity'),opacityNumber=root.querySelector('#lab-opacity-number');
  syncRangePair(opacityInput,opacityNumber,root.querySelector('#lab-opacity-value'));
  const isPercent=()=>slug.includes('quality')||slug.includes('brightness')||slug.includes('contrast')||slug.includes('saturation')||slug.includes('scale-')||slug==='image-size';
  const syncAmount=()=>{const suffix=isPercent()?'%':'';amountValue.textContent=amountInput.value+suffix;if(amountNumber)amountNumber.value=amountInput.value;if(amountUnit)amountUnit.textContent=suffix;};
  amountInput.addEventListener('input',syncAmount);
  amountNumber?.addEventListener('input',()=>{if(amountNumber.value!==''){const n=Math.min(Number(amountInput.max),Math.max(Number(amountInput.min),Number(amountNumber.value)));amountInput.value=String(n);syncAmount();}});
  amountNumber?.addEventListener('change',()=>{const n=Math.min(Number(amountInput.max),Math.max(Number(amountInput.min),Number(amountNumber.value)||0));amountNumber.value=String(n);amountInput.value=String(n);syncAmount();});
  const formatSelect=root.querySelector('#lab-format');
  // 切换模式时不重载页面：只刷新参数区与强度默认值，已上传的图片保留。
  const applySlug = () => {
    const m = computeSettings(slug);
    root.querySelectorAll('[data-setting]').forEach(el => { el.hidden = !m[el.dataset.setting]; });
    if (slug.includes('brightness')) amountLabel.textContent='亮度';
    else if (slug.includes('contrast')) amountLabel.textContent='对比度';
    else if (slug.includes('saturation')) amountLabel.textContent='饱和度';
    else if (slug.includes('quality')) amountLabel.textContent='导出质量';
    else if (slug.includes('scale-')) amountLabel.textContent='缩放百分比';
    else if (slug.includes('watermark')) amountLabel.textContent='水印字号';
    else if (slug.includes('corner-mark')) amountLabel.textContent='水印字号';
    else if (slug.includes('grayscale')) amountLabel.textContent='灰度级数';
    else if (slug.includes('sepia')) amountLabel.textContent='棕褐色强度';
    else amountLabel.textContent='处理强度';
    amountInput.min='0'; amountInput.max='200'; amountInput.value='100';
    if(slug.includes('scale-down')) { amountInput.value='50'; amountInput.min='1'; amountInput.max='100'; }
    else if(slug.includes('scale-up')) { amountInput.value='150'; amountInput.min='100'; amountInput.max='800'; }
    else if(slug.includes('sepia')) { amountInput.value='100'; amountInput.max='100'; }
    else if(slug.includes('blur')) { amountInput.value='8'; amountInput.max='40'; }
    else if(slug.includes('pixel')) { amountInput.value='12'; amountInput.max='80'; }
    else if(slug.includes('sharpen')) { amountInput.value='65'; amountInput.max='200'; }
    else if(slug.includes('brightness')||slug.includes('contrast')||slug.includes('saturation')) { amountInput.value='100'; amountInput.max='200'; }
    else if(slug.includes('quality')) { amountInput.value='82'; amountInput.max='100'; }
    if(slug==='image-watermark-tile'||slug.includes('corner-mark')){amountInput.min='12';amountInput.max='160';amountInput.value='52';}
    if(amountNumber){amountNumber.min=amountInput.min;amountNumber.max=amountInput.max;}
    if(slug.includes('quality')&&formatSelect)formatSelect.value='image/jpeg';
    if(slug.includes('round')) root.querySelector('#lab-radius-label').textContent='圆角半径（px）';
    syncAmount();syncGroupedSettings();
  };
  if(slug.includes('round') && root.querySelector('#lab-radius').value==='40')root.querySelector('#lab-radius').value='80';
  if(slug==='image-watermark-tile'){root.querySelector('#lab-color').value='#172033';root.querySelector('#lab-text').value='请勿盗用';}
  applySlug();
  window.addEventListener('lab-mode-change', e => { if (typeof e.detail === 'string' && e.detail) { slug = e.detail; root.dataset.imageSlug = slug; applySlug(); } });
  const setFiles = files => {
    const incoming=[...files].filter(f=>f.type.startsWith('image/'));
    const oversized=incoming.filter(f=>f.size>25*1024*1024);
    selectedFiles=incoming.filter(f=>f.size<=25*1024*1024).slice(0,100);
    const dt=new DataTransfer(); selectedFiles.forEach(f=>dt.items.add(f)); filesInput.files=dt.files;
    fileList.innerHTML='';
    if(!selectedFiles.length){fileList.innerHTML='<span class="image-empty">尚未添加图片</span>';return;}
    sourceDimensions=null;
    selectedFiles.forEach((f,i)=>{const row=document.createElement('div');row.className='image-file-row';const name=document.createElement('span');name.textContent=f.name;const size=document.createElement('small');size.textContent=(f.size/1024/1024).toFixed(2)+' MB · 读取尺寸…';row.append(name,size);fileList.appendChild(row);load(f).then(img=>{size.textContent=img.naturalWidth+' × '+img.naturalHeight+' px · '+(f.size/1024/1024).toFixed(2)+' MB';if(i===0){sourceDimensions={width:img.naturalWidth,height:img.naturalHeight};if(slug==='image-size'&&sizeMode?.value==='resize'){widthField.value=img.naturalWidth;heightField.value=img.naturalHeight;}}}).catch(()=>{size.textContent='无法读取尺寸';});});
    say('已添加 '+selectedFiles.length+' 张图片'+(oversized.length?'；已跳过 '+oversized.length+' 张超过 25 MB 的文件':''));countLabel.textContent=selectedFiles.length+' 张待处理';
    if(sourceInfo)sourceInfo.textContent='已为 '+selectedFiles.length+' 张图片分别检测尺寸与文件大小；处理时按每张原图独立计算。';
  };
  dropzone.addEventListener('dragover',e=>{e.preventDefault();dropzone.classList.add('is-dragging');});
  dropzone.addEventListener('dragleave',()=>dropzone.classList.remove('is-dragging'));
  dropzone.addEventListener('drop',e=>{e.preventDefault();dropzone.classList.remove('is-dragging');setFiles(e.dataTransfer.files);});
  filesInput.addEventListener('change',()=>setFiles(filesInput.files));
  const val = id => root.querySelector('#' + id).value;
  const num = id => Math.max(0, Number(val(id)) || 0);
  // 水印字体风格 → canvas 字体：宋体/黑体/楷体各带系统回退，斜体在字体族前加 italic。
  const watermarkFont = () => {
    const style = val('lab-font') || 'default';
    if (style === 'songti') return '"Songti SC","SimSun",serif';
    if (style === 'heiti') return '"Heiti SC","Microsoft YaHei",sans-serif';
    if (style === 'kaiti') return '"Kaiti SC","KaiTi",cursive';
    if (style === 'italic') return 'italic sans-serif';
    return 'sans-serif';
  };
  const say = s => status.textContent = s;
  const load = file => new Promise((resolve,reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('无法读取图片：' + file.name)); };
    img.src = url;
  });
  let syncingDimensions=false;
  let sourceDimensions=null;
  const sourceInfo=root.querySelector('#lab-source-info');
  const widthField=root.querySelector('#lab-width'), heightField=root.querySelector('#lab-height');
  const cropX=root.querySelector('#lab-crop-x'), cropY=root.querySelector('#lab-crop-y');
  const cropW=root.querySelector('#lab-crop-width'), cropH=root.querySelector('#lab-crop-height');
  const ratioLocked=()=>root.querySelector('#lab-ratio-lock')?.checked!==false;
  sizeMode?.addEventListener('change',()=>{if(sizeMode.value==='crop'){widthField.value='';heightField.value='';}else if(sizeMode.value==='resize'&&sourceDimensions){widthField.value=sourceDimensions.width;heightField.value=sourceDimensions.height;}});
  const fitMode=()=>root.querySelector('#lab-fit-mode')?.value||'contain';
  // Width and height are shared target dimensions; every source image keeps its own aspect ratio independently.
    const blobOf = (c, type='image/png', quality=.92) => new Promise((resolve,reject) => {
    const done=blob=>blob?resolve(blob):reject(new Error('浏览器无法导出图片，请尝试 PNG 或降低图片尺寸'));
    if(type!=='image/jpeg'){c.toBlob(done,type,quality);return;}
    const flat=document.createElement('canvas');flat.width=c.width;flat.height=c.height;
    const fx=flat.getContext('2d');fx.fillStyle='#fff';fx.fillRect(0,0,flat.width,flat.height);fx.drawImage(c,0,0);
    flat.toBlob(done,'image/jpeg',quality);
  });
  const exportQuality=()=>slug.includes('quality')?Math.min(1,Math.max(.05,num('lab-amount')/100)):.92;
  const mime = () => { if(slug.includes('png-to-jpg')) return 'image/jpeg'; if(slug.includes('jpg-to-webp')) return 'image/webp'; return val('lab-format'); };
  const ext = t => ({'image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[t] || 'png');
  const downloadBlob = (blob,name) => { const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500); };
  const drawRounded = (c, radius) => {
    const x=c.getContext('2d'),w=c.width,h=c.height,r=Math.max(0,Math.min(Number(radius)||0,w/2,h/2));
    const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;tmp.getContext('2d').drawImage(c,0,0);
    x.clearRect(0,0,w,h);
    if(r<=0){x.drawImage(tmp,0,0);return;}
    x.save();x.beginPath();x.moveTo(r,0);x.lineTo(w-r,0);x.quadraticCurveTo(w,0,w,r);x.lineTo(w,h-r);x.quadraticCurveTo(w,h,w-r,h);x.lineTo(r,h);x.quadraticCurveTo(0,h,0,h-r);x.lineTo(0,r);x.quadraticCurveTo(0,0,r,0);x.closePath();x.clip();x.drawImage(tmp,0,0);x.restore();
  };
  async function process(file) {
    const img=await load(file), max=16000000;
    let w=img.naturalWidth,h=img.naturalHeight;
    if(w*h>max){const k=Math.sqrt(max/(w*h));w=Math.floor(w*k);h=Math.floor(h*k);}
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});
    x.drawImage(img,0,0,w,h);
    let image=x.getImageData(0,0,w,h), d=image.data;
    const amount=num('lab-amount');
    if(slug.includes('crop')||(slug==='image-size'&&val('lab-size-mode')==='crop')){
      // Crop percentages are measured against each source image. Empty output dimensions keep the crop at its natural pixel size.
      const xPercent=Math.max(0,Math.min(99,Number(val('lab-crop-x'))||0));
      const yPercent=Math.max(0,Math.min(99,Number(val('lab-crop-y'))||0));
      const widthPercent=Math.max(1,Math.min(100-xPercent,Number(val('lab-crop-width'))||100));
      const heightPercent=Math.max(1,Math.min(100-yPercent,Number(val('lab-crop-height'))||100));
      const sx=Math.max(0,Math.min(w-1,Math.floor(w*xPercent/100)));
      const sy=Math.max(0,Math.min(h-1,Math.floor(h*yPercent/100)));
      const ex=Math.max(sx+1,Math.min(w,Math.round(w*(xPercent+widthPercent)/100)));
      const ey=Math.max(sy+1,Math.min(h,Math.round(h*(yPercent+heightPercent)/100)));
      const sw=ex-sx, sh=ey-sy;
      const requestedW=Math.floor(Number(val('lab-width'))||0), requestedH=Math.floor(Number(val('lab-height'))||0);
      let targetW=Math.max(1,Math.min(8192,requestedW||sw)), targetH=Math.max(1,Math.min(8192,requestedH||sh));
      if(ratioLocked()){
        const cropRatio=sw/sh;
        if(requestedW>0&&requestedH>0){const fit=Math.min(requestedW/sw,requestedH/sh,8192/sw,8192/sh);targetW=Math.max(1,Math.round(sw*fit));targetH=Math.max(1,Math.round(sh*fit));}
        else if(requestedW>0){targetW=Math.min(8192,requestedW);targetH=Math.max(1,Math.min(8192,Math.round(targetW/cropRatio)));}
        else if(requestedH>0){targetH=Math.min(8192,requestedH);targetW=Math.max(1,Math.min(8192,Math.round(targetH*cropRatio)));}
        else {targetW=sw;targetH=sh;}
      }
      const out=document.createElement('canvas');out.width=targetW;out.height=targetH;
      const ox=out.getContext('2d');ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';
      ox.drawImage(c,sx,sy,sw,sh,0,0,targetW,targetH);
      return {canvas:out,name:file.name};
    }
    if(slug.includes('grayscale')) {
      const mode=val('lab-mode'), weights=mode==='601'?[.299,.587,.114]:mode==='average'?[1/3,1/3,1/3]:[.2126,.7152,.0722];
      for(let i=0;i<d.length;i+=4){const g=d[i]*weights[0]+d[i+1]*weights[1]+d[i+2]*weights[2];const v=amount>0?Math.round(g/(256/Math.max(2,amount))* (256/Math.max(2,amount))):g;d[i]=d[i+1]=d[i+2]=v;}
    } else if(slug.includes('sharpen')) {
      const src=new Uint8ClampedArray(d), kernel=[0,-1,0,-1,5,-1,0,-1,0], strength=Math.max(0,amount)/100;
      for(let y=1;y<h-1;y++)for(let xx=1;xx<w-1;xx++)for(let ch=0;ch<3;ch++){let sum=0,k=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)sum+=src[((y+dy)*w+xx+dx)*4+ch]*kernel[k++];const i=(y*w+xx)*4+ch,original=src[i],filtered=sum;d[i]=Math.max(0,Math.min(255,original+(filtered-original)*strength));}
    } else if(slug.includes('blur')) {
      const radius=Math.max(.5,Math.min(40,amount)),blurred=document.createElement('canvas');blurred.width=w;blurred.height=h;const bx=blurred.getContext('2d');bx.filter='blur('+radius+'px)';bx.drawImage(c,0,0);x.clearRect(0,0,w,h);x.drawImage(blurred,0,0);image=x.getImageData(0,0,w,h);d=image.data;
    } else if(slug.includes('pixel')) {
      const small=document.createElement('canvas');small.width=Math.max(1,Math.round(w/Math.max(2,amount/2)));small.height=Math.max(1,Math.round(h/Math.max(2,amount/2)));small.getContext('2d').drawImage(c,0,0,small.width,small.height);x.clearRect(0,0,w,h);x.imageSmoothingEnabled=false;x.drawImage(small,0,0,w,h);image=x.getImageData(0,0,w,h);d=image.data;
    } else if(slug.includes('brightness')) {
      const offset=(amount-100)*1.8;for(let i=0;i<d.length;i+=4){for(let ch=0;ch<3;ch++)d[i+ch]=Math.max(0,Math.min(255,d[i+ch]+offset));}
    } else if(slug.includes('round')) {
      x.putImageData(image,0,0);drawRounded(c,num('lab-radius'));
      // Return the rounded canvas directly; the common putImageData below would
      // restore the original opaque corner pixels and erase the transparent clipping.
      return {canvas:c,name:file.name};
    } else if(slug==='image-watermark-tile') {
      x.putImageData(image,0,0);
      const text=val('lab-text')||'©',fontSize=Math.max(12,Math.min(160,amount));
      const stepX=Math.max(100,fontSize*3.6),stepY=Math.max(68,fontSize*2.35);
      x.save();x.globalAlpha=Math.max(0,Math.min(100,num('lab-opacity')))/100;x.fillStyle=val('lab-color')||'#172033';x.strokeStyle='rgba(255,255,255,.72)';x.lineWidth=Math.max(1.5,fontSize*.055);x.lineJoin='round';x.font='800 '+fontSize+'px '+watermarkFont();x.textAlign='center';x.textBaseline='middle';
      for(let row=-3;row<Math.ceil(h/stepY)+4;row++)for(let col=-3;col<Math.ceil(w/stepX)+4;col++){
        const px=col*stepX+(row%2?stepX/2:0),py=row*stepY;
        x.save();x.translate(px,py);x.rotate(-Math.PI/6);x.strokeText(text,0,0);x.fillText(text,0,0);x.restore();
      }
      x.restore();
      // Return the composited canvas directly. The common putImageData below
      // would otherwise overwrite the watermark with the original pixel buffer.
      return {canvas:c,name:file.name};
    } else if(slug.includes('corner-mark')) {
      // 角落水印：与图片编辑一致，右下角单行文字，白字加深色描边，字号由滑块调节，上限为画布宽度的四分之一。
      x.putImageData(image,0,0);
      const text=val('lab-text')||'©';
      const cap=Math.floor(w/4),size=cap<12?Math.max(1,cap):Math.max(12,Math.min(160,amount,cap));
      x.save();x.font='600 '+size+'px '+watermarkFont();x.textAlign='right';x.textBaseline='bottom';x.lineWidth=Math.max(2,size/8);x.strokeStyle='rgba(0,0,0,.55)';x.fillStyle='rgba(255,255,255,.9)';x.strokeText(text,w-size,h-size);x.fillText(text,w-size,h-size);x.restore();
      // Return the composited canvas directly; the common putImageData below would otherwise overwrite the watermark.
      return {canvas:c,name:file.name};
    } else if(slug.includes('scale-up')||slug.includes('scale-down')||(slug==='image-size'&&['scale-up','scale-down'].includes(val('lab-size-mode')))) {
      const percent=Math.max(1,Math.min(800,num('lab-amount')||100))/100;
      const down=slug.includes('scale-down')||(slug==='image-size'&&val('lab-size-mode')==='scale-down');const requested=down?Math.min(1,percent):Math.max(1,percent),factor=Math.min(requested,8192/w,8192/h);
      const out=document.createElement('canvas');out.width=Math.max(1,Math.round(w*factor));out.height=Math.max(1,Math.round(h*factor));out.getContext('2d').drawImage(c,0,0,out.width,out.height);return {canvas:out,name:file.name};
    } else if(slug.includes('resize')||slug.includes('icon')||(slug==='image-size'&&val('lab-size-mode')==='resize')) {
      const requestedW=Math.floor(Number(val('lab-width'))||0),requestedH=Math.floor(Number(val('lab-height'))||0);
      let targetW,targetH;
      if(requestedW>0&&requestedH>0){targetW=Math.min(8192,requestedW);targetH=Math.min(8192,requestedH);}
      else if(requestedW>0){targetW=Math.min(8192,requestedW);targetH=Math.max(1,Math.min(8192,Math.round(targetW*h/w)));}
      else if(requestedH>0){targetH=Math.min(8192,requestedH);targetW=Math.max(1,Math.min(8192,Math.round(targetH*w/h)));}
      else {targetW=w;targetH=h;}
      const mode=fitMode(),out=document.createElement('canvas');out.width=targetW;out.height=targetH;const ox=out.getContext('2d');ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';
      if(!ratioLocked()||mode==='stretch')ox.drawImage(c,0,0,targetW,targetH);
      else if(mode==='cover'){const scale=Math.max(targetW/w,targetH/h),sw=w,sh=h,sx=(w-targetW/scale)/2,sy=(h-targetH/scale)/2;ox.drawImage(c,sx,sy,targetW/scale,targetH/scale,0,0,targetW,targetH);}
      else {const scale=Math.min(targetW/w,targetH/h),dw=w*scale,dh=h*scale;ox.drawImage(c,(targetW-dw)/2,(targetH-dh)/2,dw,dh);}
      return {canvas:out,name:file.name};
    } else if(slug.includes('sepia')) {
      const strength=Math.min(100,amount)/100;
      for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],sr=.393*r+.769*g+.189*b,sg=.349*r+.686*g+.168*b,sb=.272*r+.534*g+.131*b;d[i]=r+(sr-r)*strength;d[i+1]=g+(sg-g)*strength;d[i+2]=b+(sb-b)*strength;}
    } else if(slug.includes('contrast')) {
      const delta=(amount-100)*1.2,factor=(259*(delta+255))/(255*(259-delta));for(let i=0;i<d.length;i+=4)for(let ch=0;ch<3;ch++)d[i+ch]=Math.max(0,Math.min(255,factor*(d[i+ch]-128)+128));
    } else if(slug.includes('saturation')) {
      const filtered=document.createElement('canvas');filtered.width=w;filtered.height=h;const fx=filtered.getContext('2d');fx.filter='saturate('+Math.max(0,amount)/100+')';fx.drawImage(c,0,0);image=fx.getImageData(0,0,w,h);d=image.data;
    } else if(slug.includes('horizontal-flip')||(slug==='image-transform'&&val('lab-transform-mode')==='horizontal')) {
      const out=document.createElement('canvas');out.width=w;out.height=h;const ox=out.getContext('2d');ox.translate(w,0);ox.scale(-1,1);ox.drawImage(c,0,0);return {canvas:out,name:file.name};
    } else if(slug.includes('vertical-flip')||(slug==='image-transform'&&val('lab-transform-mode')==='vertical')) {
      const out=document.createElement('canvas');out.width=w;out.height=h;const ox=out.getContext('2d');ox.translate(0,h);ox.scale(1,-1);ox.drawImage(c,0,0);return {canvas:out,name:file.name};
    } else if(slug.includes('rotate')||(slug==='image-transform'&&val('lab-transform-mode')==='rotate')) {
      const degrees=((Number(val('lab-angle'))||0)%360+360)%360,angle=degrees*Math.PI/180;
      const snap=n=>Math.abs(n)<1e-10?0:Math.abs(1-n)<1e-10?1:n;
      const cos=snap(Math.abs(Math.cos(angle))),sin=snap(Math.abs(Math.sin(angle)));
      const boundsW=Math.ceil(w*cos+h*sin),boundsH=Math.ceil(h*cos+w*sin);
      const scale=Math.min(1,8192/boundsW,8192/boundsH);
      const out=document.createElement('canvas');out.width=Math.max(1,Math.ceil(boundsW*scale));out.height=Math.max(1,Math.ceil(boundsH*scale));
      const ox=out.getContext('2d');ox.translate(out.width/2,out.height/2);ox.scale(scale,scale);ox.rotate(angle);ox.drawImage(c,-w/2,-h/2);return {canvas:out,name:file.name};
    } else if(slug.includes('quality')) {
      // JPEG/WebP quality is applied during export.
    }
    x.putImageData(image,0,0);
    return {canvas:c,name:file.name};
  }
  root.querySelector('#lab-process').addEventListener('click',async()=>{
    const files=[...(filesInput.files||[])];if(!files.length){say('请先选择图片文件');return;}
    if(files.length>100){say('一次最多处理 100 张图片');return;}
    outputs=[];preview.innerHTML='';download.disabled=true;countLabel.textContent='处理中…';say('正在处理 '+files.length+' 张图片，请稍候…');
    let failed=0;const totalBytes=files.reduce((n,f)=>n+f.size,0);
    for(let i=0;i<files.length;i++){const file=files[i];try{const result=await process(file);outputs.push({canvas:result.canvas,name:result.name});const card=document.createElement('article');card.className='image-result-card';const thumb=document.createElement('canvas');const thumbScale=Math.min(1,640/result.canvas.width,480/result.canvas.height);thumb.width=Math.max(1,Math.round(result.canvas.width*thumbScale));thumb.height=Math.max(1,Math.round(result.canvas.height*thumbScale));const thumbCtx=thumb.getContext('2d');thumbCtx.imageSmoothingEnabled=true;thumbCtx.imageSmoothingQuality='high';thumbCtx.drawImage(result.canvas,0,0,thumb.width,thumb.height);const thumbImage=document.createElement('img');thumbImage.className='image-result-thumb';thumbImage.alt='处理结果缩略图：'+file.name;thumbImage.loading='lazy';thumbImage.src=thumb.toDataURL('image/png');const meta=document.createElement('div');meta.className='image-result-meta';const title=document.createElement('strong');title.textContent=file.name;const dims=document.createElement('small');dims.textContent=result.canvas.width+' × '+result.canvas.height+' px · 原图 '+(file.size/1024/1024).toFixed(2)+' MB';const btn=document.createElement('button');btn.type='button';btn.className='secondary-button';btn.textContent='下载';btn.addEventListener('click',async()=>{const type=mime(),blob=await blobOf(result.canvas,type,exportQuality());if(blob)downloadBlob(blob,result.name.replace(/\.[^.]+$/,'')+'.'+ext(type));});meta.append(title,dims,btn);card.append(thumbImage,meta);preview.appendChild(card);say('处理进度 '+(i+1)+' / '+files.length+' 张');}catch(e){failed++;if(failed<=3)say('处理遇到问题：'+(e?.message||String(e)));}}
    if(outputs.length){download.disabled=false;countLabel.textContent=outputs.length+' 张已完成';say('处理完成：成功 '+outputs.length+' 张'+(failed?'，失败 '+failed+' 张':'')+'；输入总计 '+(totalBytes/1024/1024).toFixed(2)+' MB。可逐张下载。');}
    else {countLabel.textContent='没有可预览的结果';say('处理失败，请确认文件格式受浏览器支持。');}
  });
  root.querySelector('#lab-download').addEventListener('click',async()=>{
    if(!outputs.length)return;const type=mime(),item=outputs[0];
    const blob=await blobOf(item.canvas,type,exportQuality());
    if(blob)downloadBlob(blob,item.name.replace(/\.[^.]+$/,'')+'.'+ext(type));
    say('已下载第一张结果。其余图片请点击对应结果记录中的“下载”。');
  });
  root.querySelector('#lab-reset').addEventListener('click',()=>{filesInput.value='';selectedFiles=[];fileList.innerHTML='<span class="image-empty">尚未添加图片</span>';preview.innerHTML='<div class="image-preview-placeholder"><strong>暂无处理结果</strong><small>处理完成后显示文件信息和下载入口，不加载大图预览</small></div>';outputs=[];download.disabled=true;countLabel.textContent='等待导入图片';say('已重置。请选择图片开始。');});
}
