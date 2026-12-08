import fs from 'fs';
global.window={};eval(fs.readFileSync('/tmp/r/site/tasmee-demo/ayat.js','utf8'));
const compare=new Function(fs.readFileSync('./cmp_src3.js','utf8')+';return compare')();
const nrm=w=>w; 
console.log('surahs:',Object.keys(window.AYAT).map(k=>k+':'+window.AYAT[k].name+'('+window.AYAT[k].verses.length+')').join(' '));
for(const k of ['108','112','113','114','001']){
 const V=window.AYAT[k].verses,ws=V.map(v=>v.words&&v.words.length?v.words:v.t.split(/\s+/));
 const exp=ws.flat(), strip=w=>w.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'');
 const clean=exp.map(strip);
 const T=(f)=>{const t0=process.hrtime.bigint();let r;for(let i=0;i<200;i++)r=compare(exp,f);return [r,Number(process.hrtime.bigint()-t0)/1e6/200]};
 const row=(n,f)=>{const [r,ms]=T(f);console.log(window.AYAT[k].name,'|',n,'=>',`covered ${r.matched}/${r.total} wrong[${r.wrong}] rem[${r.remaining.length}] extra ${r.extra.total}(${r.extra.start}/${r.extra.middle}/${r.extra.end}) rep ${r.repeats} mismatch ${r.mismatch} | ${ms.toFixed(3)} ms`)};
 row('سليمة',clean.join(' '));
 row('مقدمة',['كف','تحر',...clean].join(' '));
 row('ناقص آخر آية',ws.slice(0,-1).flat().map(strip).join(' '));
 row('ناقص آية الأولى',ws.slice(1).flat().map(strip).join(' '));
 const c2=[...clean];c2[Math.floor(clean.length/2)]='زززز';row('كلمة مبدّلة وسط',c2.join(' '));
 const c3=[...clean.slice(0,2),'يا','كمان',...clean.slice(2)];row('زيادة وسط',c3.join(' '));
 row('السورة مرتين',[...clean,...clean].join(' '));
}
// timing on a long synthetic range
const V=window.AYAT['001'].verses,ws=V.map(v=>v.words&&v.words.length?v.words:v.t.split(/\s+/)).flat();
for(const rep of [10,40]){const exp=Array.from({length:rep},()=>ws).flat(),h=exp.map(w=>w.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'')).join(' ');const t0=process.hrtime.bigint();const r=compare(exp,h);console.log('long',exp.length,'words: covered',r.matched+'/'+r.total,'wrong',r.wrong.length,'extra',r.extra.total,(Number(process.hrtime.bigint()-t0)/1e6).toFixed(1),'ms')}
