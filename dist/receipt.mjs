export const receiptSample = `SMARTBILL SAMPLE GROCERY
Rice 2 x 90.00 180.00
Milk 96.00
Tomatoes 54.00
Biscuits 60.00
Detergent 120.00
Subtotal 510.00
Discount 20.00
GST 10.00
Grand total 500.00
UPI paid 500.00`;
export const categories=['pantry','produce','dairy','snacks','household','personal','other'];
const categoryRules=[
 ['produce',/\b(tomato(?:es)?|potato(?:es)?|onions?|fruits?|banana|apples?|mango|vegetables?|palak|spinach|carrots?|cucumber|lemon|chilli|ginger|okra|coriander)\b/i],
 ['dairy',/\b(milk|paneer|curd|yogurt|yoghurt|cheese|butter|cream|eggs?)\b/i],
 ['snacks',/\b(biscuits?|chips|chocolates?|namkeen|cookies?|juice|soda|snacks?|wafers?|chivda|cola|ice cream)\b/i],
 ['household',/\b(detergent|cleaner|dishwash|dish soap|garbage bags?|tissues?|floor wash|surf|washing powder|toilet paper)\b/i],
 ['personal',/\b(shampoo|toothpaste|toothbrush|deodorant|lotion|sanitizer|soap|razor|diapers?)\b/i],
 ['pantry',/\b(rice|atta|wheat|flour|dal|dhal|pulses?|oil|ghee|sugar|salt|spices?|turmeric|lentils?|masala|poha|sooji|rava|oats|tea|coffee|bread|pasta)\b/i],
];
export function receiptCategory(label){return categoryRules.find(([,rule])=>rule.test(label))?.[0]||'other';}
const ending=/(?:\s+|[:=]\s*|^)(\(?\s*[-−]?\s*(?:₹|INR\s*|Rs\.?\s*)?\s*\d+(?:,\d{2,3})*(?:\.\d{1,2})?\s*\)?)\s*$/iu;
function lastAmount(line){
 const match=line.match(ending);
 if(!match)return null;
 const value=match[1].trim().replace(/[−]/g,'-').replace(/(?:₹|INR|Rs\.?)/giu,'').replace(/[,\s]/g,'').replace(/^\((.+)\)$/,'-$1');
 const number=Number(value);
 if(!Number.isFinite(number)||Math.abs(number)>1e7)return null;
 return {amount:Math.round(number*100),label:line.slice(0,match.index).replace(/[\s:=-]+$/u,'').trim()};
}
const adjustmentTax=/^(?:(?:total )?gst|cgst|sgst|igst|utgst|tax|vat|cess|sales tax)\b/i;
const meta=/^(?:invoice|receipt|cash memo|bill no|tel|phone|mobile|date|time|order id|customer|customer id|gstin|fssai|balance due|change returned|change|cash received|cash paid|upi|card|paid|amount paid|payment|amount tendered|upi ref|loyalty|points|item count|total items|qty|quantity|hsn)\b/i;
const totalRule=/^(?:(?:grand|net|invoice|bill|round(?:ed)?)\s+total\b|total\s+(?:amount(?:\s+due)?|payable|due|bill)\b|amount\s+(?:payable|due)\b|net\s+(?:payable|amount)\b|total$|एकूण(?: देय)?$|कुल(?: देय)?$)/iu;
export function parseReceipt(raw){
 const items=[],adjustments=[],skipped=[];
 let printed=null,printedRank=0,printedSubtotal=null;
 const norm=String(raw).slice(0,30000).replace(/[०-९]/g,n=>String(n.charCodeAt(0)-0x966));
 for(const fragment of norm.split(/\r?\n/).slice(0,600)){
  const line=fragment.replace(/[\u00a0\u202f]+/gu,' ').trim();
  if(!line)continue;
  if(meta.test(line)&&!/^invoice\s+total\b|^receipt\s+total\b/i.test(line))continue;
  if(/\b(?:included|inclusive|incl\.?\s+of)\b/i.test(line)&&adjustmentTax.test(line))continue;
  const parsed=lastAmount(line);if(!parsed)continue;
  let {label,amount}=parsed;
  if(!label||!/\p{L}/u.test(label))continue;
  if(/^(?:sub[- ]?total|total before tax|taxable amount|total taxable value)\b/i.test(label)){printedSubtotal=amount;continue;}
  if(totalRule.test(label)){
   let rank=/^grand total|^amount (?:payable|due)|^net (?:amount|payable)|^round(?:ed)? total/i.test(label)?2:1;
   if(rank>=printedRank){printed=amount;printedRank=rank;}
   continue;
  }
  if(/^(?:total savings|you saved|savings|mrp|gst summary|exchange rate|counter|cashier|store|terminal|rounding reference|total quantity)\b/i.test(label))continue;
  if(adjustmentTax.test(label)){if(amount>=0)adjustments.push({label,amount,type:/^(?:total )?gst\b/i.test(label)?'gst':'tax'});continue;}
  if(/^(?:discount|coupon|rebate|promo|credit)(?:\b|$)/i.test(label)){adjustments.push({label,amount:-Math.abs(amount),type:'discount'});continue;}
  if(/^(?:round(?:ing| off)|delivery (?:charge|fee)|packing (?:charge|fee)|service (?:charge|fee))\b/i.test(label)){adjustments.push({label,amount,type:'fee'});continue;}
  if(amount<0){skipped.push(label);continue;}
  label=label.replace(/\s+\d+(?:\.\d+)?\s*(?:x|×|@)\s*(?:₹|Rs\.?\s*)?[\d,.]+$/iu,'').trim().slice(0,100);
  if(items.length<100)items.push({label,amount,category:receiptCategory(label)});
 }
 const split=adjustments.filter(x=>/^(?:cgst|sgst|igst|utgst)\b/i.test(x.label));
 const avoidDuplicateGST=split.length>0&&adjustments.some(x=>x.type==='gst'&&split.reduce((s,v)=>s+v.amount,0)===x.amount);
 return {items,adjustments:avoidDuplicateGST?adjustments.filter(x=>x.type!=='gst'):adjustments,printed,printedSubtotal,skipped};
}
export function summarizeReceipt(parsed){
 const byCategory=Object.fromEntries(categories.map(id=>[id,0]));
 let subtotal=0;
 for(const item of parsed.items){if(!item.label.trim()||!Number.isInteger(item.amount)||item.amount<0)continue;const id=categories.includes(item.category)?item.category:'other';byCategory[id]+=item.amount;subtotal+=item.amount;}
 const total=subtotal+parsed.adjustments.reduce((sum,r)=>sum+r.amount,0);
 return {subtotal,total,byCategory,difference:parsed.printed===null?null:parsed.printed-total};
}
