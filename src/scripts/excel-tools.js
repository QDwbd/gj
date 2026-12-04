import ExcelJS from 'exceljs';

const root=document.querySelector('#excel-workbench');
if(root){
  const op=root.dataset.excelOperation;
  const status=document.querySelector('#excel-status');
  const setStatus=message=>{status.textContent=message;};

  const dirInput=document.querySelector('#excel-direction');
  const dirPanels=[...document.querySelectorAll('[data-excel-panel]')];
  if(dirInput&&dirPanels.length){
    const setDir=dir=>{
      dirInput.value=dir;
      dirPanels.forEach(p=>{p.hidden=p.dataset.excelPanel!==dir;});
      document.querySelectorAll('[data-excel-dir]').forEach(b=>b.classList.toggle('is-active',b.dataset.excelDir===dir));
    };
    document.querySelectorAll('[data-excel-dir]').forEach(b=>b.addEventListener('click',()=>setDir(b.dataset.excelDir)));
  }
  const fileInput=document.querySelector('#excel-file');
  const sheetSelect=document.querySelector('#excel-sheet');
  const result=document.querySelector('#excel-result');
  let workbook=null;
  const cellValue=cell=>{
    const value=cell.value;
    if(value===null||value===undefined)return null;
    if(value instanceof Date)return value.toISOString();
    if(typeof value==='object'){
      if('result' in value)return value.result??null;
      if(Array.isArray(value.richText))return value.richText.map(x=>x.text||'').join('');
      if('text' in value)return value.text;
      return JSON.stringify(value);
    }
    return value;
  };
  const getRows=ws=>{
    const maxCol=ws.columnCount;
    if(!ws.rowCount||!maxCol)return {headers:[],rows:[]};
    const headerRow=ws.getRow(1);
    const used=new Map();
    const headers=[];
    for(let col=1;col<=maxCol;col++){
      const raw=cellValue(headerRow.getCell(col));
      let name=String(raw??'').trim()||'column_'+col;
      const base=name;let suffix=2;
      while(used.has(name))name=base+'_'+suffix++;
      used.set(name,true);headers.push(name);
    }
    const rows=[];
    for(let r=2;r<=ws.rowCount;r++){
      const row=ws.getRow(r),item={};let nonempty=false;
      headers.forEach((key,i)=>{const val=cellValue(row.getCell(i+1));item[key]=val;if(val!==null&&val!=='')nonempty=true;});
      if(nonempty)rows.push(item);
    }
    return {headers,rows};
  };
  const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const parseCsv=(text,delimiter)=>{
    const rows=[];let row=[],field='',inQuotes=false;
    const pushField=()=>{row.push(field);field='';};
    const pushRow=()=>{pushField();if(row.some(cell=>cell.trim()!==''))rows.push(row);row=[];};
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      if(inQuotes){
        if(ch==='"'){if(text[i+1]==='"'){field+='"';i++;}else inQuotes=false;}
        else field+=ch;
      }else if(ch==='"'&&field===''){inQuotes=true;}
      else if(ch===delimiter){pushField();}
      else if(ch==='\r'){if(text[i+1]==='\n')i++;pushRow();}
      else if(ch==='\n'){pushRow();}
      else field+=ch;
    }
    if(field!==''||row.length)pushRow();
    return rows;
  };

  const csvEscape=value=>{
    const s=value===null||value===undefined?'':String(value);
    return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
  };
  const toCsv=(headers,rows)=>[headers,...rows.map(row=>headers.map(h=>row[h]))].map(line=>line.map(csvEscape).join(',')).join('\r\n');
  if(op==='excel-to-html'||op==='json-excel-codec'||op==='csv-excel-codec'){
    fileInput.addEventListener('change',async()=>{
      workbook=null;sheetSelect.replaceChildren();result.value='';
      const file=fileInput.files&&fileInput.files[0];if(!file)return;
      if(!/\.xlsx$/i.test(file.name)){setStatus('目前只支持 .xlsx 格式（不支持旧版 .xls）');return;}
      if(file.size>50*1024*1024){setStatus('文件不能超过 50 MB');return;}
      try{
        workbook=new ExcelJS.Workbook();
        await workbook.xlsx.load(await file.arrayBuffer());
        workbook.worksheets.forEach((ws,i)=>{const option=document.createElement('option');option.value=ws.name;option.textContent=ws.name||('Sheet '+(i+1));sheetSelect.appendChild(option);});
        setStatus('已读取 '+workbook.worksheets.length+' 个工作表；请选择工作表后转换。');
      }catch(e){workbook=null;setStatus('读取失败：文件可能损坏、受密码保护或不是有效的 XLSX 工作簿。');}
    });
    document.querySelector('#excel-convert').addEventListener('click',()=>{
      if(!workbook){setStatus('请先选择 XLSX 文件');return;}
      const ws=workbook.getWorksheet(sheetSelect.value);
      if(!ws){setStatus('请先选择工作表');return;}
      try{
        const {headers,rows}=getRows(ws);
        if(op==='json-excel-codec')result.value=JSON.stringify(rows,null,2);
        else if(op==='csv-excel-codec')result.value=toCsv(headers,rows);
        else result.value='<table>\n<thead><tr>'+headers.map(h=>'<th>'+escapeHtml(h)+'</th>').join('')+'</tr></thead>\n<tbody>\n'+rows.map(row=>'<tr>'+headers.map(h=>'<td>'+escapeHtml(row[h] instanceof Object?JSON.stringify(row[h]):row[h])+'</td>').join('')+'</tr>').join('\n')+'\n</tbody>\n</table>';
        setStatus('转换完成：'+rows.length+' 行、'+headers.length+' 列。');
      }catch(e){result.value='';setStatus('转换失败：'+(e?.message||String(e)));}
    });
    const fallbackCopy = text => { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.top='0'; ta.style.left='0'; ta.style.width='2em'; ta.style.height='2em'; ta.style.padding='0'; ta.style.border='none'; ta.style.outline='none'; ta.style.boxShadow='none'; ta.style.background='transparent'; ta.style.opacity='0'; document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, ta.value.length); } catch (e) {} let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); return ok; };
    document.querySelector('#excel-copy').addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(result.value);setStatus('已复制结果');}
      catch{if(fallbackCopy(result.value)){setStatus('已复制结果');}else{result.select();setStatus('请手动复制结果');}}
    });
  }
  if(op==='csv-excel-codec'){
    document.querySelector('#excel-download').addEventListener('click',()=>{
      if(!result.value){setStatus('没有可下载的 CSV 结果，请先转换');return;}
      const blob=new Blob(['\uFEFF'+result.value],{type:'application/octet-stream'});
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      const src=fileInput.files&&fileInput.files[0]?fileInput.files[0].name:'export.xlsx';
      a.href=url;a.download=src.replace(/\.xlsx$/i,'')+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove();},1200);
      setStatus('已下载 CSV 文件');
    });
  }
  if(op==='json-excel-codec'){
    const jsonInput=document.querySelector('#excel-json');
    const sheetNameInput=document.querySelector('#excel-sheet-name');
    const filenameInput=document.querySelector('#excel-filename');
    const jsonExportBtn=document.querySelector('#excel-export');
    let jsonXlsx=null;
    let jsonTimer=null;
    let jsonGen=0;
    jsonExportBtn.disabled=true;

    const prepareJsonXlsx=async()=>{
      const gen=++jsonGen;
      jsonXlsx=null;jsonExportBtn.disabled=true;
      if(!jsonInput.value.trim())return;
      try{
        const data=JSON.parse(jsonInput.value);
        if(!Array.isArray(data)||!data.length||data.some(row=>!row||typeof row!=='object'||Array.isArray(row)))throw Error('请输入非空 JSON 对象数组');
        const keys=[...new Set(data.flatMap(row=>Object.keys(row)))];
        if(!keys.length)throw Error('对象数组中没有可导出的字段');
        if(data.length>100000)throw Error('最多导出 100000 行');
        const name=(sheetNameInput.value||'Sheet1').trim().slice(0,31)||'Sheet1';
        const book=new ExcelJS.Workbook();
        const ws=book.addWorksheet(name);
        ws.columns=keys.map(key=>({header:key,key,width:Math.min(40,Math.max(12,key.length+2))}));
        ws.addRows(data);
        ws.getRow(1).font={bold:true};
        ws.views=[{state:'frozen',ySplit:1}];
        const bytes=await book.xlsx.writeBuffer();
        if(gen!==jsonGen)return;
        jsonXlsx={blob:new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),rows:data.length,cols:keys.length};
        jsonExportBtn.disabled=false;
        setStatus('已生成 XLSX：'+data.length+' 行、'+keys.length+' 列，点击“下载 XLSX”保存。');
      }catch(e){if(gen!==jsonGen)return;jsonXlsx=null;jsonExportBtn.disabled=true;setStatus('导出失败：'+(e?.message||String(e)));}
    };
    const scheduleJsonPrepare=()=>{clearTimeout(jsonTimer);jsonTimer=setTimeout(prepareJsonXlsx,400);};
    jsonInput.addEventListener('input',scheduleJsonPrepare);
    sheetNameInput.addEventListener('input',()=>{if(jsonInput.value.trim())scheduleJsonPrepare();});
    jsonExportBtn.addEventListener('click',()=>{
      if(!jsonXlsx){setStatus('请先输入有效的 JSON 对象数组');return;}
      const url=URL.createObjectURL(jsonXlsx.blob),a=document.createElement('a');
      a.href=url;a.download=(filenameInput.value.trim()||'export').replace(/\.xlsx$/i,'')+'.xlsx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove();},1200);
      setStatus('导出成功：'+jsonXlsx.rows+' 行、'+jsonXlsx.cols+' 列。');
    });
  }
  if(op==='csv-excel-codec'){
    const csvFile=document.querySelector('#csv-file');
    const delimiterSelect=document.querySelector('#csv-delimiter');
    const hasHeaderBox=document.querySelector('#csv-has-header');
    const delimiters={',':',',';':';','tab':'\t','|':'|'};
    const csvExportBtn=document.querySelector('#csv-export');
    let csvXlsx=null;
    let csvGen=0;
    csvExportBtn.disabled=true;

    const prepareCsvXlsx=async()=>{
      const gen=++csvGen;
      csvXlsx=null;csvExportBtn.disabled=true;
      const file=csvFile.files&&csvFile.files[0];
      if(!file){setStatus('请选择 CSV 文件开始。');return;}
      if(!/\.csv$/i.test(file.name)){setStatus('目前只支持 .csv 格式文件');return;}
      if(file.size>20*1024*1024){setStatus('文件不能超过 20 MB');return;}
      try{
        const text=(await file.text()).replace(/^\uFEFF/,'');
        const delimiter=delimiters[delimiterSelect.value]||',';
        const parsed=parseCsv(text,delimiter);
        if(!parsed.length)throw Error('CSV 文件为空或没有有效数据行');
        let colCount=0;
        for(const r of parsed)if(r.length>colCount)colCount=r.length;
        const hasHeader=hasHeaderBox.checked;
        const headerRow=hasHeader?parsed[0]:null;
        const dataRows=hasHeader?parsed.slice(1):parsed;
        if(!dataRows.length)throw Error('CSV 只有表头，没有数据行');
        if(dataRows.length>100000)throw Error('最多导出 100000 行');
        const keys=Array.from({length:colCount},(_,i)=>hasHeader?(String(headerRow[i]??'').trim()||'column_'+(i+1)):'column_'+(i+1));
        const used=new Set();
        keys.forEach((key,i)=>{let name=key,suffix=2;while(used.has(name))name=key+'_'+suffix++;used.add(name);keys[i]=name;});
        const widthOf=i=>{
          let max=hasHeader?String(headerRow[i]??'').length:0;
          for(const r of parsed){const len=String(r[i]??'').length;if(len>max)max=len;}
          return Math.min(40,Math.max(12,max+2));
        };
        const book=new ExcelJS.Workbook();
        const ws=book.addWorksheet('Sheet1');
        ws.columns=keys.map((key,i)=>hasHeader?{header:key,key,width:widthOf(i)}:{key,width:widthOf(i)});
        ws.addRows(dataRows.map(r=>{const obj={};keys.forEach((key,i)=>{obj[key]=r[i]??'';});return obj;}));
        if(hasHeader){ws.getRow(1).font={bold:true};ws.views=[{state:'frozen',ySplit:1}];}
        const bytes=await book.xlsx.writeBuffer();
        if(gen!==csvGen)return;
        csvXlsx={blob:new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),rows:dataRows.length,cols:colCount};
        csvExportBtn.disabled=false;
        setStatus('已生成 XLSX：'+dataRows.length+' 行、'+colCount+' 列，点击“下载 XLSX”保存。');
      }catch(e){if(gen!==csvGen)return;csvXlsx=null;csvExportBtn.disabled=true;setStatus('导出失败：'+(e?.message||String(e)));}
    };
    csvFile.addEventListener('change',()=>{prepareCsvXlsx();});
    delimiterSelect.addEventListener('change',()=>{if(csvFile.files&&csvFile.files[0])prepareCsvXlsx();});
    hasHeaderBox.addEventListener('change',()=>{if(csvFile.files&&csvFile.files[0])prepareCsvXlsx();});
    csvExportBtn.addEventListener('click',()=>{
      const file=csvFile.files&&csvFile.files[0];
      if(!csvXlsx||!file){setStatus('请先选择 CSV 文件');return;}
      const url=URL.createObjectURL(csvXlsx.blob),a=document.createElement('a');
      a.href=url;a.download=file.name.replace(/\.csv$/i,'')+'.xlsx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove();},1200);
      setStatus('导出成功：'+csvXlsx.rows+' 行、'+csvXlsx.cols+' 列。');
    });
  }
}
