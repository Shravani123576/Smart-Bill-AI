export const sample = `Energy charges ₹1,080.00
Fixed charges ₹150.00
Wheeling charges ₹120.00
Taxes and other charges ₹100.00
Electricity consumed 180 units
Total amount due ₹1,450.00`;
const rules = [
 ['energy', /energy charges?|electricity consumption charges?|consumption charges?|ऊर्जा शुल्क|वीज वापर शुल्क|ऊर्जा आकार/iu],
 ['fixed', /fixed charges?|demand charges?|स्थिर शुल्क|स्थिर आकार|निश्चित शुल्क/iu],
 ['network', /wheeling|distribution charges?|transmission charges?|वितरण शुल्क|वहन आकार|वहन शुल्क/iu],
 ['adjustment', /fuel adjustment|fuel surcharge|\bfac\b|power purchase adjustment|इंधन समायोजन|ईंधन अधिभार/iu],
 ['tax', /\btax(?:es)?\b|electricity duty|\bed\b\s*[:=-]|\bgst\b|वीज शुल्क|विद्युत शुल्क|कर/iu],
 ['arrears', /arrears|previous balance|outstanding balance|थकबाकी|बकाया/iu],
 ['credit', /rebate|discount|subsidy|\bcredit\b|सवलत|छूट|अनुदान/iu],
 ['other', /meter rent|surcharge|late fees?|other charges?|other fees?|इतर शुल्क|अन्य शुल्क/iu],
];
const totalLine = /(?:(?:\bnet|\btotal|\bcurrent)\s+(?:(?:bill|amount)\s+)?(?:amount\s+)?(?:payable|due)\b|\bamount\s+(?:payable|due)\b|\bgrand\s+total\b|\btotal\s+(?:bill(?:\s+amount)?|amount)\b|^\s*total\b|एकूण देय|कुल देय|देय रक्कम|देय राशि)/iu;
const afterDue = /after (?:the )?due|late payment|नंतर|के बाद/iu;
const useLine = /units? (?:consumed|used|billed)|consumption|(?:electricity|energy) (?:consumed|used)|युनिट|यूनिट|वीज वापर/iu;
const dec = value => Math.round(value * 100);
function num(s) {
 const clean=s.trim().replace(/[−–]/g,'-').replace(/[₹,\s]/g,'').replace(/^\((.+)\)$/,'-$1');
 return Number(clean);
}
function money(line) {
 const tokens=line.match(/\(?\s*[-−]?\s*\d+(?:,\d{2,3})*(?:\.\d{1,2})?\s*\)?(?![\d.%])/gu) || [];
 if (!tokens.length) return null;
 let n=num(tokens.at(-1));
 return Number.isFinite(n) && Math.abs(n) <= 1e7 ? dec(n) : null;
}
export function parseBill(raw) {
 const rows=[]; let total=null, units=null, rank=0; const seen=new Set();
 const norm = String(raw).slice(0,30000).replace(/[०-९]/g,n=>String(n.charCodeAt(0)-0x966));
 for (const rawLine of norm.split(/\r?\n/)) {
   const line=rawLine.trim().replace(/[\u00a0\u202f]+/g,' ');
   if (!line || afterDue.test(line)) continue;
   if(totalLine.test(line)) {
     const amount=money(line);
     const level=/payable|amount\s+due|grand total|देय/iu.test(line)?2:1;
     if(amount!==null && level>rank) {total=amount;rank=level;}
     continue;
   }
   const match=rules.find(([,pat])=>pat.test(line));
   if(match) {
     let amount=money(line);
     if(amount===null) continue;
     if(match[0]==='credit') amount=-Math.abs(amount);
     const label=line.replace(/\s*[:=–-]?\s*\(?\s*₹?\s*[-−]?\s*\d+(?:,\d{2,3})*(?:\.\d{1,2})?\s*\)?\s*$/u,'').trim().slice(0,100)||match[0];
     const fingerprint=label.toLowerCase().replace(/\s+/g,' ')+'|'+amount;
     if(!seen.has(fingerprint)) {rows.push({category:match[0],amount,label});seen.add(fingerprint);}
     continue;
   }
   if(units===null && useLine.test(line) && !/charge|tariff|rate|₹|शुल्क/iu.test(line)) {
     const m=line.match(/\b([\d,]+(?:\.\d+)?)\s*(?:kwh|units?\b|युनिट|यूनिट)/iu)||line.match(/[:= ]\s*([\d,]+(?:\.\d+)?)\s*$/u);
     if(m) units=num(m[1]);
   }
 }
 const subtotal=rows.reduce((sum,row)=>sum+row.amount,0);
 return {rows,total,units,subtotal,difference:total===null?null:total-subtotal};
}
