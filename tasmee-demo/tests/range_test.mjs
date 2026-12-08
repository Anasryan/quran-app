import fs from 'fs';
global.window={};eval(fs.readFileSync('/tmp/r/site/tasmee-demo/ayat.js','utf8'));
const compare=new Function(fs.readFileSync('./cmp_src3.js','utf8')+';return compare')();
const V=window.AYAT['001'].verses, plain=V.map(v=>(v.words&&v.words.length?v.words:v.t.split(/\s+/)));
const exp=plain.flat();
const heardV=['بسم الله الرحمن الرحيم','الحمد لله رب العالمين','الرحمن الرحيم','ملك يوم الدين','اياك نعبد واياك نستعين','اهدنا الصراط المستقيم','صراط الذين انعمت عليهم غير المغضوب عليهم ولا الضالين'];
const J=a=>a.join(' ');
const cases=[
['كاملة سليمة',J(heardV)],
['مقدمة + كاملة',('كف تحر ')+J(heardV)],
['ناقص آية ٣ (الرحمن الرحيم)',J(heardV.filter((_,i)=>i!=2))],
['ناقص آية ٢',J(heardV.filter((_,i)=>i!=1))],
['آية ٢ مكررة مرتين',J([...heardV.slice(0,2),heardV[1],...heardV.slice(2)])],
['وقف عند آية ٤',J(heardV.slice(0,4))],
['كلمة مبدّلة في آية ٥ (نعبد>نستعين)','بسم الله الرحمن الرحيم الحمد لله رب العالمين الرحمن الرحيم ملك يوم الدين اياك استعين واياك نستعين اهدنا الصراط المستقيم '+heardV[6]],
['آيتين بالعكس (٣ قبل ٢)',J([heardV[0],heardV[2],heardV[1],...heardV.slice(3)])],
['كلمة زيادة وسط آية ٦',J([...heardV.slice(0,5),'اهدنا يا الصراط المستقيم',heardV[6]])],
];
console.log('expected words',exp.length);
for(const [n,h] of cases){const r=compare(exp,h);console.log(n,'=>',`covered ${r.matched}/${r.total} wrong[${r.wrong}] remaining[${r.remaining.length?r.remaining[0]+'..'+r.remaining.at(-1)+' ('+r.remaining.length+')':''}] extra ${JSON.stringify(r.extra)} repeats ${r.repeats}`)}
