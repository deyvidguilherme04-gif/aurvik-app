(() => {
const home=document.getElementById('page-home');
const panel=document.createElement('section');
panel.className='form-card';
panel.style.cssText='margin:0 0 24px;background:linear-gradient(135deg,#19271d,#101412);border:1px solid #354b36';
home.querySelector('.hero-card').before(panel);
const css=document.createElement('style');css.textContent='.ev-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:16px 0}.ev-tile{background:#101412;border-radius:14px;padding:14px}.ev-bar{height:8px;background:#303b32;border-radius:8px;overflow:hidden;margin:12px 0}.ev-bar span{display:block;height:100%;background:#b4f65a;border-radius:8px}.ev-progress{position:sticky;top:0;z-index:3;background:#18231b;padding:12px;border-radius:12px;margin-bottom:12px}.ev-timer{font-size:24px;font-weight:700;color:#b4f65a}';document.head.append(css);
function weekStart(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);}
function refresh(){const t=state.train||{},sessions=t.sessions||[],goal=t.settings?.days||4,week=sessions.filter(s=>s.date>=weekStart()&&s.date<=isoToday),next=t.plan?.[t.next||0],count=week.length;panel.innerHTML='<span class="eyebrow">EVOLUTION 1.2 · SUA SEMANA</span><h2>'+count+' / '+goal+' treinos</h2><div class="ev-bar"><span style="width:'+Math.min(100,count/goal*100)+'%"></span></div><div class="ev-grid"><div class="ev-tile"><small>Séries concluídas</small><h2>'+week.reduce((n,s)=>n+s.exercises.reduce((a,e)=>a+e.logs.filter(l=>l.done&&l.reps>0).length,0),0)+'</h2></div><div class="ev-tile"><small>Dias ativos</small><h2>'+new Set(week.map(s=>s.date)).size+'</h2></div></div><span class="eyebrow">PRÓXIMA SESSÃO</span><h2>'+escapeHtml(t.active?.name||next?.name||'Monte seu planejamento')+'</h2><p class="muted">'+(next?next.exercises.length+' exercícios planejados':'Escolha sua rotina na aba Treinos')+'</p><button class="primary-btn" id="evGo">'+(t.active?'Continuar treino':next?'Ver próximo treino':'Montar treino')+' <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle;flex-shrink:0"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>';document.getElementById('evGo').onclick=()=>{navigate('training');const active=document.getElementById('activeSession');if(active)active.scrollIntoView();};}
let deadline=0, timerNode=null;
function tick(){if(timerNode&&timerNode.isConnected){const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));timerNode.textContent=deadline?(s?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'Descanso concluído'):'Pronto';}}
function enhance(){refresh();const active=document.getElementById('activeSession');if(!active)return;let bar=active.querySelector('.ev-progress');if(!bar){bar=document.createElement('div');bar.className='ev-progress';bar.innerHTML='<strong id="evSets"></strong><div class="ev-bar"><span></span></div><div class="ev-timer" aria-live="polite">Pronto</div><button type="button" class="train-btn" id="evStop">Encerrar descanso</button>';active.prepend(bar);bar.querySelector('#evStop').onclick=()=>{deadline=0;tick();};}timerNode=bar.querySelector('.ev-timer');const logs=state.train.active.exercises.flatMap(e=>e.logs),done=logs.filter(l=>l.done&&l.reps>0).length;bar.querySelector('#evSets').textContent=done+' de '+logs.length+' séries';bar.querySelector('.ev-bar span').style.width=(logs.length?done/logs.length*100:0)+'%';tick();}
const root=document.getElementById('trainApp');root.addEventListener('change',e=>{if(e.target.dataset.log==='done'&&e.target.checked){deadline=Date.now()+state.train.active.exercises[Number(e.target.dataset.i)].rest*1000;}enhance();});root.addEventListener('click',e=>{if(e.target.closest('[data-action]')){if(!state.train.active)deadline=0;enhance();}});root.addEventListener('submit',()=>enhance());setInterval(tick,1000);enhance();

const body=document.createElement('section');body.className='form-card';panel.after(body);
const muscleGroups={'Peito':['Supino reto','Supino com halteres','Flexão de braços'],'Costas':['Puxada frontal','Remada baixa','Remada com halteres'],'Quadríceps':['Agachamento','Leg press','Agachamento goblet'],'Posterior e glúteos':['Mesa flexora','Levantamento romeno','Elevação pélvica'],'Ombros':['Desenvolvimento com halteres','Elevação lateral'],'Bíceps':['Rosca direta','Rosca alternada'],'Tríceps':['Tríceps na polia','Tríceps francês'],'Panturrilhas':['Panturrilha em pé','Panturrilha sentada'],'Abdômen':['Abdominal no solo','Abdominal reverso']};
let selected='Peito';
function drawBody(){const counts=Object.fromEntries(Object.keys(muscleGroups).map(g=>[g,0]));for(const s of state.train?.sessions||[]){if(s.date<weekStart()||s.date>isoToday)continue;for(const e of s.exercises){const g=Object.keys(muscleGroups).find(g=>muscleGroups[g].includes(e.name));if(g)counts[g]+=e.logs.filter(l=>l.done&&l.reps>0).length;}}
function figure(back) {
  const id = back ? 'titanBack' : 'titanFront';
  const gradient = (name, light, mid, dark) =>
    `<linearGradient id="${id}${name}" x2="95%" y2="42%"><stop stop-color="${mid}"/><stop offset=".28" stop-color="${light}"/><stop offset=".78" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;
  const part = (group, d) => {
    const active = selected === group;
    const fill = !group ? 'base' : counts[group] ? 'green' : 'steel';
    return `<path d="${d}" fill="url(#${id}${fill})" stroke="${active?'#eaffc9':'#101714'}" stroke-width="${active?1.15:.65}" stroke-linejoin="round" ${group ? 'data-muscle="'+group+'" style="cursor:pointer"' : ''}/>`;
  };
  const upper = back ? [
    part('Costas','M73 36L66 45L50 51Q64 55 72 75L79 94V46Z'),
    part('Costas','M51 58Q62 59 72 77L78 94L65 88L49 74Z'),
    part('Costas','M49 79Q60 89 77 96L65 119L60 134L56 111Z'),
    part('Costas','M78 99Q66 117 64 136L79 150Z'),
    part('Tríceps','M36 78Q44 78 47 87L41 103L39 89Q36 104 29 109Q28 94 36 78Z')
  ] : [
    part('Peito','M51 59Q65 52 78 61L79 81Q72 90 57 85L46 78Z'),
    part('Bíceps','M37 79Q48 80 46 91Q43 104 32 111Q29 93 37 79Z'),
    part('Abdômen','M54 86L66 90L64 99L55 94ZM55 97L64 102L63 112L57 106ZM58 109L63 115L66 138L56 127Z'),
    part('Abdômen','M67 89L79 86V99L66 100ZM66 102L79 101V113L65 112ZM65 114L79 115V127L66 125ZM66 127L79 129V151Q69 142 66 127Z')
  ];
  const lower = back ? [
    part('Posterior e glúteos','M54 140Q61 130 78 149L79 165Q75 177 51 168Q48 155 54 140Z'),
    part('Posterior e glúteos','M51 170Q56 175 62 175L68 206L58 226Q51 206 51 170ZM64 175L78 170Q77 199 71 222L69 205Z'),
    part('Panturrilhas','M61 231Q47 248 56 268Q65 266 64 249L68 231Q79 250 70 264L65 269L65 250Z')
  ] : [
    part('Quadríceps','M54 144Q44 177 55 204L61 214Q54 185 62 163ZM63 153Q74 166 68 189L64 212Q55 188 63 153ZM78 166L75 210Q70 223 66 214L72 184Z'),
    part(null,'M58 218Q65 214 72 220L68 231L61 229ZM57 234Q49 247 57 271L61 289L61 258ZM71 234Q76 250 67 285L64 252Z')
  ];
  const half = [
    part(null,'M80 31L72 32L69 44L49 51Q32 54 33 77L27 109Q20 116 18 132L14 151L8 161L7 169L13 162L11 177L16 181L23 167L22 154L37 125L41 112L49 87L57 116L55 132Q46 155 49 185L56 219L56 233Q49 247 54 265L59 294L57 304L47 313Q45 319 63 317L70 314L69 294L74 260L72 229L76 204L80 165Z'),
    part(null,'M27 112L36 115L17 152Q18 127 27 112ZM39 112L35 127L21 151Z'),
    part('Ombros','M33 80Q30 58 47 53L58 54Q48 60 45 76Z'),
    ...upper, ...lower
  ].join('');
  return `<svg viewBox="0 0 160 328" style="width:100%;max-width:210px;display:block;margin:auto" aria-hidden="true">
    <defs>${gradient('base','#66716f','#404947','#29322f')}${gradient('steel','#929e9b','#586562','#293330')}${gradient('green','#c5ff80','#68ce74','#146342')}</defs>
    <ellipse cx="80" cy="317" rx="49" ry="5" fill="#090e0c"/>
    ${half}<g transform="translate(160 0) scale(-1 1)">${half}</g>
    ${part(null,'M80 5Q62 5 65 25L68 35L76 42H84L92 35L95 25Q98 5 80 5Z')}
    <path pointer-events="none" fill="none" stroke="#c2d2cc" opacity=".33" stroke-width=".8" d="${back?'M70 32Q80 27 90 32M80 45V141':'M68 22L76 24M92 22L84 24M80 24L78 30H82M76 35H84M70 42L80 56L90 42'}"/>
  </svg>`;
}
body.innerHTML='<span class="eyebrow">AURVIK TITAN · ANATOMY EDITION</span><h2>Seus músculos na semana</h2><p class="muted">Verde indica séries concluídas na semana. O contorno claro mostra a seleção. Toque no mapa ou escolha um grupo abaixo.</p><div style="display:flex;justify-content:center;gap:6px;text-align:center;background:radial-gradient(ellipse at center,#26392a,#101412 75%);border-radius:18px;padding:10px;margin-bottom:14px"><div style="flex:1;min-width:0">'+figure(false)+'<p>Frente</p></div><div style="flex:1;min-width:0">'+figure(true)+'<p>Costas</p></div></div><div style="display:flex;flex-wrap:wrap;gap:8px">'+Object.keys(counts).map(g=>'<button type="button" class="train-btn" data-muscle="'+g+'" aria-pressed="'+(selected===g)+'" style="min-height:44px;white-space:normal;'+(selected===g?'border:1px solid #b4f65a;color:#b4f65a':'')+'">'+g+' · '+counts[g]+'</button>').join('')+'</div><p role="status" style="margin-top:14px"><strong>'+selected+': '+counts[selected]+(counts[selected]===1?' série concluída':' séries concluídas')+'</strong></p><p class="muted small">Contamos séries com repetições positivas em treinos finalizados, apenas no grupo principal. Registros manuais ficam de fora. O mapa não mede recuperação.</p>';}
body.addEventListener('click',e=>{const g=e.target.closest('[data-muscle]')?.dataset.muscle;if(g&&muscleGroups[g]){const keyboardTarget=e.target.closest('button');
selected=g;
drawBody();
if(keyboardTarget) body.querySelector('button[aria-pressed="true"]').focus({preventScroll:true});}});root.addEventListener('click',drawBody);drawBody();

})();