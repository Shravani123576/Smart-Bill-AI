const cdn='https://cdn.jsdelivr.net/npm/';
const tessVersion='tesseract.js@6.0.1';
function loadScript(src) {
 return new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=src;s.async=true;s.onload=resolve;s.onerror=()=>reject(new Error('Document reader could not load. You can paste the bill text instead.'));document.head.append(s);
 });
}
async function ocr(inputs,status) {
 if(!window.Tesseract) await loadScript(cdn+tessVersion+'/dist/tesseract.min.js');
 const worker=await window.Tesseract.createWorker('eng',1,{
   workerPath:cdn+tessVersion+'/dist/worker.min.js',
   langPath:'https://tessdata.projectnaptha.com/4.0.0',
   gzip:true,
   logger:m=>{if(m.status==='recognizing text')status('Reading text… '+Math.round(m.progress*100)+'%');},
 });
 try { const texts=[];for(const input of inputs) texts.push((await worker.recognize(input)).data.text); return texts; }
 finally { await worker.terminate(); }
}
function pdfText(items){
 const lines=new Map();
 for(const i of items){if(!i.str?.trim())continue;const k=Math.round(i.transform[5]/3)*3; const row=lines.get(k)||[];row.push(i);lines.set(k,row);}
 return Array.from(lines.entries()).sort((a,b)=>b[0]-a[0]).map(([,r])=>r.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str).join(' ')).join('\n');
}
export async function extract(file,status) {
 if(file.size>10*1024*1024) throw new Error('Choose a bill under 10 MB, or paste its text.');
 if(/\.(png|jpe?g)$/i.test(file.name)) {
   status('Preparing on-device photo reader…');
   return {text:(await ocr([file],status))[0],pageNote:''};
 }
 if(!/\.pdf$/i.test(file.name)) throw new Error('Choose a PDF, JPG or PNG file.');
 status('Reading PDF on this device…');
 const path=cdn+'pdfjs-dist@4.10.38/build/';
 const pdfjs=await import(path+'pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=path+'pdf.worker.min.mjs';
 const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true}).promise;
 const pages=[],scans=[];
 try {
   for(let n=1;n<=Math.min(doc.numPages,3);n++){
      const page=await doc.getPage(n);
      const chunk=pdfText((await page.getTextContent()).items);
      if(chunk.trim().length>=25){pages[n-1]=chunk;continue;}
      const viewport=page.getViewport({scale:Math.min(2,1600/page.getViewport({scale:1}).width)});
      const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
      await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
      scans.push({n:n-1,canvas});
   }
   if(scans.length){status('Preparing to read scanned PDF pages…'); const text=await ocr(scans.map(x=>x.canvas),status);scans.forEach((x,i)=>pages[x.n]=text[i]);}
   return {text:pages.join('\n\n'),pageNote:doc.numPages>3?' Only the first 3 pages were read.':''};
 } finally{await doc.destroy();}
}
