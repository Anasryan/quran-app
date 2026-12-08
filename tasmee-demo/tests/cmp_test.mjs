import fs from 'fs';
const src=fs.readFileSync('./cmp_src2.js','utf8');
const compare=new Function(src+';return compare')();
const E=['الْحَمْدُ','لِلَّهِ','رَبِّ','الْعَالَمِينَ'];
const E7='صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ'.split(' ');
const cases=[
['سليمة (ف٢)',E,'الحمد لله رب العالمين'],
['مقدمة كلام قبل الآية',E,'كف تحرك الحمد لله رب العالمين'],
['كلمة زيادة وسط الآية',E,'الحمد لله يا رب العالمين'],
['«لله» مكررة (إعادة)',E,'الحمد لله لله رب العالمين'],
['تكرار كلمة',E,'الحمد الحمد لله رب العالمين'],
['تكرار الآية كلها مرتين',E,'الحمد لله رب العالمين الحمد لله رب العالمين'],
['كلمة مبدّلة',E,'الحمد لله ملك العالمين'],
['كلمة ناقصة في الآخر',E,'الحمد لله رب'],
['كلمة ناقصة في الوسط',E,'الحمد رب العالمين'],
['كلام بره الآية كله',E,'قل هو الله احد'],
['سليمة (ف٧)',E7,'صراط الذين انعمت عليهم غير المغضوب عليهم ولا الضالين'],
['ف٧ + كلمتين زيادة وسط',E7,'صراط الذين انعمت عليهم وبعدين كمان غير المغضوب عليهم ولا الضالين'],
['ف٧ كلام زيادة بعد الآية',E7,'صراط الذين انعمت عليهم غير المغضوب عليهم ولا الضالين امين امين'],
];
for(const [n,e,h] of cases){const r=compare(e,h);console.log(n,'|',h,'|',`covered ${r.matched}/${r.total} wrong[${r.wrong}] rem[${r.remaining}] extra ${JSON.stringify(r.extra)} repeats ${r.repeats} mismatch ${r.mismatch}`)}
// regression: marks identical to c62467a compare()
const old=new Function(fs.readFileSync('./cmp_src.js','utf8')+';return compare')();
let same=true;for(const [n,e,h] of cases){const a=compare(e,h),b=old(e,h);if(JSON.stringify([a.matched,a.total,a.wrong,a.remaining,a.heard,a.mismatch])!==JSON.stringify([b.matched,b.total,b.wrong,b.remaining,b.heard,b.mismatch])){same=false;console.log('DIFF',n)}}
console.log('marks identical to c62467a on all',cases.length,'cases:',same);
