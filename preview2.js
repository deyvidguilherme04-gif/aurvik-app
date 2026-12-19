(() => {
const n=state.nutri ||= {goal:null,meals:[]};$('nutDate').value=isoToday;$('nutGoal').elements.goal.value=n.goal||'';
const nutNumber=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
function formatNut(value){const num=Number(value);return Number.isFinite(num)?nutNumber.format(num):'—';}
function draw(){
  const meals=n.meals.filter(m=>m.date===$('nutDate').value);
  const totals=Object.fromEntries(['kcal','protein','carbs','fat'].map(k=>[k,Math.round(meals.reduce((a,m)=>a+(Number(m[k])||0),0)*100)/100]));
  const stats=[['Calorias',totals.kcal,'kcal'],['Proteína',totals.protein,'g'],['Carboidratos',totals.carbs,'g'],['Gorduras',totals.fat,'g']];
  $('nutSummary').innerHTML='<div class="nut-summary-grid">'+stats.map(([label,value,unit])=>'<div class="stat-card"><small>'+label+'</small><p class="nut-stat-value"><strong>'+formatNut(value)+'</strong> <span>'+unit+'</span></p></div>').join('')+'</div><p class="muted nut-summary-note">'+(n.goal?'Meta pessoal: '+formatNut(n.goal)+' kcal · '+formatNut(Math.max(0,Math.round((n.goal-totals.kcal)*100)/100))+' kcal restantes':'Defina sua meta pessoal se desejar.')+'</p>';
  $('nutList').innerHTML=meals.map(m=>'<div class="record-item"><div><strong>'+escapeHtml(m.name)+'</strong><small>'+escapeHtml(m.type)+' · '+formatNut(m.kcal)+' kcal</small></div><button class="train-btn" data-delete="'+m.id+'">Remover</button></div>').join('')||'<p class="muted">Nenhuma refeição registrada.</p>';
}
function numeric(raw,min,max,optional){const s=String(raw??'').trim();if(!s)return optional?null:undefined;const v=Number(s);return Number.isFinite(v)&&v>=min&&v<=max?v:undefined;}
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
$('nutDate').onchange=draw;
$('nutGoal').onsubmit=e=>{e.preventDefault();const goal=numeric(e.target.elements.goal.value,1,20000,true);if(goal===undefined)return toast('Confira a meta de calorias.');n.goal=goal;save();draw();};
$('nutMeal').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),date=$('nutDate').value,name=String(f.get('name')||'').trim(),type=f.get('type');if(!validDate(date))return toast('Escolha uma data válida.');if(!name||name.length>100)return toast('Informe o nome da refeição.');if(!['Café da manhã','Almoço','Lanche','Jantar','Outra'].includes(type))return toast('Escolha o tipo de refeição.');const values={};for(const k of ['kcal','protein','carbs','fat']){const v=numeric(f.get(k),0,k==='kcal'?20000:2000,k!=='kcal');if(v===undefined)return toast('Confira as calorias e os macronutrientes.');values[k]=v??0;}n.meals.push({id:crypto.randomUUID(),date,name,type,...values});save();e.target.reset();draw();};$('nutList').onclick=e=>{const id=e.target.dataset.delete;if(id&&confirm('Remover esta refeição?')){n.meals=n.meals.filter(m=>m.id!==id);save();draw();}};
$('photoDemo').onclick=()=>{$('photoResult').innerHTML='<p>Exemplo fictício: arroz, feijão e frango. A futura análise exibirá porções e estimativas editáveis antes de salvar. Nenhuma foto é enviada nesta prévia.</p>';};
function chat(q,a){for(const [who,msg] of [['Você',q],['AURVIK · demonstração',a]]){const el=document.createElement('div');el.className='record-item';const inner=document.createElement('div');const label=document.createElement('strong');label.textContent=who;const p=document.createElement('p');p.textContent=msg;inner.append(label,p);el.append(inner);$('aiChat').append(el);}}
const replies={meal:()=> 'Uma ideia geral: arroz, feijão, uma fonte de proteína e legumes. Ajuste porções conforme suas necessidades.',train:()=> 'Próxima sessão: '+(state.train?.plan?.[state.train.next]?.name||'nenhuma rotina criada ainda')+'.',progress:()=> 'Você possui '+state.workouts.length+' registros de treino neste dispositivo.'};document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>chat(b.textContent,replies[b.dataset.demo]()));$('aiForm').onsubmit=e=>{e.preventDefault();chat(e.target.elements.message.value,'Esta prévia não interpreta mensagens livres. Experimente os atalhos acima.');e.target.reset();};
document.querySelectorAll('[data-account]').forEach(b=>b.onclick=()=>{$('accountStatus').textContent=b.dataset.account+': integração ainda não configurada. Nenhuma credencial solicitada.';});$('backupData').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='aurvik-backup-'+isoToday+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};draw();

const topics={
'Treino':[['Monte meu treino de hoje','Confira a próxima sessão na aba Treinos; ajuste a rotina ao tempo e à recuperação.'],['Posso aumentar minhas cargas?','Consulte as séries anteriores e aumente gradualmente apenas quando a técnica e a reserva de repetições permitirem.'],['Substitua um exercício','Na rotina editável, escolha outro exercício do mesmo grupo muscular.'],['Tenho apenas 30 minutos','Priorize os exercícios principais e preserve os descansos necessários.'],['Quais músculos ainda não trabalhei?','Consulte o BODY MAP para identificar grupos sem séries registradas nesta semana.'],['Como melhorar minha execução?','Priorize amplitude confortável, controle e orientação profissional.']],
'Nutrição':[['Monte meu cardápio de hoje','Combine alimentos variados e ajuste porções às suas necessidades.'],['O que comer antes do treino?','Uma opção geral é banana com iogurte natural sem açúcar adicionado, conforme tolerância e horário.'],['O que comer depois do treino?','Uma refeição com proteína e carboidratos pode ajudar na recuperação.'],['Lista de compras econômica','Considere arroz, feijão, ovos, aveia e frutas da estação.'],['Como atingir minha meta de proteínas?','Distribua fontes proteicas entre as refeições.'],['Refeições com o que tenho em casa',()=>{navigate('nutri');document.getElementById('nutri-pantry')?.scrollIntoView({block:'start'});return 'Abra Minha despensa no NUTRI para montar ideias com os ingredientes selecionados. O motor funciona localmente, sem IA externa.';}]],
'Evolução':[['Analise minha evolução semanal',()=> 'Você tem '+(state.train?.sessions?.length||0)+' sessões detalhadas no histórico total.'],['Estou progredindo nas cargas?','Compare séries do mesmo exercício, considerando repetições e técnica.'],['Como melhorar minha composição corporal?','Consistência no treino, alimentação adequada e recuperação são importantes.'],['Compare meus resultados do mês','A futura análise comparará registros por período.'],['O que melhorar na minha rotina?','Revise a consistência e escolha metas sustentáveis.']],
'Recuperação':[['Devo descansar hoje?','O histórico sozinho não determina recuperação. Considere sono, fadiga e dor.'],['Como melhorar meu sono?','Mantenha horários regulares e reduza estímulos antes de dormir.'],['Como organizar dias de descanso?','Distribua as sessões ao longo da semana conforme sua recuperação.'],['Estou muito cansado para treinar','Considere reduzir a intensidade ou descansar. Procure avaliação se o cansaço persistir.']]
};
const suggestionBox=document.querySelector('#page-ai .preview-actions');let category='Treino';
const topicDescriptions={'Treino':'Planejamento e desempenho','Nutrição':'Alimentação e metas','Evolução':'Progresso e resultados','Recuperação':'Descanso e equilíbrio'};
const visualIcons={"train":"<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M7 12h10M4 9v6m3-8v10m10-10v10m3-8v6\"/></svg>","nutri":"<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M4 3v6a3 3 0 0 0 6 0V3M7 3v18M20 3c-4 2-5 6-5 10h5m0-10v18\"/></svg>","progress":"<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M3 17l6-6 4 4 8-9m-6 0h6v6\"/></svg>","recovery":"<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M20 8c0-5-6-6-8-2-2-4-8-3-8 2 0 5 8 11 8 11s8-6 8-11M3 12h5l2-3 3 6 2-3h6\"/></svg>","cut":"<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M12 4v16m-6-6 6 6 6-6\"/></svg>","bulk":"<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M12 20V4m-6 6 6-6 6 6\"/></svg>","maintain":"<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M4 9h16M4 15h16\"/></svg>"};
const categoryIcons={'Treino':'train','Nutrição':'nutri','Evolução':'progress','Recuperação':'recovery'};
const objectiveIcons={cut:'cut',bulk:'bulk',recomp:'progress',maintain:'maintain'};
function showTopics(){suggestionBox.style.display='block';suggestionBox.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px">'+Object.keys(topics).map(k=>'<button type="button" class="train-btn" data-cat="'+k+'" aria-pressed="'+(k===category)+'" style="'+(k===category?'border:1px solid #b4f65a;color:#b4f65a':'')+'"><span style="display:block;color:var(--green);margin-bottom:6px">'+visualIcons[categoryIcons[k]]+'</span><strong style="display:block">'+k+'</strong><small style="display:block;margin-top:4px;font-size:11px;line-height:1.4;font-weight:400;color:var(--muted)">'+topicDescriptions[k]+'</small></button>').join('')+'</div><p class="eyebrow">SUGESTÕES PARA VOCÊ</p><div style="display:grid;gap:8px">'+topics[category].map(([q],i)=>'<button type="button" class="train-btn" style="text-align:left;padding:12px" data-topic="'+i+'">'+escapeHtml(q)+' <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle;flex-shrink:0"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>').join('')+'</div>';}
suggestionBox.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.cat){category=b.dataset.cat;showTopics();}else if(b.dataset.topic!==undefined){const [q,a]=topics[category][Number(b.dataset.topic)];chat(q,typeof a==='function'?a():a);}};showTopics();


const mp=n.mealPlan ||= {objective:'recomp',checks:{}};
if(!['cut','bulk','recomp','maintain'].includes(mp.objective))mp.objective='recomp';
mp.checks ||= {};
const objectives={cut:['Emagrecimento','Priorize saciedade, vegetais e proteínas; ajuste a energia com orientação individual.'],bulk:['Hipertrofia','Inclua energia suficiente e proteínas distribuídas ao longo do dia.'],recomp:['Recomposição corporal','Combine treino de força, proteína e alimentação equilibrada.'],maintain:['Manutenção','Priorize variedade, regularidade e equilíbrio.']};
const objectiveLabels={cut:'Perder peso',bulk:'Ganhar massa muscular',recomp:'Reduzir gordura e ganhar músculos',maintain:'Manter o peso atual'};
// Educational measurement references, not recommended meal amounts.
// TBCA verified: rice BRC0018A, beans BRC0001T, chicken BRC0997F, fine oats (15 g).
// Other household equivalents are rounded illustrations: weigh the actual edible serving.
const portionRefs={
 cuscuz:['Cuscuz de milho cozido',25,'colher de sopa cheia','carb'],
 ovos:['Ovo preparado, sem casca',50,'unidade média','protein'],
 mamao:['Mamão sem casca e sementes',100,'fatia pequena','fruit'],
 arroz:['Arroz branco cozido',20,'colher de sopa cheia','carb'],
 feijao:['Feijão carioca cozido (grão e caldo)',80,'concha rasa','protein'],
 frango:['Peito de frango grelhado',100,'filé pequeno','protein'],
 carne:['Carne bovina preparada, sem osso',100,'bife pequeno','protein'],
 moida:['Carne moída cozida',25,'colher de sopa cheia','protein'],
 peixe:['Peixe preparado, sem espinhas',100,'filé pequeno','protein'],
 salada:['Salada de folhas e tomate',null,'À vontade, conforme fome e saciedade','veg'],
 legumes:['Legumes sem amido (ex.: abobrinha, chuchu, brócolis)',null,'À vontade, conforme fome e saciedade','veg'],
 couve:['Couve preparada',null,'À vontade, conforme fome e saciedade','veg'],
 abobora:['Abóbora cozida',null,'À vontade, conforme fome e saciedade','veg'],
 cenoura:['Cenoura cozida',null,'À vontade, conforme fome e saciedade','veg'],
 tomate:['Tomate',null,'À vontade, conforme fome e saciedade','veg'],
 iogurte:['Iogurte natural sem açúcar adicionado',170,'pote de 170 g (confira rótulo)','protein'],
 banana:['Banana sem casca',80,'unidade média','fruit'],
 fruta:['Fruta da estação (parte comestível)',100,'porção pesada de referência; tamanho varia','fruit'],
 doce:['Batata-doce cozida, sem casca',100,'pedaço médio','carb'],
 batata:['Batata cozida, sem casca',100,'unidade pequena','carb'],
 macaxeira:['Macaxeira cozida, sem casca',100,'pedaço médio','carb'],
 pao:['Pão integral',25,'fatia (confira rótulo)','carb'],
 aveia:['Aveia em flocos finos, seca',15,'colher de sopa cheia','carb'],
 mucarela:['Queijo muçarela',20,'fatia','protein'],
 coalho:['Queijo coalho',30,'fatia pequena','protein'],
 omelete:['Omelete preparado',50,'porção equivalente a um ovo, sem recheio','protein'],
 tapioca:['Goma de tapioca hidratada, antes do preparo',20,'colher de sopa cheia','carb'],
 azeite:['Azeite, se utilizado',5,'colher de chá (aprox.)','fat'],
 leite:['Leite pasteurizado',200,'copo de referência de 200 g; confira embalagem','protein'],
 maca:['Maçã sem miolo',130,'unidade média','fruit'],
 manga:['Manga sem casca e caroço',100,'fatia média','fruit'],
 laranja:['Laranja sem casca',130,'unidade média','fruit'],
 amendoim:['Amendoim torrado sem sal',15,'colher de sopa cheia','fat'],
 lentilha:['Lentilha cozida',80,'concha rasa (aprox.)','protein'],
 grao:['Grão-de-bico cozido',80,'concha rasa (aprox.)','protein'],
 macarrao:['Macarrão cozido',50,'colher de servir cheia (aprox.)','carb'],
 atun:['Atum em conserva drenado',30,'colher de sopa cheia (aprox.)','protein'],
 repolho:['Repolho cru ou cozido',null,'À vontade, conforme fome e saciedade','veg'],
 paoFrances:['Pão francês',50,'unidade de referência (pese a sua)','carb'],
 minas:['Queijo minas frescal',30,'fatia pequena (aprox.)','protein'],
 ricota:['Queijo ricota',30,'fatia pequena (aprox.)','protein'],
 prato:['Queijo prato',20,'fatia (aprox.)','protein'],
 requeijao:['Requeijão cremoso',20,'colher de sopa rasa (aprox.)','fat'],
 inhame:['Inhame cozido',100,'porção pesada de referência','carb'],
 feijaoVerde:['Feijão-verde cozido',80,'concha rasa (aprox.)','protein'],
 goiaba:['Goiaba crua',100,'porção pesada de referência','fruit'],
 abacaxi:['Abacaxi sem casca',100,'fatia pesada de referência','fruit'],
 melancia:['Melancia sem casca',100,'fatia pesada de referência','fruit'],
 cafe:['Café preparado',null,'Quantidade conforme preferência; confira adições','other']

};
// One source of truth for meal titles and ingredient measures. Each objective
// has seven days of different combinations, not a shared base plus suffixes.
const menus={
 cut:[
 'pao ovos mamao|arroz feijao frango salada|iogurte maca aveia|macaxeira peixe legumes',
 'aveia iogurte banana|batata lentilha peixe couve|manga coalho|arroz feijao omelete tomate',
 'tapioca frango laranja|macarrao moida repolho|leite banana|doce frango salada',
 'cuscuz ovos fruta|arroz grao frango abobora|iogurte mamao|batata peixe legumes',
 'macaxeira coalho manga|arroz feijao carne cenoura|maca amendoim iogurte|pao atun salada',
 'omelete pao fruta|doce lentilha peixe salada|iogurte banana aveia|macarrao frango tomate',
 'batata ovos laranja|arroz feijao moida repolho|mamao leite|cuscuz frango couve'
 ],
 bulk:[
 'aveia leite banana amendoim|arroz feijao carne abobora|pao ovos manga|macarrao frango salada',
 'cuscuz ovos coalho mamao|macarrao grao frango cenoura|iogurte aveia banana|arroz feijao peixe couve',
 'pao ovos manga iogurte|arroz lentilha moida salada|leite banana aveia|macaxeira frango legumes',
 'macaxeira ovos laranja|doce feijao peixe repolho|pao atun fruta|arroz grao carne salada',
 'tapioca frango banana leite|arroz feijao frango cenoura|iogurte manga amendoim|macarrao moida legumes',
 'batata ovos coalho fruta|macaxeira lentilha frango tomate|pao mucarela mamao|arroz feijao peixe abobora',
 'omelete pao mamao iogurte|macarrao grao carne salada|leite aveia maca|doce frango couve'
 ],
 recomp:[
 'tapioca ovos banana|macaxeira feijao peixe salada|iogurte manga amendoim|arroz lentilha frango legumes',
 'pao frango mamao|arroz grao frango tomate|leite aveia maca|doce carne couve',
 'macaxeira ovos fruta|batata feijao moida repolho|iogurte banana|macarrao atun salada',
 'aveia iogurte manga|arroz lentilha peixe cenoura|pao coalho laranja|macaxeira frango abobora',
 'omelete pao maca|macarrao grao carne salada|mamao iogurte aveia|arroz feijao frango legumes',
 'cuscuz ovos banana|arroz feijao frango couve|leite manga amendoim|batata peixe tomate',
 'doce coalho laranja|macaxeira lentilha moida salada|pao atun fruta|arroz grao omelete cenoura'
 ],
 maintain:[
 'cuscuz coalho manga|macarrao feijao peixe repolho|mamao iogurte|arroz feijao frango salada',
 'tapioca ovos maca|macaxeira lentilha carne legumes|pao mucarela fruta|batata frango tomate',
 'aveia leite mamao|arroz feijao frango abobora|banana amendoim|macaxeira peixe salada',
 'pao ovos banana|macarrao grao moida couve|iogurte fruta aveia|arroz lentilha omelete tomate',
 'batata coalho fruta|macaxeira feijao peixe cenoura|leite manga|macarrao frango legumes',
 'macaxeira ovos mamao|arroz grao carne repolho|pao mucarela fruta|doce peixe salada',
 'omelete tapioca manga|batata lentilha frango couve|iogurte maca aveia|arroz feijao peixe abobora'
 ]
};
const shortNames={cuscuz:'Cuscuz',ovos:'Ovos',mamao:'Mamão',arroz:'Arroz',feijao:'Feijão',frango:'Frango',carne:'Carne bovina',moida:'Carne moída',peixe:'Peixe',salada:'Salada',legumes:'Legumes variados',couve:'Couve',abobora:'Abóbora',cenoura:'Cenoura',tomate:'Tomate',iogurte:'Iogurte natural',banana:'Banana',fruta:'Fruta da estação',doce:'Batata-doce',batata:'Batata',macaxeira:'Macaxeira',pao:'Pão integral',aveia:'Aveia',mucarela:'Queijo muçarela',coalho:'Queijo coalho',omelete:'Omelete',tapioca:'Tapioca',azeite:'Azeite (opcional)',leite:'Leite',maca:'Maçã',manga:'Manga',laranja:'Laranja',amendoim:'Amendoim',lentilha:'Lentilha',grao:'Grão-de-bico',macarrao:'Macarrão',atun:'Atum',repolho:'Repolho',paoFrances:'Pão francês',minas:'Queijo minas frescal',ricota:'Ricota',prato:'Queijo prato',requeijao:'Requeijão cremoso',inhame:'Inhame',feijaoVerde:'Feijão-verde',goiaba:'Goiaba',abacaxi:'Abacaxi',melancia:'Melancia',cafe:'Café'};
function mealTitle(d,i,objective){
 return portionIds(d,i,objective).filter(id=>id!=='azeite').map(id=>shortNames[id]).join(' · ');
}
const portionGuidance={
 cut:'Emagrecimento: mantenha refeições completas; ajuste porções com base na fome, saciedade e orientação profissional, sem reduzir automaticamente os alimentos.',
 bulk:'Hipertrofia: o exemplo mostra a conversão de uma ou duas medidas de carboidrato; a necessidade real depende da rotina, apetite e orientação profissional.',
 recomp:'Recomposição: combine fontes de proteína, carboidratos e vegetais. O exemplo compara medidas de proteína, sem fixar meta individual.',
 maintain:'Manutenção: use as medidas como referência para organizar uma alimentação variada e ajustar as porções à rotina e à saciedade.'
};
// A second measure is a conversion example, not a target or a maximum.
function portionExample(id,objective){
 const [name,grams,measure,group]=portionRefs[id];
 if(grams===null)return {name,amount:measure,extra:''};
 const extra=(objective==='bulk'&&group==='carb')||(objective==='recomp'&&group==='protein')
   ? 'Duas medidas iguais ≈ '+(grams*2)+' g (exemplo de conversão).':'';
 return {name,amount:'1 '+measure+' ≈ '+grams+' g',extra};
}
function portionIds(d,i,objective){
 const ids=menus[objective][d].split('|')[i].split(' ');
 if(i===1||i===3){
   if(!ids.some(id=>portionRefs[id][3]==='veg'))ids.push('salada');
   ids.push('azeite');
 }
 return ids;
}
// TACO 4ª ed., tabela 1 (exceto coalho: TBCA BRC0048G): kcal, proteína, carboidrato, gordura por 100 g.
 // Cada entrada identifica a variedade/preparo usado na estimativa.
const swapNutrition={
 arroz:[128,2.5,28.1,0.2,'Arroz tipo 1 cozido','carboidratos'], // TACO 3
 cuscuz:[113,2.2,25.3,0.7,'Cuscuz de milho cozido com sal','carboidratos'],
 doce:[77,0.6,18.4,0.1,'Batata-doce cozida','carboidratos'],
 batata:[52,1.2,11.9,0,'Batata inglesa cozida','carboidratos'],
 macaxeira:[125,0.6,30.1,0.3,'Macaxeira cozida','carboidratos'],
 pao:[253,9.4,49.9,3.7,'Pão de forma integral','carboidratos'],
 aveia:[394,13.9,66.6,8.5,'Aveia em flocos seca','carboidratos'],
 banana:[98,1.3,26,0.1,'Banana prata crua','frutas'],
 mamao:[45,0.8,11.6,0.1,'Mamão formosa cru','frutas'],
 maca:[56,0.3,15.2,0,'Maçã Fuji com casca','frutas'],
 manga:[51,0.9,12.8,0.2,'Manga Tommy Atkins crua','frutas'],
 laranja:[37,1,8.9,0.1,'Laranja pera crua','frutas'],
 feijao:[76,4.8,13.6,0.5,'Feijão carioca cozido','leguminosas'],
 lentilha:[93,6.3,16.3,0.5,'Lentilha cozida','leguminosas'],
 frango:[159,32,0,2.5,'Peito de frango sem pele grelhado','proteínas'],
 peixe:[122,26.6,0,0.9,'Merluza assada','proteínas'],
 carne:[219,35.9,0,7.3,'Patinho sem gordura grelhado','proteínas'],
 ovos:[146,13.3,0.6,9.5,'Ovo de galinha cozido','proteínas'],
 paoFrances:[300,8,58.6,3.1,'Pão de trigo francês','carboidratos'], // TACO 53
 minas:[264,17.4,3.2,20.2,'Queijo minas frescal','queijos'], // TACO 461
 mucarela:[330,22.6,3,25.2,'Queijo muçarela','queijos'], // TACO 463
 prato:[360,22.7,1.9,29.1,'Queijo prato','queijos'], // TACO 467
 ricota:[140,12.6,3.8,8.1,'Queijo ricota','queijos'], // TACO 469
 requeijao:[257,9.6,2.4,23.4,'Requeijão cremoso','pastas'], // TACO 468
 coalho:[335,23.7,1.94,25.9,'Queijo coalho','queijos','TBCA BRC0048G']
};
function swapKey(d,objective){
 const date=new Date(monday);date.setDate(date.getDate()+d);
 return localDate(date)+'/'+objective;
}
function swapEstimate(base,target){
 if(!Object.hasOwn(swapNutrition,base)||!Object.hasOwn(swapNutrition,target))return null;
 const a=swapNutrition[base],b=swapNutrition[target],grams=portionRefs[base][1];
 if(a[5]!==b[5]||!grams)return null;
 const metric=['proteínas','leguminosas','queijos'].includes(a[5])?1:2;
 const raw=grams*a[metric]/b[metric];
 if(!Number.isFinite(raw)||raw<=0)return null;
 const adjusted=base===target?grams:Math.max(1,Math.round(raw));
 const values=b.slice(0,4).map(v=>Math.round(v*adjusted/100*10)/10);
 return {grams:adjusted,values,description:b[4],metric:metric===1?'proteína':'carboidrato',source:b[6]||'TACO 4ª ed.'};
}
function validMealSlot(d,i,objective){
 return Number.isInteger(d)&&d>=0&&d<7&&Number.isInteger(i)&&i>=0&&i<4&&Object.hasOwn(menus,objective);
}
function swapOptions(d,i,objective,base){
 if(!validMealSlot(d,i,objective)||!Object.hasOwn(swapNutrition,base))return [];
 const original=portionIds(d,i,objective);
 return Object.keys(swapNutrition).filter(id=>id!==base&&!original.includes(id)&&swapEstimate(base,id));
}
function storedSwap(d,i,objective,base){
 const id=mp.substitutions?.[swapKey(d,objective)]?.[i]?.[base];
 return swapOptions(d,i,objective,base).includes(id)?id:base;
}
function setSwap(d,i,objective,base,target){
 if(!validMealSlot(d,i,objective)||!portionIds(d,i,objective).includes(base)||!swapOptions(d,i,objective,base).length)return false;
 if(target!==base&&!swapOptions(d,i,objective,base).includes(target))return false;
 const entry=((mp.substitutions ||= {})[swapKey(d,objective)] ||= {});
 const meal=(entry[i] ||= {});
 if(target===base)delete meal[base];else meal[base]=target;
 save();return true;
}
function displayMealTitle(d,i,objective){
 return portionIds(d,i,objective).filter(id=>id!=='azeite').map(id=>shortNames[storedSwap(d,i,objective,id)]).join(' · ');
}
function swapMacroText(estimate){
 const [k,p,c,f]=estimate.values.map(v=>v.toLocaleString('pt-BR'));
 return k+' kcal · P '+p+' g · C '+c+' g · G '+f+' g';
}
function renderPortions(d,i,objective){
 return '<div style="padding:8px 0 12px 34px;display:grid;gap:8px;min-width:0;overflow-wrap:anywhere"><small class="muted">Medidas de referência · não são metas de consumo</small>'+portionIds(d,i,objective).map(id=>{
   const target=storedSwap(d,i,objective,id),item=portionExample(id,objective),options=swapOptions(d,i,objective,id);
   const name=target===id?item.name:swapNutrition[target][4];
   const estimate=swapEstimate(id,target);
   const selector=options.length?'<label style="display:grid;gap:4px;margin-top:6px"><small class="muted">Substituir '+escapeHtml(shortNames[id])+'</small><select data-swap="'+i+'/'+id+'" aria-label="Substituir '+escapeHtml(shortNames[id])+'" class="nutri-swap"><option value="'+id+'" '+(target===id?'selected':'')+'>Manter '+escapeHtml(shortNames[id])+'</option>'+options.map(option=>'<option value="'+option+'" '+(target===option?'selected':'')+'>'+escapeHtml(swapNutrition[option][4])+'</option>').join('')+'</select></label>':'';
   return '<div style="padding:8px 0;border-bottom:1px solid #354039"><strong style="font-size:13px">'+escapeHtml(name)+'</strong><br><span style="font-size:13px;color:#b4f65a">'+escapeHtml(target===id?item.amount:'≈ '+estimate.grams+' g (exemplo de troca)')+'</span>'+(target===id&&item.extra?'<br><small class="muted">'+escapeHtml(item.extra)+'</small>':'')+(target!==id?'<br><small class="muted">Original: '+escapeHtml(swapNutrition[id][4])+' · '+escapeHtml(swapMacroText(swapEstimate(id,id)))+'<br>Troca: '+escapeHtml(swapMacroText(estimate))+'<br>Fonte: '+escapeHtml(estimate.source)+' (original: '+escapeHtml(swapEstimate(id,id).source)+'). Aproxima '+estimate.metric+'; energia e demais nutrientes podem variar.</small>':'')+selector+'</div>';
 }).join('')+'</div>';
}
const swaps=[['Arroz, cuscuz, batata, macaxeira e tapioca','Alternativas de carboidratos; as porções não são equivalentes automaticamente.'],['Frango, peixe, carne e ovos','Escolha conforme preço e preferência; a quantidade de proteína varia.'],['Banana, mamão, maçã e frutas da estação','Varie conforme disponibilidade.'],['Feijão, lentilha e grão-de-bico','Alternativas de leguminosas; ajuste conforme tolerância.'],['Iogurte natural e queijo','Opções lácteas diferentes, não equivalentes em nutrientes. Confira restrições e rótulos.']];
const shoppingGroups={'Grãos e raízes':['Arroz','Feijão','Cuscuz','Aveia em flocos','Pão integral','Tapioca','Batata','Batata-doce','Macaxeira','Macarrão','Lentilha','Grão-de-bico','Pão francês','Inhame','Feijão-verde'],'Proteínas e laticínios':['Ovos','Frango','Carne moída','Carne bovina','Peixe','Iogurte natural sem açúcar adicionado','Queijo muçarela ou coalho','Queijo minas frescal','Ricota','Queijo prato','Requeijão cremoso','Leite','Atum','Amendoim'],'Temperos':['Azeite (se utilizado)'],'Frutas e verduras':['Banana','Mamão','Frutas da estação','Tomate','Folhas','Cenoura','Abóbora','Couve','Maçã','Manga','Laranja','Repolho','Legumes variados','Goiaba','Abacaxi','Melancia']};
const localDate=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const monday=new Date();monday.setHours(12,0,0,0);monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
let day=(new Date().getDay()+6)%7;
const mealPanel=document.createElement('div');mealPanel.className='form-card';document.querySelector('#page-nutri .page-intro').after(mealPanel);
function renderMealPlan(){
const openSections=Array.from(mealPanel.querySelectorAll('details')).map(d=>d.open);
const focused=mealPanel.contains(document.activeElement)?document.activeElement:null;
const focusKey=focused?Object.keys(focused.dataset).find(k=>['mealCheck','day','objective','shopping','swap'].includes(k)):null;
const focusValue=focusKey?focused.dataset[focusKey]:null;
const date=new Date(monday);date.setDate(date.getDate()+day);const key=localDate(date)+'/'+mp.objective;
const items=[0,1,2,3].map(i=>displayMealTitle(day,i,mp.objective));
const checked=mp.checks[key]||{};
const weekDone=menus[mp.objective].reduce((sum,_,i)=>{const d=new Date(monday);d.setDate(d.getDate()+i);const c=mp.checks[localDate(d)+'/'+mp.objective]||{};return sum+[0,1,2,3].filter(j=>c[j]===true).length;},0);
mealPanel.innerHTML='<span class="eyebrow">AURVIK MEAL PLAN · GRATUITO</span><h2>Alimente sua evolução.</h2><p class="muted">Modelos educativos para adultos. Cada objetivo apresenta sete dias com combinações variadas. Os alimentos não são exclusivos de um objetivo; todos podem fazer parte de uma alimentação equilibrada. Cada quantidade é uma referência de medida, não uma porção recomendada, limite ou prescrição. Ajuste com nutricionista; não destinado a menores, gestantes ou pessoas com condições clínicas sem orientação.</p><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0">'+Object.entries(objectives).map(([k,v])=>'<button type="button" class="train-btn" data-objective="'+k+'" aria-pressed="'+(k===mp.objective)+'" style="white-space:normal;overflow-wrap:anywhere;min-height:76px;padding:10px 8px;text-align:left;line-height:1.3;'+(k===mp.objective?'border:1px solid #b4f65a;color:#b4f65a':'')+'"><span style="display:block;color:var(--green);margin-bottom:6px">'+visualIcons[objectiveIcons[k]]+'</span><strong style="display:block;font-size:14px">'+v[0]+'</strong><span style="display:block;font-size:12px;font-weight:400;color:#b7c3ba;margin-top:5px">'+objectiveLabels[k]+'</span></button>').join('')+'</div><p>'+objectives[mp.objective][1]+'</p><div style="border:1px solid #354039;border-radius:12px;padding:12px;margin:12px 0"><strong>Porções e medidas caseiras</strong><p class="muted small">Não tem um ingrediente? Use Substituir. As trocas são gratuitas, estimadas para uma medida de referência e não representam metas de consumo.</p><p class="muted small">'+escapeHtml(portionGuidance[mp.objective])+'</p><p class="muted small">Vegetais sem amido: à vontade, conforme saciedade (não são isentos de calorias). Batata, batata-doce e macaxeira são fontes de carboidratos; milho também não entra na categoria livre. Use azeite e molhos com moderação: meça o azeite separadamente e pese o molho servido (em vez de presumir que uma colher tenha o mesmo peso para todos os molhos); confira o rótulo. Pesos referem-se à parte comestível e ao preparo indicado; utensílios variam.</p></div><div style="margin:16px 0"><div style="display:flex;justify-content:space-between;gap:8px"><strong>Progresso semanal</strong><small>'+weekDone+' / 28</small></div><progress aria-label="Refeições marcadas na semana" value="'+weekDone+'" max="28" style="width:100%;height:10px;accent-color:#b4f65a"></progress><p class="muted small">Acompanhe sua rotina sem obrigação de completar todas as refeições.</p></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:12px 0">'+['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((d,i)=>'<button type="button" class="train-btn" data-day="'+i+'" aria-pressed="'+(i===day)+'" style="padding:4px;min-height:44px;'+(i===day?'color:#b4f65a;border:1px solid #b4f65a':'')+'">'+d+'</button>').join('')+'</div><p class="muted">'+date.toLocaleDateString('pt-BR')+' · '+items.filter((_,i)=>checked[i]).length+' de 4 refeições marcadas</p>'+items.map((m,i)=>'<label style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #354039"><input type="checkbox" data-meal-check="'+i+'" '+(checked[i]?'checked':'')+' style="width:22px;height:22px;flex:none"><span><small>'+['Café da manhã','Almoço','Lanche','Jantar'][i]+'</small><br>'+escapeHtml(m)+'</span></label>'+renderPortions(day,i,mp.objective)).join('')+'<details style="margin-top:16px"><summary>Pré e pós-treino</summary><p>Antes: banana ou pão integral, conforme tolerância. Depois: uma das refeições com proteína e carboidratos. Nos dias de descanso, mantenha refeições equilibradas.</p></details><details style="margin-top:12px"><summary>Lista de compras básica</summary><p class="muted">Lista ampla de ingredientes dos cardápios. Marque apenas o que precisar; ajuste quantidades às porções e pessoas da casa.</p>'+Object.entries(shoppingGroups).map(([group,foods])=>'<h3>'+escapeHtml(group)+'</h3>'+foods.map(food=>'<label style="display:flex;align-items:center;gap:10px;min-height:44px"><input type="checkbox" data-shopping="'+escapeHtml(food)+'" '+(mp.shopping?.[localDate(monday)]?.[food]===true?'checked':'')+' style="width:22px;height:22px;flex:none"><span>'+escapeHtml(food)+'</span></label>').join('')).join('')+'</details><details style="margin-top:12px"><summary style="padding:12px 0;font-size:16px">Substituições econômicas</summary>'+swaps.map(([a,b])=>'<p><strong>'+escapeHtml(a)+'</strong><br><span class="muted">'+escapeHtml(b)+'</span></p>').join('')+'<p class="muted small">Use Substituir nos ingredientes disponíveis. As opções com dados TACO/TBCA aproximam um nutriente de referência, não são equivalentes em todos os nutrientes. Confira alergias, restrições, rótulos e preparo. Outros ingredientes ainda não têm troca calculada. P = proteína, C = carboidratos, G = gorduras.</p></details><details style="margin-top:12px"><summary style="padding:12px 0;font-size:16px">Como escolher os alimentos?</summary><p><strong>Iogurte natural:</strong> procure a versão sem açúcar adicionado. Pode ser integral ou desnatado, conforme sua preferência.</p><p><strong>Pão integral:</strong> confira a porcentagem de ingredientes integrais na embalagem.</p><p><strong>Queijo:</strong> muçarela, coalho, minas frescal ou ricota são opções. Escolha conforme preço e preferência; as porções podem variar.</p><p><strong>Zero, diet e light:</strong> zero indica ausência ou quantidade muito baixa do nutriente indicado; diet atende a restrições específicas; light indica redução de algum nutriente ou energia. Não são necessariamente mais saudáveis. Confira o rótulo.</p><p><strong>Aveia:</strong> prefira aveia em flocos sem açúcar adicionado.</p></details><details style="margin-top:12px"><summary>Referências e limites</summary><p>Guia Alimentar para a População Brasileira (Ministério da Saúde) e <a href="https://www.tbca.net.br/" target="_blank" rel="noopener noreferrer">TBCA</a>, medidas caseiras. <a href="https://www.gov.br/saude/pt-br/assuntos/saude-brasil/eu-quero-me-alimentar-melhor/Documentos/pdf/guia_alimentar_populacao_brasileira_2ed.pdf" target="_blank" rel="noopener noreferrer">Guia Alimentar</a>. Trocas calculadas: <a href="https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf" target="_blank" rel="noopener noreferrer">TACO, 4ª edição</a> e TBCA (queijo coalho BRC0048G), por 100 g de parte comestível. São exemplos arredondados, não recomendações de consumo; não incluem óleo ou ingredientes extras. Não garantem equivalência de fibras, minerais ou alergênicos. As trocas não alteram o diário nem as marcações. Não calcula necessidades energéticas nem monta dieta individual. Validação por nutricionista pendente.</p></details><p class="muted small">Marcar refeições não adiciona calorias ao diário. Registre as porções reais separadamente.</p>';
mealPanel.querySelectorAll('details').forEach((d,i)=>{if(openSections[i])d.open=true;});
if(focusKey){const next=Array.from(mealPanel.querySelectorAll('button,input,select')).find(el=>el.dataset[focusKey]===focusValue);next?.focus({preventScroll:true});}
}
mealPanel.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.objective&&Object.hasOwn(objectives,b.dataset.objective)){mp.objective=b.dataset.objective;save();renderMealPlan();}else if(/^[0-6]$/.test(b.dataset.day)){day=Number(b.dataset.day);renderMealPlan();}};
mealPanel.onchange=e=>{if(e.target.dataset.swap!==undefined){const [i,base]=e.target.dataset.swap.split('/');if(/^[0-3]$/.test(i)&&setSwap(day,Number(i),mp.objective,base,e.target.value))renderMealPlan();return;}if(e.target.dataset.shopping!==undefined){const food=e.target.dataset.shopping;if(!Object.values(shoppingGroups).flat().includes(food))return;((mp.shopping ||= {})[localDate(monday)] ||= {})[food]=e.target.checked;save();return;}if(!/^[0-3]$/.test(e.target.dataset.mealCheck)||typeof e.target.checked!=='boolean')return;const date=new Date(monday);date.setDate(date.getDate()+day);const key=localDate(date)+'/'+mp.objective;(mp.checks[key] ||= {})[e.target.dataset.mealCheck]=e.target.checked;save();renderMealPlan();};
renderMealPlan();
if(globalThis.AurvikPantry)globalThis.AurvikPantry.mount({nutri:n,refs:portionRefs,names:shortNames,nutrition:swapNutrition,anchor:mealPanel,save});

})();

