import {parseBill,sample} from './bill.mjs';
import {setBillRateSource} from './savings.mjs';
const $=id=>document.getElementById(id);
const lang={
 en:{title:'Your electricity bill',due:'Amount due on bill',units:'Units consumed',included:'Recognised charges',sum:'Recognised charges total',largest:'Biggest recognised charge',next:'What you can check',advice:'To understand a higher bill, compare units and billing days with the previous month. A fixed charge may remain even when usage falls.',gap:'Difference from printed total',ok:'The recognised charges match the printed total.',none:'No printed total was recognised. Check the amount due in your original bill.',miss:'Some charges may be missing, duplicated or misread. Review your bill before paying. This is not proof of a billing error.',download:'Download report',explain:'What the charges mean',empty:'No supported electricity charges were recognised. Check the text or try the sample.',missing:'Not found',sample:'ILLUSTRATIVE SAMPLE', names:['Energy charges','Fixed charges','Wheeling charges','Fuel adjustment','Taxes and duties','Previous balance','Credits and rebates','Other charges'], def:['Cost of electricity usage listed on the bill.','A charge that may apply regardless of how much electricity you use.','Cost of distributing electricity through the network.','An adjustment shown by the utility for changes in power or fuel costs.','Taxes or duties shown on the bill.','An amount carried over from an earlier bill.','A discount or credit that reduces the bill.','Other fees printed on your bill.']},
 hi:{title:'आपके बिजली बिल की जानकारी',due:'बिल की देय राशि',units:'बिजली की खपत (यूनिट)',included:'पहचाने गए शुल्क',sum:'पहचाने गए शुल्कों का जोड़',largest:'सबसे बड़ा पहचाना गया शुल्क',next:'आप क्या जाँच सकते हैं',advice:'बिल बढ़ा हो तो पिछले महीने की यूनिट और बिलिंग के दिन देखें। कम बिजली इस्तेमाल करने पर भी स्थिर शुल्क लग सकता है।',gap:'छपी हुई कुल राशि से अंतर',ok:'पहचाने गए शुल्कों का जोड़ बिल की कुल राशि से मिलता है।',none:'बिल की कुल राशि नहीं मिली। मूल बिल में देय राशि देखें।',miss:'कुछ शुल्क पढ़ने में छूट गए हों या गलत पढ़े गए हों। भुगतान से पहले मूल बिल देखें। यह बिल में गलती का प्रमाण नहीं है।',download:'रिपोर्ट डाउनलोड करें',explain:'शुल्क का मतलब',empty:'बिजली बिल के समर्थित शुल्क नहीं मिले। टेक्स्ट देखें या नमूना आज़माएँ।',missing:'नहीं मिला',sample:'केवल उदाहरण',names:['ऊर्जा शुल्क','स्थिर शुल्क','बिजली वितरण शुल्क','ईंधन समायोजन','कर और शुल्क','पिछला बकाया','छूट और क्रेडिट','अन्य शुल्क'],def:['बिल में दर्ज बिजली की खपत का खर्च।','इसका भुगतान कम या ज़्यादा खपत दोनों में लागू हो सकता है।','बिजली को वितरण नेटवर्क से पहुँचाने का खर्च।','ईंधन या बिजली खरीद की लागत में बदलाव का समायोजन।','बिल में दर्ज कर या सरकारी शुल्क।','पहले के बिल से बाकी राशि।','बिल की राशि घटाने वाली छूट।','बिल में दिखाए गए अतिरिक्त शुल्क।']},
 mr:{title:'तुमच्या वीजबिलाचा तपशील',due:'बिलाची देय रक्कम',units:'वीज वापर (युनिट)',included:'ओळखलेले आकार',sum:'ओळखलेल्या आकारांची बेरीज',largest:'सर्वात मोठा ओळखलेला आकार',next:'काय तपासावे',advice:'बिल वाढले असल्यास मागील महिन्याचे युनिट आणि बिलिंगचे दिवस तपासा. वापर कमी झाला तरी स्थिर आकार लागू होऊ शकतो.',gap:'छापील रकमेतील फरक',ok:'ओळखलेल्या आकारांची बेरीज बिलाच्या एकूण रकमेशी जुळते.',none:'बिलाची एकूण रक्कम सापडली नाही. मूळ बिलातील देय रक्कम तपासा.',miss:'काही आकार वाचताना सुटले किंवा चुकीचे वाचले असू शकतात. पैसे भरण्यापूर्वी मूळ बिल तपासा. बिलात चूक असल्याचा हा पुरावा नाही.',download:'अहवाल डाउनलोड करा',explain:'आकारांचा अर्थ',empty:'समर्थित वीज आकार सापडले नाहीत. मजकूर तपासा किंवा नमुना वापरा.',missing:'सापडले नाही',sample:'फक्त उदाहरण',names:['ऊर्जा आकार','स्थिर आकार','वीज वहन आकार','इंधन समायोजन','कर आणि शुल्क','मागील थकबाकी','सवलत आणि जमा','इतर आकार'],def:['बिलावर दिलेला वीज वापराचा खर्च.','वीज वापर कमी-जास्त असला तरी हा आकार लागू होऊ शकतो.','वितरण जाळ्यातून वीज पोहोचवण्याचा खर्च.','इंधन किंवा वीज खरेदी खर्चातील बदलाचे समायोजन.','बिलातील कर किंवा सरकारी शुल्क.','मागील बिलातून शिल्लक असलेली रक्कम.','बिलाची रक्कम कमी करणारी सवलत.','बिलावर नमूद केलेले इतर आकार.']}
};
const categories=['energy','fixed','network','adjustment','tax','arrears','credit','other'];
const fmt=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:n%100===0?0:2,maximumFractionDigits:2}).format(n/100);
const node=(tag,text,css)=>{const el=document.createElement(tag); if(text!==undefined)el.textContent=text;if(css)el.className=css;return el;};
function status(s,error=false){$('status').textContent=s;$('status').className=error?'error':'';}
let data=null,example=false,epoch=0;
function render(){
 setBillRateSource(data);
 const locale=$('language').value;
 const L=lang[locale], dest=$('result');
 dest.lang=locale;
 dest.replaceChildren();
 if(!data){$('empty').hidden=false;dest.hidden=true;return;}
 $('empty').hidden=true;dest.hidden=false;
 if(example) dest.append(node('div',L.sample,'eyebrow'));
 dest.append(node('h2',L.title));
 if(data.rows.length===0 && data.total===null){dest.append(node('p',L.empty,'checks warn'));return;}
 const facts=node('div',undefined,'facts');
 [[L.due,data.total===null?L.missing:fmt(data.total)],[L.units,data.units===null?L.missing:String(data.units)]].forEach(([k,v])=>{const fact=node('div',undefined,'fact');fact.append(node('span',k),node('strong',v));facts.append(fact);});
 dest.append(facts);
 const match=data.difference!==null&&Math.abs(data.difference)<=100&&data.rows.length>0;
 const check=data.total===null?L.none:match?L.ok:L.gap+': '+fmt(data.difference)+'. '+L.miss;
 dest.append(node('p',check,match?'checks':'checks warn'));
 const sums=new Map();
 data.rows.forEach(r=>sums.set(r.category,(sums.get(r.category)||0)+r.amount));
 const entries=Array.from(sums).sort((a,b)=>b[1]-a[1]), max=Math.max(1,...entries.map(e=>Math.abs(e[1])));
 if(entries.length){
  dest.append(node('h3',L.included,'report-section'));
  const list=node('ul',undefined,'amounts');
  entries.forEach(([k,a])=>{const row=node('li');row.append(node('span',L.names[categories.indexOf(k)]),node('strong',fmt(a)));const track=node('div',undefined,'track');track.setAttribute('aria-hidden','true');const fill=node('i');fill.style.width=Math.max(0,Math.abs(a)*100/max)+'%';track.append(fill);row.append(track);list.append(row);});
  dest.append(list,node('p',L.sum+': '+fmt(data.subtotal),'muted'));
  if(entries[0][1]>0)dest.append(node('p',L.largest+': '+L.names[categories.indexOf(entries[0][0])]+', '+fmt(entries[0][1])));
  dest.append(node('h3',L.explain,'report-section'));
  const explain=node('ul',undefined,'explain');
  entries.forEach(([k])=>{let i=categories.indexOf(k);explain.append(node('li',L.names[i]+': '+L.def[i]));});dest.append(explain);
 }
 dest.append(node('h3',L.next,'report-section'),node('p',L.advice,'muted'));
 const download=node('button',L.download,'textbtn');download.type='button';
 download.addEventListener('click',()=>{
  const report=[L.title,example?L.sample:'',L.due+': '+(data.total===null?L.missing:fmt(data.total)),L.units+': '+(data.units??L.missing),check,'',...entries.map(([k,a])=>L.names[categories.indexOf(k)]+': '+fmt(a)),L.sum+': '+fmt(data.subtotal),'',L.next,L.advice].filter(Boolean).join('\n');
  const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=node('a');a.href=url;a.download='smartbill-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });dest.append(download);
}
async function read(file){
 if(!file)return;
 const gen=++epoch;
 example=false;data=null;render();$('filelabel').textContent=file.name;
 $('bill').value='';$('analyze').disabled=true;
 status('Preparing document reader…');
 try{
  const {extract}=await import('./reader.mjs');
  const result=await extract(file,text=>{if(gen===epoch)status(text);});
  if(gen!==epoch)return;
  if(!result.text.trim())throw new Error('No text was read. Try a sharper photo or paste the bill lines.');
  $('bill').value=result.text.slice(0,30000);
  status('Text extracted. Check the numbers against your original bill.'+result.pageNote);
  data=parseBill($('bill').value);render();
 }catch(e){if(gen===epoch)status(e?.message?.slice(0,240)||'Could not read the bill. Paste its text instead.',true);}
 finally{if(gen===epoch)$('analyze').disabled=false;}
}
$('file').addEventListener('change',e=>read(e.target.files[0]));
$('drop').addEventListener('dragover',e=>{e.preventDefault();$('drop').classList.add('drag');});
$('drop').addEventListener('dragleave',()=>$('drop').classList.remove('drag'));
$('drop').addEventListener('drop',e=>{e.preventDefault();$('drop').classList.remove('drag');read(e.dataTransfer.files[0]);});
$('bill').addEventListener('input',()=>{if(example)example=false;if(data){data=null;render();}});
$('language').addEventListener('change',render);
$('analyze').addEventListener('click',()=>{const bill=$('bill').value.trim();if(!bill){status('Upload a bill, paste its text, or try the sample.',true);return;}data=parseBill(bill);render();});
$('sample').addEventListener('click',()=>{++epoch;example=true;$('file').value='';$('filelabel').textContent='Choose a bill file';$('bill').value=sample;$('analyze').disabled=false;status('Sample loaded.');data=parseBill(sample);render();});
$('clear').addEventListener('click',()=>{++epoch;example=false;$('file').value='';$('filelabel').textContent='Choose a bill file';$('bill').value='';$('analyze').disabled=false;status('');data=null;render();});
