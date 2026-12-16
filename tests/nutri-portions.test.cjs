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
for(const goal of ['cut','bulk','recomp','maintain']){
 panel.onclick({target:{closest:()=>({dataset:{objective:goal}})}});
 for(let day=0;day<7;day++){
 panel.onclick({target:{closest:()=>({dataset:{day:String(day)}})}});
 const html=panel.innerHTML;
 assert.equal((html.match(/data-meal-check=/g)||[]).length,4);
 assert.equal((html.match(/Medidas de referência/g)||[]).length,4);
 assert.ok(html.includes('À vontade, conforme fome e saciedade'));
 assert.ok(html.includes('Azeite, se utilizado'));
 assert.ok(html.includes('≈ 20 g')&&html.includes('≈ 80 g'));
 assert.ok(!/undefined|NaN/.test(html));
 for(let meal=0;meal<4;meal++){
 const ids=get('portionIds('+day+','+meal+','+JSON.stringify(goal)+')');
 assert.equal(ids.length,new Set(ids).size);
 for(const id of ids){
 const portion=get('portionExample('+JSON.stringify(id)+','+JSON.stringify(goal)+')');
 assert.ok(portion.name&&portion.amount);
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
console.log('PASS: 28 combinações objetivo/dia, 112 refeições; referências, categorias, conversões e persistência simulada.');
