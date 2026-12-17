const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../preview2.js'),'utf8');
const mealCode=source.slice(source.indexOf('const mp=n.mealPlan'),source.lastIndexOf('})();'));
const panel={innerHTML:'',querySelectorAll:()=>[],contains:()=>false};
const n={goal:2000,meals:[{id:'old',kcal:500}],mealPlan:{objective:'maintain',checks:{},shopping:{}}};
let saved;
const c=vm.createContext({n,document:{activeElement:null,createElement:()=>panel,querySelector:()=>({after:()=>{}})},escapeHtml:String,visualIcons:{cut:'',bulk:'',progress:'',maintain:''},objectiveIcons:{cut:'cut',bulk:'bulk',recomp:'progress',maintain:'maintain'},save:()=>{saved=JSON.parse(JSON.stringify(n));}});
vm.runInContext(mealCode,c);
const get=expr=>vm.runInContext(expr,c);
const goals=['cut','bulk','recomp','maintain'];
for(let day=0;day<7;day++){
 for(let meal=0;meal<4;meal++){
  const combinations=goals.map(g=>get('portionIds('+day+','+meal+','+JSON.stringify(g)+')').filter(x=>x!=='azeite').sort().join(' '));
  assert.equal(new Set(combinations).size,4,'same day/meal repeated across objectives');
 }
}
for(const goal of goals){
 const breakfasts=Array.from({length:7},(_,day)=>get('portionIds('+day+',0,'+JSON.stringify(goal)+')').sort().join(' '));
 assert.equal(new Set(breakfasts).size,7);
 assert.ok(breakfasts.filter(x=>x.includes('cuscuz')).length<=1);
}
assert.ok(get("portionExample('arroz','cut').amount").includes('20 g'));
assert.ok(get("portionExample('feijao','cut').amount").includes('80 g'));
for(const goal of ['cut','bulk','recomp','maintain']){
 panel.onclick({target:{closest:()=>({dataset:{objective:goal}})}});
 for(let day=0;day<7;day++){
 panel.onclick({target:{closest:()=>({dataset:{day:String(day)}})}});
 const html=panel.innerHTML;
 assert.equal((html.match(/data-meal-check=/g)||[]).length,4);
 assert.equal((html.match(/Medidas de referência/g)||[]).length,4);
 assert.ok(html.includes('À vontade, conforme fome e saciedade'));
 assert.ok(html.includes('Azeite, se utilizado'));

 assert.ok(!/undefined|NaN/.test(html));
 for(let meal=0;meal<4;meal++){
 const ids=get('portionIds('+day+','+meal+','+JSON.stringify(goal)+')');
 assert.equal(ids.length,new Set(ids).size);
 for(const id of ids){
 const portion=get('portionExample('+JSON.stringify(id)+','+JSON.stringify(goal)+')');
 assert.ok(portion.name&&portion.amount);
 assert.ok(html.includes(portion.name));
 assert.ok(html.includes(get('mealTitle('+day+','+meal+','+JSON.stringify(goal)+')')));
 }
 }
 if(goal==='bulk'||goal==='recomp')assert.ok(html.includes('Duas medidas iguais'));
 }
}
panel.onchange({target:{dataset:{mealCheck:'0'},checked:true}});
panel.onchange({target:{dataset:{shopping:'Arroz'},checked:true}});
assert.equal(saved.meals[0].id,'old');assert.equal(saved.goal,2000);
assert.ok(Object.values(saved.mealPlan.checks).some(x=>x[0]));
assert.ok(Object.values(saved.mealPlan.shopping).some(x=>x.Arroz));
assert.equal(get("portionExample('doce','cut').amount").includes('100 g'),true);
assert.equal(get("portionExample('salada','bulk').amount"),'À vontade, conforme fome e saciedade');
assert.equal(get("portionExample('azeite','bulk').extra"),'');
console.log('PASS: 28 combinações objetivo/dia, 112 refeições; referências, categorias, conversões, 4 cardápios realmente distintos, cafés variados e persistência simulada.');

// Individual substitutions are educational references, never log entries.
panel.onclick({target:{closest:()=>({dataset:{objective:'cut'}})}});
panel.onclick({target:{closest:()=>({dataset:{day:'0'}})}});
assert.ok(get("swapOptions(0,0,'cut','pao')").includes('cuscuz'));
assert.ok(!get("swapOptions(0,0,'cut','pao')").includes('frango'));
const estimate=get("swapEstimate('pao','cuscuz')");
assert.equal(estimate.grams,49);
assert.deepEqual(Array.from(estimate.values),[55.4,1.1,12.4,0.3]);
assert.equal(get("swapEstimate('pao','frango')"),null);
assert.equal(get("setSwap(0,0,'cut','pao','frango')"),false);
assert.equal(get("setSwap(0,0,'cut','arroz','cuscuz')"),false);
const prior=JSON.parse(JSON.stringify(saved));
panel.onchange({target:{dataset:{swap:'0/pao'},value:'cuscuz'}});
assert.equal(get("storedSwap(0,0,'cut','pao')"),'cuscuz');
assert.equal(get("storedSwap(1,0,'cut','pao')"),'pao');
assert.equal(get("storedSwap(0,0,'maintain','pao')"),'pao');
assert.ok(panel.innerHTML.includes('Cuscuz · Ovos · Mamão'));
assert.ok(panel.innerHTML.includes('49 g'));
assert.ok(panel.innerHTML.includes('Original: Pão de forma integral'));
assert.deepEqual(saved.meals,prior.meals);
assert.deepEqual(saved.mealPlan.checks,prior.mealPlan.checks);
assert.deepEqual(saved.mealPlan.shopping,prior.mealPlan.shopping);
assert.equal(saved.goal,prior.goal);
const persisted=JSON.parse(JSON.stringify(saved.mealPlan));
get('mp.substitutions='+JSON.stringify(persisted.substitutions));
assert.equal(get("storedSwap(0,0,'cut','pao')"),'cuscuz');
panel.onchange({target:{dataset:{swap:'0/pao'},value:'pao'}});
assert.equal(get("storedSwap(0,0,'cut','pao')"),'pao');
assert.ok(panel.innerHTML.includes('Pão integral · Ovos · Mamão'));
for(const goal of goals)for(let day=0;day<7;day++)for(let meal=0;meal<4;meal++){
 const ids=get('portionIds('+day+','+meal+','+JSON.stringify(goal)+')');
 for(const id of ids){
  const args=[day,meal,goal,id].map(JSON.stringify).join(',');
  for(const option of get('swapOptions('+args+')')){
   const e=get('swapEstimate('+JSON.stringify(id)+','+JSON.stringify(option)+')');
   assert.ok(e.grams>0&&Number.isFinite(e.grams)&&e.values.every(x=>Number.isFinite(x)&&x>=0));
   assert.ok(!ids.includes(option));
  }
 }
}
console.log('PASS: substituições, cálculo, grupos, isolamento, reversão, dados anteriores e opções válidas.');

 // Reject malformed slot and objective inputs without changing persisted state.
const beforeInvalid=JSON.stringify(saved);
for(const expr of ["setSwap(-1,0,'cut','pao','cuscuz')","setSwap(7,0,'cut','pao','cuscuz')","setSwap(0,4,'cut','pao','cuscuz')","setSwap(0,0,'constructor','pao','cuscuz')","setSwap(0,0,'__proto__','pao','cuscuz')"])assert.equal(get(expr),false);
const beforeHtml=panel.innerHTML;
for(const dataset of [{day:'7'},{day:''},{day:'NaN'},{objective:'constructor'}])panel.onclick({target:{closest:()=>({dataset})}});
panel.onchange({target:{dataset:{mealCheck:'__proto__'},checked:true}});
panel.onchange({target:{dataset:{mealCheck:'4'},checked:true}});
assert.equal(panel.innerHTML,beforeHtml);
assert.equal(JSON.stringify(saved),beforeInvalid);
console.log('PASS: invalid NUTRI slots and objectives rejected.');
