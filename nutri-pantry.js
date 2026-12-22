/* AURVIK NUTRI — local, deterministic meal composition. No external AI or network. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AurvikPantry = api;
})(globalThis, function() {
  'use strict';
  const groups = { carb:'Grãos e raízes', protein:'Carnes, peixes e ovos', legume:'Leguminosas', dairy:'Leite e queijos', fruit:'Frutas', veg:'Verduras e legumes', fat:'Acompanhamentos', other:'Outros / sem classificação' };
  const meals = ['Café da manhã','Almoço','Lanche','Jantar','Pré-treino','Pós-treino'];
  const modes = ['available','habitual'];
  const aliases = { macaxeira:'aipim mandioca', mucarela:'mussarela mozarela queijo', coalho:'queijo', minas:'queijo', ricota:'queijo', prato:'queijo', paoFrances:'pão cacetinho pão de sal', inhame:'cará', feijaoVerde:'feijão verde', requeijao:'queijo creme' };
  const dairy = new Set(['leite','iogurte','coalho','mucarela','minas','ricota','prato']);
  const legumes = new Set(['feijao','lentilha','grao','feijaoVerde']);
  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const unique = xs => [...new Set(xs)];
  function catalogFrom(refs, names, nutrition) {
    return Object.entries(refs).map(([id,ref]) => {
      const entry = Object.hasOwn(nutrition,id) ? nutrition[id] : null;
      return {id,name:names[id]||ref[0],description:entry?.[4]||ref[0],group:dairy.has(id)?'dairy':legumes.has(id)?'legume':ref[3],aliases:aliases[id]||'',nutrition:entry?entry.slice(0,4):null,source:entry?(entry[6]||'TACO 4ª ed.'):null};
    });
  }
  function cleanName(value) {
    return typeof value==='string' ? value.trim().replace(/\s+/g,' ') : '';
  }
  function cleanWeights(raw, ids) {
    const out=Object.create(null);
    for(const id of ids) {
      const v=raw && Object.hasOwn(raw,id)?raw[id]:null;
      if(typeof v!=='string'&&typeof v!=='number')continue;
      const t=String(v).trim().replace(',','.');
      if(/^\d+(?:\.\d+)?$/.test(t)&&Number(t)>0&&Number(t)<=5000)out[id]=Number(t);
    }
    return out;
  }
  function readData(raw, base) {
    raw=raw && typeof raw==='object' && !Array.isArray(raw)?raw:{};
    const seen=new Set(base.map(x=>normalize(x.name)));
    const ids=new Set(base.map(x=>x.id));
    const custom=[];
    for(const item of Array.isArray(raw.custom)?raw.custom:[]) {
      if(custom.length>=60)break;
      const name=cleanName(item?.name);
      if(!name||name.length>60||!/[\p{L}\p{N}]/u.test(name)||!/^custom-[1-9]\d{0,5}$/.test(item?.id)||ids.has(item.id)||seen.has(normalize(name))||!Object.hasOwn(groups,item.group))continue;
      seen.add(normalize(name));ids.add(item.id);
      custom.push({id:item.id,name,group:item.group});
    }
    const validIds=value=>unique((Array.isArray(value)?value:[]).filter(id=>typeof id==='string'&&ids.has(id))).slice(0,120);
    const ideas=[];
    for(const idea of Array.isArray(raw.ideas)?raw.ideas:[]) {
      if(ideas.length>=30)break;
      const ingredients=validIds(idea?.ids);
      if(meals.includes(idea?.meal)&&ingredients.length&&!ideas.some(x=>x.meal===idea.meal&&x.ids.join('|')===ingredients.join('|')))ideas.push({meal:idea.meal,ids:ingredients,weights:cleanWeights(idea.weights,ingredients)});
    }
    return {version:1,available:validIds(raw.available),habitual:validIds(raw.habitual),custom,ideas};
  }
  function allFoods(base, data) {
    return [...base,...data.custom.map(item=>({...item,description:item.name,aliases:'',nutrition:null,source:null}))];
  }
  function addCustom(data, base, name, group, mode) {
    name=cleanName(name);
    if(!modes.includes(mode)||!Object.hasOwn(groups,group)||!name||name.length>60||!/[\p{L}\p{N}]/u.test(name))return {ok:false,message:'Informe um alimento válido, com até 60 caracteres.'};
    const existing=allFoods(base,data).find(f=>normalize(f.name)===normalize(name)||normalize(f.description)===normalize(name));
    if(existing) {
      if(!data[mode].includes(existing.id))data[mode].push(existing.id);
      return {ok:true,message:'Alimento já cadastrado, incluído na seleção.'};
    }
    if(data.custom.length>=60)return {ok:false,message:'Limite de 60 alimentos próprios. Remova um que não usa mais.'};
    let index=1;
    while(data.custom.some(f=>f.id==='custom-'+index))index++;
    const id='custom-'+index;
    data.custom.push({id,name,group});data[mode].push(id);
    return {ok:true,message:'Alimento adicionado. Sem composição nutricional verificada.'};
  }
  function filterFoods(foods, query, group) {
    const q=normalize(query);
    return foods.filter(f=>(!group||f.group===group)&&(!q||normalize([f.name,f.description,f.aliases].join(' ')).includes(q)));
  }
  function suggest(foods, selection, meal, variant=0, preferences=[]) {
    if(!meals.includes(meal)||!Array.isArray(selection))return {ids:[],missing:[],alternatives:[]};
    const selected=foods.filter(f=>selection.includes(f.id));
    const fav=new Set(Array.isArray(preferences)?preferences:[]);
    const byGroup=g=>selected.filter(f=>f.group===g).sort((a,b)=>Number(fav.has(b.id))-Number(fav.has(a.id)));
    const specs = meal==='Almoço'||meal==='Jantar'
      ? [['carb'],['legume'],['protein','dairy'],['veg'],['fat']]
      : meal==='Lanche'||meal==='Pré-treino'
        ? [['carb','fruit'],['dairy','protein','legume'],['fruit'],['fat']]
        : [['carb'],['protein','legume'],['dairy'],['fruit'],['fat']];
    // Rotate the available candidates in each slot; never infer an unavailable food.
    const rotation=Number.isSafeInteger(variant)&&variant>=0?variant:0;
    const ids=[];
    for(const spec of specs) {
      const candidates=spec.flatMap(byGroup).filter(f=>!ids.includes(f.id));
      if(candidates.length)ids.push(candidates[rotation%candidates.length].id);
    }
    const chosen=selected.filter(f=>ids.includes(f.id));
    const has=(...g)=>chosen.some(f=>g.includes(f.group));
    const main=meal==='Almoço'||meal==='Jantar';
    const missing=[];
    if(!has('carb','fruit'))missing.push('grãos, raízes ou frutas');
    if(!has('protein','dairy','legume'))missing.push('fontes de proteína');
    if(main&&!has('veg'))missing.push('verduras ou legumes');
    const alternatives=selected.filter(f=>!ids.includes(f.id)).map(f=>f.id);
    return {ids,missing,alternatives};
  }
  // Weight is explicitly entered by the user, not assigned from a goal or recommendation.
  function estimate(food, raw) {
    if(typeof raw!=='string'&&typeof raw!=='number')return null;
    const text=String(raw).trim().replace(',','.');
    if(!/^\d+(?:\.\d+)?$/.test(text))return null;
    const g=Number(text);
    if(!food?.nutrition||!Number.isFinite(g)||g<=0||g>5000||food.nutrition.length!==4||food.nutrition.some(n=>!Number.isFinite(n)||n<0))return null;
    return food.nutrition.map(n=>n*g/100);
  }
  function totals(foods, ids, weights) {
    if(!Array.isArray(ids)||!ids.length)return null;
    const values=ids.map(id=>estimate(foods.find(f=>f.id===id),weights[id]));
    if(values.some(v=>!v))return null;
    return values.reduce((acc,v)=>acc.map((n,i)=>n+v[i]),[0,0,0,0]);
  }
  function mount({nutri,refs,names,nutrition,anchor,save}) {
    const base=catalogFrom(refs,names,nutrition);
    const data=readData(nutri.pantry,base);
    const el=document.createElement('section');el.className='form-card pantry-card';el.id='nutri-pantry';el.setAttribute('aria-labelledby','pantry-title');
    anchor.before(el);
    el.innerHTML='<span class="eyebrow">AURVIK NUTRI · GRATUITO</span><h2 id="pantry-title">Monte sua refeição.</h2><p class="muted">Escolha o que você tem em casa ou já costuma comer. O motor inteligente local combina esses alimentos, sem precisar de internet ou IA externa.</p>'+
      '<div class="pantry-modes" aria-label="Origem dos alimentos"><button class="train-btn" type="button" data-mode="available" aria-pressed="true">Minha despensa</button><button class="train-btn" type="button" data-mode="habitual" aria-pressed="false">Meus hábitos</button></div>'+
      '<p class="muted small" id="pantry-mode-desc"></p><div class="pantry-filters"><label>Buscar alimento<input type="search" id="pantry-search" placeholder="Ex.: queijo, macaxeira..." autocomplete="off" maxlength="60"></label><label>Categoria<select id="pantry-group"><option value="">Todas</option>'+Object.entries(groups).map(([v,l])=>'<option value="'+v+'">'+esc(l)+'</option>').join('')+'</select></label></div>'+
      '<div class="pantry-heading"><strong>Selecione os alimentos</strong><span id="pantry-count" class="muted small" aria-live="polite"></span></div><div id="pantry-list" class="pantry-list" role="group" aria-label="Alimentos selecionáveis"></div>'+
      '<div class="pantry-selected"><p id="pantry-selection" class="muted small"></p><button type="button" class="train-btn" data-action="clear">Limpar seleção</button></div>'+
      '<details class="pantry-custom"><summary>Não encontrou um alimento? Adicionar</summary><p class="muted small">Inclua um alimento seu e indique a categoria. Não inventamos dados nutricionais de alimentos sem referência.</p><form id="pantry-custom-form" class="pantry-filters"><label>Nome do alimento<input name="food" required maxlength="60" placeholder="Ex.: queijo manteiga"></label><label>Categoria<select name="group">'+Object.entries(groups).map(([v,l])=>'<option value="'+v+'" '+(v==='other'?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label><button type="submit" class="train-btn">Adicionar à seleção</button></form><div id="pantry-custom-list"></div></details>'+
      '<div class="pantry-compose"><label>Qual refeição deseja montar?<select id="pantry-meal">'+meals.map(m=>'<option>'+esc(m)+'</option>').join('')+'</select></label><p class="muted small">As ideias não são dietas, não definem porções nem metas. Priorize os alimentos disponíveis para evitar compras desnecessárias.</p><button type="button" class="primary-btn" data-action="generate">Montar refeição</button><p id="pantry-status" role="status" class="small"></p><div id="pantry-result"></div></div>'+
      '<details class="pantry-saved"><summary>Minhas ideias salvas <span id="pantry-saved-count"></span></summary><div id="pantry-saved-list"></div></details><p class="muted small">Listas e ideias ficam neste navegador. Nenhuma informação é enviada. Estimativas educativas; confira alergênicos, rótulos e preparo. Validação por nutricionista pendente.</p>';
    const find=id=>el.querySelector('#'+id);
    let mode='available',variant=0,current=null,weights=Object.create(null),openedSaved=false;
    const foods=()=>allFoods(base,data);
    const lookup=id=>foods().find(f=>f.id===id);
    const selection=()=>data[mode];
    const say=message=>{find('pantry-status').textContent=message;};
    function persist() {
      // Only the new field is modified. No diary, targets, checklists or legacy substitutions.
      nutri.pantry={...(nutri.pantry&&typeof nutri.pantry==='object'?nutri.pantry:{}),...data};
      save();
    }
    function drawList(focusId) {
      const list=filterFoods(foods(),find('pantry-search').value,find('pantry-group').value);
      const selected=selection();
      const listEl=find('pantry-list'),previousScroll=listEl.scrollTop;
      listEl.innerHTML=list.length?list.map(f=>'<label class="pantry-food"><input type="checkbox" data-food="'+esc(f.id)+'" '+(selected.includes(f.id)?'checked':'')+'><span>'+esc(f.name)+'</span></label>').join(''):'<p class="muted">Nenhum alimento encontrado. Experimente outra busca ou adicione um alimento.</p>';
      find('pantry-count').textContent=selected.length+' selecionado(s)';
      find('pantry-selection').textContent=selected.length?selected.map(id=>lookup(id)?.name).filter(Boolean).join(' · '):'Nenhum alimento selecionado.';
      find('pantry-mode-desc').textContent=mode==='available'?'Marque somente o que está disponível agora. Seus hábitos não serão incluídos automaticamente.':'Marque os alimentos que fazem parte da sua rotina. A disponibilidade em casa não é presumida.';
      el.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
      el.querySelector('[data-action="generate"]').disabled=!selected.length;
      el.querySelector('[data-action="clear"]').disabled=!selected.length;
      listEl.scrollTop=focusId?previousScroll:0;
      if(focusId)Array.from(listEl.querySelectorAll('input')).find(i=>i.dataset.food===focusId)?.focus({preventScroll:true});
    }
    const format=values=>values.map(v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1})).map((v,i)=>v+[' kcal',' g P',' g C',' g G'][i]).join(' · ');
    function drawTotal() {
      if(!current)return;
      const output=find('pantry-total');if(!output)return;
      const values=totals(foods(),current.ids,weights);
      output.textContent=values?'Total estimado: '+format(values):'Total indisponível até informar os pesos de todos os alimentos com composição conhecida.';
      for(const id of current.ids) {
        const item=lookup(id),node=Array.from(el.querySelectorAll('[data-estimate]')).find(n=>n.dataset.estimate===id);
        if(!node)continue;
        const value=estimate(item,weights[id]);
        const input=Array.from(el.querySelectorAll('[data-weight]')).find(n=>n.dataset.weight===id);
        const invalid=!!input&&(input.validity.badInput||(input.value!==''&&!Object.hasOwn(cleanWeights(weights,[id]),id)));
        if(input)input.setAttribute('aria-invalid',String(invalid));
        if(invalid){node.textContent='Use um peso maior que zero e até 5000 g.';continue;}
        node.textContent=value?format(value):item.nutrition?'Informe o peso real em gramas.':'Sem composição verificada; não calculamos valores.';
      }
    }
    function drawResult() {
      const result=find('pantry-result');
      if(!current){result.innerHTML='';return;}
      const pool=selection().map(lookup).filter(Boolean),items=current.ids.map(lookup).filter(Boolean),remaining=pool.filter(f=>!current.ids.includes(f.id));
      const missing=assessment(items,current.meal);
      result.innerHTML='<div class="pantry-result-card"><h3 tabindex="-1" id="pantry-result-heading">'+esc(current.meal)+(openedSaved?' · ideia salva':' · ideia sugerida')+'</h3><p class="muted small">'+(openedSaved?'Revise a disponibilidade atual dos ingredientes.':'Apenas alimentos da seleção atual. Edite como preferir.')+'</p>'+(missing.length?'<p class="pantry-note">Nesta combinação não identificamos: '+esc(missing.join(', '))+'. Você pode complementar com outros alimentos conforme sua rotina. Não é uma avaliação nutricional completa.</p>':'')+
        (items.length?items.map(f=>'<div class="pantry-item"><div><strong>'+esc(f.name)+'</strong><small class="muted">'+esc(f.nutrition?f.description+' · '+f.source:'Composição não verificada')+'</small></div><button type="button" class="train-btn" data-remove="'+esc(f.id)+'" aria-label="Retirar '+esc(f.name)+'">Retirar</button>'+(f.nutrition?'<label class="pantry-weight">Peso real (g)<input type="number" min="0" max="5000" step="any" inputmode="decimal" data-weight="'+esc(f.id)+'" aria-describedby="pantry-estimate-'+esc(f.id)+'" aria-label="Peso de '+esc(f.name)+' em gramas" value="'+esc(weights[f.id]||'')+'"></label>':'')+'<small class="muted" data-estimate="'+esc(f.id)+'" id="pantry-estimate-'+esc(f.id)+'"></small></div>').join(''):'<p>Nenhum ingrediente nesta ideia. Adicione algum da seleção abaixo.</p>')+
        (remaining.length?'<label>Adicionar outro alimento selecionado<select id="pantry-add"><option value="">Escolher alimento</option>'+remaining.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join('')+'</select></label><button type="button" class="train-btn" data-action="add">Adicionar à refeição</button>':'')+
        '<p id="pantry-total" class="pantry-note" aria-live="polite"></p><p class="muted small">P = proteína, C = carboidratos, G = gorduras. Quantidades são informadas por você. Valores não incluem ingredientes ou óleo que não foram adicionados; não são metas.</p><div class="pantry-action-row">'+(!openedSaved?'<button type="button" class="train-btn" data-action="another">Outra combinação</button>':'')+'<button type="button" class="primary-btn" data-action="save-idea" '+(!items.length?'disabled':'')+'>Salvar ideia</button></div></div>';
      drawTotal();
    }
    function assessment(items,meal) {
      const has=(...gs)=>items.some(f=>gs.includes(f.group));
      const missing=[];
      if(!has('carb','fruit'))missing.push('grãos, raízes ou frutas');
      if(!has('protein','dairy','legume'))missing.push('fontes de proteína');
      if((meal==='Almoço'||meal==='Jantar')&&!has('veg'))missing.push('verduras ou legumes');
      return missing;
    }
    function drawSaved() {
      find('pantry-saved-count').textContent='('+data.ideas.length+')';
      find('pantry-saved-list').innerHTML=data.ideas.length?data.ideas.map((idea,i)=>'<div class="pantry-saved-item"><div><strong>'+esc(idea.meal)+'</strong><p class="muted small">'+esc(idea.ids.map(id=>(lookup(id)?.name||'')+(idea.weights?.[id]?' · '+idea.weights[id]+' g':'')).filter(Boolean).join(' · '))+'</p></div><div><button type="button" class="train-btn" data-open-idea="'+i+'">Abrir</button><button type="button" class="train-btn" data-delete-idea="'+i+'">Excluir</button></div></div>').join(''):'<p class="muted small">Ainda não há ideias salvas.</p>';
      find('pantry-custom-list').innerHTML=data.custom.map(f=>'<div class="pantry-saved-item"><span>'+esc(f.name)+'</span><button type="button" class="train-btn" data-delete-custom="'+esc(f.id)+'" aria-label="Excluir '+esc(f.name)+' do catálogo">Excluir</button></div>').join('');
    }
    function resetIdea(){current=null;weights=Object.create(null);openedSaved=false;variant=0;drawResult();}
    function generate(next) {
      if(!selection().length)return say('Selecione pelo menos um alimento.');
      const meal=find('pantry-meal').value;
      if(!meals.includes(meal))return;
      openedSaved=false;weights=Object.create(null);
      const prev=current?.ids.join('|');
      const result=suggest(foods(),selection(),meal,next?++variant:0,mode==='available'?data.habitual:[]);
      current={meal,ids:result.ids};
      drawResult();
      find('pantry-result-heading')?.focus({preventScroll:true});
      if(!result.ids.length)say('Alimentos sem classificação não são combinados automaticamente. Adicione-os manualmente à ideia.');
      else if(next&&prev===result.ids.join('|'))say('Não há outra combinação para esta seleção. Adicione mais alimentos ou edite a ideia.');
      else say('Ideia montada com os alimentos selecionados.');
    }
    find('pantry-search').addEventListener('input',()=>drawList());
    find('pantry-group').addEventListener('change',()=>drawList());
    find('pantry-meal').addEventListener('change',()=>{resetIdea();say('Escolha Montar refeição para gerar uma nova ideia.');});
    find('pantry-custom-form').addEventListener('submit',event=>{
      event.preventDefault();
      const f=event.target.elements, res=addCustom(data,base,f.food.value,f.group.value,mode);
      say(res.message);
      if(res.ok){persist();f.food.value='';find('pantry-search').value='';find('pantry-group').value='';resetIdea();drawList();drawSaved();}
    });
    el.addEventListener('change',e=>{
      const id=e.target.dataset.food;
      if(id&&lookup(id)&&typeof e.target.checked==='boolean'){
        data[mode]=e.target.checked?unique([...selection(),id]):selection().filter(x=>x!==id);
        persist();resetIdea();drawList(id);say('Seleção atualizada.');
      }
    });
    el.addEventListener('input',e=>{
      const id=e.target.dataset.weight;
      if(id&&current?.ids.includes(id)){weights[id]=e.target.value;drawTotal();}
    });
    el.addEventListener('click',event=>{
      const b=event.target.closest('button');if(!b||!el.contains(b))return;
      const d=b.dataset;
      if(modes.includes(d.mode)){if(mode!==d.mode){mode=d.mode;resetIdea();drawList();say('Seleção '+(mode==='available'?'da despensa':'de hábitos')+'.');}return;}
      if(d.action==='clear'){data[mode]=[];persist();resetIdea();drawList();say('Seleção limpa.');}
      else if(d.action==='generate'){variant=0;generate(false);}
      else if(d.action==='another')generate(true);
      else if(d.action==='add'&&current){const id=find('pantry-add')?.value;if(selection().includes(id)&&!current.ids.includes(id)){current.ids.push(id);drawResult();find('pantry-result-heading')?.focus({preventScroll:true});say('Alimento incluído na ideia.');}}
      else if(d.remove&&current?.ids.includes(d.remove)){current.ids=current.ids.filter(id=>id!==d.remove);delete weights[d.remove];drawResult();find('pantry-result-heading')?.focus({preventScroll:true});say('Alimento retirado da ideia.');}
      else if(d.action==='save-idea'&&current?.ids.length){
        const invalid=current.ids.find(id=>typeof weights[id]==='string'&&weights[id].trim()!==''&&!Object.hasOwn(cleanWeights(weights,[id]),id));
        if(invalid){say('Corrija o peso de '+lookup(invalid).name+' antes de salvar. Use um valor maior que zero e até 5000 g.');Array.from(el.querySelectorAll('[data-weight]')).find(n=>n.dataset.weight===invalid)?.focus();return;}
        const badInput=Array.from(el.querySelectorAll('[data-weight]')).find(n=>n.validity.badInput);
        if(badInput){say('Corrija o peso inválido antes de salvar.');badInput.focus();return;}
        const idea={meal:current.meal,ids:[...current.ids],weights:cleanWeights(weights,current.ids)};
        const existing=data.ideas.findIndex(x=>x.meal===idea.meal&&x.ids.join('|')===idea.ids.join('|'));
        if(existing>=0){data.ideas[existing]=idea;persist();drawSaved();return say('Ideia atualizada neste navegador.');}
        if(data.ideas.length>=30)return say('Limite de 30 ideias. Exclua uma para salvar outra.');
        data.ideas.unshift(idea);persist();drawSaved();say('Ideia salva neste navegador. Não foi registrada no diário.');
      } else if(/^\d+$/.test(d.openIdea)&&data.ideas[Number(d.openIdea)]) {
        const idea=data.ideas[Number(d.openIdea)];current={meal:idea.meal,ids:[...idea.ids]};weights=cleanWeights(idea.weights,idea.ids);openedSaved=true;find('pantry-meal').value=idea.meal;drawResult();say('Ideia salva aberta. Confira se ainda possui os ingredientes.');
        find('pantry-result-heading')?.focus({preventScroll:true});find('pantry-result').scrollIntoView({block:'start'});
      } else if(/^\d+$/.test(d.deleteIdea)&&data.ideas[Number(d.deleteIdea)]) {
        data.ideas.splice(Number(d.deleteIdea),1);persist();drawSaved();say('Ideia excluída.');
      } else if(d.deleteCustom&&data.custom.some(f=>f.id===d.deleteCustom)){
        if(data.ideas.some(idea=>idea.ids.includes(d.deleteCustom)))return say('Exclua primeiro as ideias salvas que utilizam este alimento.');
        data.custom=data.custom.filter(f=>f.id!==d.deleteCustom);
        for(const key of modes)data[key]=data[key].filter(id=>id!==d.deleteCustom);
        persist();resetIdea();drawList();drawSaved();say('Alimento próprio excluído.');
      }
    });
    drawList();drawSaved();
  }
  return {catalogFrom,readData,allFoods,addCustom,filterFoods,suggest,estimate,totals,mount,escape:esc};
});
