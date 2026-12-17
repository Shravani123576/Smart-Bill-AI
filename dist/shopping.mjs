import {categories,parseReceipt,summarizeReceipt,receiptCategory,receiptSample} from './receipt.mjs';
const $=id=>document.getElementById(id);
const t={
 en:{title:'Shopping receipt breakdown',sample:'ILLUSTRATIVE SAMPLE',total:'Printed receipt total',added:'Calculated total',empty:'No readable items or total. Check the receipt text or try the sample.',missing:'Not found',success:'The reviewed items and adjustments match the printed total.',diff:'Difference from printed total',review:'Check unread lines, taxes and discounts. A difference is not proof that the store overcharged you.',nototal:'No printed total was found. The totals below only cover reviewed items and recognised adjustments.',subtotal:'Items subtotal',charged:'Adjustments, taxes and discounts',spend:'Spending by category',over:'Over your trip budget',under:'Left in your trip budget',equal:'Exactly on your trip budget',estimate:'Based on the calculated total, not a confirmed printed total.',download:'Download summary',negative:'Unmatched negative lines were not counted. Review the receipt text.',item:'Item',category:'Category',price:'Amount (₹)',names:['Pantry','Fruit & vegetables','Dairy & eggs','Snacks & drinks','Household supplies','Personal care','Uncategorised']},
 hi:{title:'खरीदारी की रसीद का हिसाब',sample:'केवल उदाहरण',total:'रसीद में छपी कुल राशि',added:'गणी हुई कुल राशि',empty:'सामान या कुल राशि पढ़ी नहीं जा सकी। टेक्स्ट देखें या नमूना आज़माएँ।',missing:'नहीं मिला',success:'जाँची गई चीज़ों और समायोजनों का जोड़ रसीद की कुल राशि से मिलता है।',diff:'छपी कुल राशि से अंतर',review:'छूटी हुई लाइनें, कर और छूट देखें। अंतर ज़्यादा पैसे लिए जाने का प्रमाण नहीं है।',nototal:'छपी कुल राशि नहीं मिली। नीचे सिर्फ़ जाँची गई चीज़ें और पहचाने गए समायोजन हैं।',subtotal:'सामान का जोड़',charged:'समायोजन, कर और छूट',spend:'श्रेणी के अनुसार खर्च',over:'बजट से ज़्यादा',under:'बजट में बचा',equal:'बिल्कुल बजट में',estimate:'गणी हुई राशि पर आधारित, छपी हुई कुल राशि पर नहीं।',download:'सारांश डाउनलोड करें',negative:'कुछ ऋणात्मक लाइनें नहीं जोड़ी गईं। रसीद देखें।',item:'सामान',category:'श्रेणी',price:'रकम (₹)',names:['किराना','फल और सब्ज़ियाँ','डेयरी और अंडे','स्नैक्स और पेय','घरेलू सामान','व्यक्तिगत देखभाल','बिना श्रेणी']},
 mr:{title:'खरेदीच्या पावतीचा हिशोब',sample:'फक्त उदाहरण',total:'पावतीवरील एकूण रक्कम',added:'मोजलेली एकूण रक्कम',empty:'वस्तू किंवा एकूण रक्कम वाचता आली नाही. मजकूर तपासा किंवा नमुना वापरा.',missing:'सापडले नाही',success:'तपासलेल्या वस्तू आणि समायोजनांची बेरीज पावतीच्या एकूण रकमेशी जुळते.',diff:'छापील रकमेतील फरक',review:'सुटलेल्या ओळी, कर आणि सवलती तपासा. फरक म्हणजे जास्त पैसे घेतल्याचा पुरावा नाही.',nototal:'छापील एकूण रक्कम सापडली नाही. खाली फक्त तपासलेल्या वस्तू आणि ओळखलेली समायोजने आहेत.',subtotal:'वस्तूंची बेरीज',charged:'समायोजन, कर आणि सवलती',spend:'श्रेणीनुसार खर्च',over:'बजेटपेक्षा जास्त',under:'बजेटमधून उरले',equal:'बरोबर बजेटइतका खर्च',estimate:'मोजलेल्या रकमेवर आधारित, छापील रकमेवर नाही.',download:'सारांश डाउनलोड करा',negative:'काही ऋण रकमा जोडलेल्या नाहीत. पावती तपासा.',item:'वस्तू',category:'श्रेणी',price:'रक्कम (₹)',names:['किराणा','फळे आणि भाज्या','दुग्धजन्य पदार्थ आणि अंडी','खाऊ आणि पेये','घरगुती साहित्य','वैयक्तिक स्वच्छता','श्रेणी नाही']}
};
const fmt=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:n%100===0?0:2,maximumFractionDigits:2}).format(n/100);
const el=(tag,value,className)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=value;if(className)node.className=className;return node;};
const locale=()=>$('shop-language').value;
const L=()=>t[locale()]||t.en;
const categoryName=id=>L().names[categories.indexOf(id)]||L().names.at(-1);
let model=null,isSample=false,epoch=0;
function mode(shop){
 $('electric').hidden=shop;$('shopping').hidden=!shop;
 $('mode-electric').setAttribute('aria-pressed',String(!shop));$('mode-shopping').setAttribute('aria-pressed',String(shop));
 if(shop&&location.hash!=='#shopping')history.replaceState(null,'','#shopping');
 if(!shop&&location.hash==='#shopping')history.replaceState(null,'',location.pathname+location.search);
}
$('mode-electric').addEventListener('click',()=>mode(false));
$('mode-shopping').addEventListener('click',()=>mode(true));
if(location.hash==='#shopping')mode(true);
addEventListener('hashchange',()=>mode(location.hash==='#shopping'));
function setStatus(text,error=false){$('shop-status').textContent=text;$('shop-status').className=error?'error':'';}
function report(){
 const dest=$('shop-result');
 $('shop-empty').hidden=!!model;dest.hidden=!model;dest.lang=locale();dest.replaceChildren();
 $('shop-review').hidden=!model;
 if(!model)return;
 const l=L();
 if(isSample)dest.append(el('div',l.sample,'eyebrow'));
 dest.append(el('h2',l.title));
 const s=summarizeReceipt(model);
 if(!model.items.some(x=>x.label.trim())&&model.printed===null){
  dest.append(el('p',l.empty,'checks warn'));return;
 }
 const facts=el('div',undefined,'facts');
 [[l.total,model.printed===null?l.missing:fmt(model.printed)],[l.added,fmt(s.total)]].forEach(([k,v])=>{const f=el('div',undefined,'fact');f.append(el('span',k),el('strong',v));facts.append(f);});dest.append(facts);
 const ok=s.difference===0&&model.items.some(x=>x.label.trim());
 const check=model.printed===null?l.nototal:ok?l.success:l.diff+': '+fmt(s.difference)+'. '+l.review;
 dest.append(el('p',check,ok?'checks':'checks warn'));
 if(model.skipped.length)dest.append(el('p',l.negative,'muted shop-note'));
 const budgetInput=$('shop-budget'), b=budgetInput.valueAsNumber, basis=model.printed??s.total;
 const validBudget=budgetInput.value!==''&&budgetInput.checkValidity()&&Number.isFinite(b);
 let budgetLine='';
 if(validBudget){
  const diff=Math.round(b*100)-basis;
  budgetLine=(diff===0?l.equal:(diff>0?l.under:l.over)+': '+fmt(Math.abs(diff)))+(model.printed===null?' · '+l.estimate:'');
  dest.append(el('p',budgetLine,diff<0?'checks warn':'checks'));
 }
 const entries=Object.entries(s.byCategory).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
 if(entries.length){
  dest.append(el('h3',l.spend,'report-section'));const list=el('ul',undefined,'amounts');
  for(const [k,v] of entries){
   const row=el('li');row.append(el('span',categoryName(k)),el('strong',fmt(v)));
   const bar=el('div',undefined,'track');bar.setAttribute('aria-hidden','true');
   const fill=el('i');fill.style.width=v*100/entries[0][1]+'%';bar.append(fill);row.append(bar);list.append(row);
  }
  dest.append(list);
 }
 const sums=el('div',undefined,'shop-summary-rows');
 const add=(k,v)=>{const row=el('div');row.append(el('span',k),el('strong',fmt(v)));sums.append(row);};
 add(l.subtotal,s.subtotal);
 if(model.adjustments.length){dest.append(el('h3',l.charged,'report-section'));model.adjustments.forEach(x=>add(x.label,x.amount));}
 dest.append(sums);
 const download=el('button',l.download,'textbtn');download.type='button';
 download.addEventListener('click',()=>{
  const lines=[l.title,isSample?l.sample:'',l.total+': '+(model.printed===null?l.missing:fmt(model.printed)),l.added+': '+fmt(s.total),check,budgetLine,'',...entries.map(([k,v])=>categoryName(k)+': '+fmt(v)),...model.adjustments.map(x=>x.label+': '+fmt(x.amount))].filter(Boolean);
  const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='smartbill-shopping-summary.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });dest.append(download);
}
function items(){
 const root=$('shop-items');root.replaceChildren();
 if(!model)return;
 const l=L();
 const head=el('div',undefined,'receipt-row receipt-head');
 [l.item,l.category,l.price,''].forEach(x=>head.append(el('span',x)));root.append(head);
 model.items.forEach((item,i)=>{
  const row=el('div',undefined,'receipt-row');
  const name=el('input');name.value=item.label;name.maxLength=100;name.setAttribute('aria-label',l.item+' '+(i+1));
  const cat=el('select');cat.setAttribute('aria-label',l.category+' '+(i+1));
  for(const c of categories){const option=el('option',categoryName(c));option.value=c;cat.append(option);}
  cat.value=item.category;
  const price=el('input');price.type='number';price.min='0';price.max='10000000';price.step='0.01';price.value=item.amount/100;price.setAttribute('aria-label',l.price+' '+(i+1));
  const remove=el('button','×');remove.type='button';remove.setAttribute('aria-label','Remove item '+(i+1));
  name.addEventListener('change',()=>{let guess=receiptCategory(name.value);if(item.category==='other'&&guess!=='other'){item.category=guess;cat.value=guess;}item.label=name.value.trim();report();});
  cat.addEventListener('change',()=>{item.category=cat.value;report();});
  price.addEventListener('input',()=>{if(price.checkValidity()&&Number.isFinite(price.valueAsNumber)){item.amount=Math.round(price.valueAsNumber*100);report();}});
  price.addEventListener('change',()=>{if(!price.checkValidity()||!Number.isFinite(price.valueAsNumber))price.value=item.amount/100;});
  remove.addEventListener('click',()=>{model.items.splice(i,1);items();report();$('shop-add').focus();});
  row.append(name,cat,price,remove);root.append(row);
 });
}
function analyze(){
 const text=$('shop-text').value.trim();
 if(!text){setStatus('Upload a receipt, paste its text, or try the sample.',true);return;}
 model=parseReceipt(text);report();items();
}
$('shop-analyze').addEventListener('click',analyze);
$('shop-budget').addEventListener('input',report);
$('shop-language').addEventListener('change',()=>{report();items();});
$('shop-add').addEventListener('click',()=>{if(!model||model.items.length>=100)return;model.items.push({label:'',category:'other',amount:0});items();$('shop-items').lastElementChild?.firstElementChild?.focus();});
$('shop-text').addEventListener('input',()=>{isSample=false;model=null;report();items();});
$('shop-sample').addEventListener('click',()=>{++epoch;isSample=true;$('shop-file').value='';$('shop-file-label').textContent='Choose a receipt file';$('shop-text').value=receiptSample;$('shop-budget').value=550;$('shop-analyze').disabled=false;setStatus('Sample receipt loaded.');analyze();});
$('shop-clear').addEventListener('click',()=>{++epoch;isSample=false;model=null;$('shop-file').value='';$('shop-file-label').textContent='Choose a receipt file';$('shop-text').value='';$('shop-budget').value='';$('shop-analyze').disabled=false;setStatus('');report();items();});
async function upload(file){
 if(!file)return;
 const id=++epoch;isSample=false;model=null;$('shop-text').value='';$('shop-file-label').textContent=file.name;$('shop-analyze').disabled=true;setStatus('Preparing the receipt reader…');report();items();
 try{
  const {extract}=await import('./reader.mjs');
  const {text,pageNote}=await extract(file,message=>{if(id===epoch)setStatus(message);});
  if(id!==epoch)return;
  if(!text.trim())throw Error('No readable text. Try a clearer image or paste the lines.');
  $('shop-text').value=text.slice(0,30000);setStatus('Text extracted. Review prices and categories.'+pageNote);analyze();
 }catch(e){if(id===epoch)setStatus(e?.message?.slice(0,200)||'Could not read this receipt.',true);}
 finally{if(id===epoch)$('shop-analyze').disabled=false;}
}
$('shop-file').addEventListener('change',e=>upload(e.target.files[0]));
$('shop-drop').addEventListener('dragover',e=>{e.preventDefault();$('shop-drop').classList.add('drag');});
$('shop-drop').addEventListener('dragleave',()=>$('shop-drop').classList.remove('drag'));
$('shop-drop').addEventListener('drop',e=>{e.preventDefault();$('shop-drop').classList.remove('drag');upload(e.dataTransfer.files[0]);});
