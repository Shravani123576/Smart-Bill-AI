export function simulate({watts,current,target,days,rate}) {
 if(![watts,current,target,days,rate].every(Number.isFinite)||watts<1||watts>20000||!Number.isInteger(watts)||Math.min(current,target)<0||Math.max(current,target)>24||!Number.isInteger(days)||days<1||days>366||rate<0||rate>500)return null;
 const usage=hours=>hours*watts*days/1000;
 const before=usage(current),after=usage(target);
 const money=units=>Math.round((units*rate+Number.EPSILON)*100)/100;
 return {before,after,delta:before-after,costBefore:money(before),costAfter:money(after),costDelta:money(before-after)};
}
const i18n={
 en:['WHAT IF?','Appliance Savings Simulator','Compare two usage habits and see what you could save. This is an estimate, not an appliance reading from your bill.','ENERGY COST ONLY','Appliance','Power (watts)','Current hours / day','Try hours / day','Billing days','Energy rate (₹ / unit)','₹8 is an example. Edit the values to match your appliance and bill.','Use estimated rate from this bill','Current estimate','New estimate','Potential savings','Additional cost','Watts × hours × days ÷ 1,000 gives units (kWh). Actual usage varies, especially for appliances that cycle on and off. Fixed fees, tax and tariff slab changes are excluded.','Enter valid numbers. Hours must be from 0 to 24.','Using the recognised energy charge divided by units. This average is not your next-unit tariff.','Ceiling fan','LED light','Air conditioner','Custom appliance'],
 hi:['अगर ऐसा करें?','उपकरण की बिजली बचत','दो अलग इस्तेमाल की आदतों की तुलना करें। यह अनुमान है, बिल में दर्ज उपकरण की रीडिंग नहीं।','सिर्फ़ बिजली का खर्च','उपकरण','पावर (वॉट)','अभी के घंटे / दिन','बदलकर घंटे / दिन','बिलिंग के दिन','बिजली की दर (₹ / यूनिट)','₹8 सिर्फ़ उदाहरण है। अपने उपकरण और बिल के हिसाब से बदलें।','इस बिल से अनुमानित दर लें','अभी का अनुमान','नया अनुमान','संभावित बचत','अतिरिक्त खर्च','वॉट × घंटे × दिन ÷ 1,000 से यूनिट निकलती हैं। वास्तविक इस्तेमाल बदल सकता है। स्थिर शुल्क, कर और स्लैब में बदलाव शामिल नहीं हैं।','सही संख्या भरें। घंटे 0 से 24 तक होने चाहिए।','बिल में पहचाना गया ऊर्जा शुल्क ÷ यूनिट। यह औसत है, अगली यूनिट की दर नहीं।','छत का पंखा','एलईडी लाइट','एयर कंडीशनर','अन्य उपकरण'],
 mr:['असे वापरल्यास?','उपकरणाची वीज बचत','वापराच्या दोन सवयींची तुलना करा. हा अंदाज आहे, बिलातील उपकरणाचे मोजमाप नाही.','फक्त वीज वापराचा खर्च','उपकरण','शक्ती (वॅट)','सध्याचे तास / दिवस','बदललेले तास / दिवस','बिलाचे दिवस','वीज दर (₹ / युनिट)','₹8 हे उदाहरण आहे. उपकरण आणि बिलानुसार आकडे बदला.','या बिलाचा अंदाजित दर वापरा','सध्याचा अंदाज','नवा अंदाज','संभाव्य बचत','अतिरिक्त खर्च','वॅट × तास × दिवस ÷ 1,000 म्हणजे युनिट. प्रत्यक्ष वापर बदलू शकतो. स्थिर आकार, कर आणि दराच्या टप्प्यातील बदल समाविष्ट नाहीत.','योग्य आकडे भरा. तास 0 ते 24 दरम्यान असावेत.','बिलातील ओळखलेला ऊर्जा आकार ÷ युनिट. हा सरासरी दर आहे, पुढच्या युनिटचा दर नाही.','पंखा','एलईडी दिवा','एअर कंडिशनर','इतर उपकरण']
};
const ids=['eyebrow','title','intro','badge','kind-label','watts-label','current-label','target-label','days-label','rate-label','rate-help','bill-rate','before-name','after-name','diff-name'];
const sampleValues={fan:[60,8,6],led:[9,6,4],ac:[1200,6,5],fridge:[150,8,7],tv:[100,4,3],heater:[2000,0.5,0.3],washer:[500,0.5,0.4],iron:[1000,0.4,0.3],laptop:[65,6,5],pump:[750,1,0.8]};
const extraNames={en:['Refrigerator','Television','Water heater','Washing machine','Clothes iron','Laptop','Water pump'],hi:['फ्रिज','टीवी','वॉटर हीटर','वॉशिंग मशीन','इस्त्री','लैपटॉप','पानी का पंप'],mr:['फ्रिज','टीव्ही','वॉटर हीटर','वॉशिंग मशीन','इस्त्री','लॅपटॉप','पाण्याचा पंप']};
let activeRate=null,usedBillRate=false;
const el=id=>document.getElementById('sim-'+id);
const money=n=>new Intl.NumberFormat('en-IN',{currency:'INR',style:'currency',maximumFractionDigits:2,minimumFractionDigits:2}).format(n);
const kwh=n=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:2}).format(n)+' kWh';
function refresh(){
 const locale=document.getElementById('language').value;
 const L=i18n[locale]||i18n.en;
 const [additional,note,error,billRate,fan,led,ac,custom]=L.slice(ids.length);
 ids.forEach((id,i)=>{el(id).textContent=L[i];});
 if(usedBillRate)el('rate-help').textContent=billRate;
 el('note').textContent=note;
 const presetLabels=[fan,led,ac,...(extraNames[locale]||extraNames.en),custom];
 Array.from(el('kind').options).forEach((o,i)=>o.textContent=presetLabels[i]);
 const values=Object.fromEntries(['watts','current','target','days','rate'].map(id=>[id,el(id).valueAsNumber]));
 const s=simulate(values);
 el('error').hidden=!!s;el('results').hidden=!s;
 if(!s){el('error').textContent=error;return;}
 el('before-cost').textContent=money(s.costBefore);
 el('after-cost').textContent=money(s.costAfter);
 el('diff-cost').textContent=money(Math.abs(s.costDelta));
 el('before-units').textContent=kwh(s.before);
 el('after-units').textContent=kwh(s.after);
 el('diff-units').textContent=kwh(Math.abs(s.delta));
 if(s.delta<0)el('diff-name').textContent=additional;
}
export function setBillRateSource(data){
 if(typeof document==='undefined')return;
 const energy=(data?.rows||[]).filter(x=>x.category==='energy').reduce((sum,x)=>sum+x.amount,0);
 const rate=data?.units>0&&energy>0?Math.round(energy/data.units)/100:null;
 const nextRate=rate!==null&&rate<=500?rate:null;
 if(usedBillRate&&activeRate!==nextRate){usedBillRate=false;el('rate').value=8;refresh();}
 activeRate=nextRate;
 el('bill-rate').hidden=activeRate===null;
}
if(typeof document!=='undefined'){
 el('form').addEventListener('submit',e=>e.preventDefault());
 el('form').addEventListener('input',e=>{if(e.target.id==='sim-rate')usedBillRate=false;refresh();});
 el('kind').addEventListener('change',()=>{
  const values=sampleValues[el('kind').value];
  if(values)['watts','current','target'].forEach((id,i)=>el(id).value=values[i]);
  refresh();
 });
 el('bill-rate').addEventListener('click',()=>{if(activeRate===null)return;el('rate').value=activeRate;usedBillRate=true;refresh();});
 document.getElementById('language').addEventListener('change',refresh);
 refresh();
}
