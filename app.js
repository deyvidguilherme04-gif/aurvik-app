const KEY = "aurvik_v1_demo";
const $ = (id) => document.getElementById(id);
const today = new Date();
const isoToday = new Date(today.getTime() - today.getTimezoneOffset()*60000).toISOString().slice(0,10);
let state = JSON.parse(localStorage.getItem(KEY) || '{"profile":{"name":"","goal":"Recomposição"},"weights":[],"workouts":[],"measures":[]}');

function save(){ localStorage.setItem(KEY, JSON.stringify(state)); render(); }
function toast(message){ const el=$("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2200); }
function dateLabel(value){ if(!value)return ""; return new Date(value+"T12:00:00").toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"}); }
function navigate(page){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));
  document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
$("profileShortcut").addEventListener("click",()=>navigate("profile"));
$("todayLabel").textContent = today.toLocaleDateString("pt-BR",{day:"2-digit",month:"long"});
$("workoutDate").value=isoToday; $("weightDate").value=isoToday; $("measureDate").value=isoToday;

$("profileForm").addEventListener("submit",e=>{
  e.preventDefault();
  state.profile={name:$("nameInput").value.trim(),age:$("ageInput").value, height:$("heightInput").value, startWeight:$("startWeightInput").value, goal:$("goalInput").value};
  save(); toast("Perfil atualizado!");
});
$("weightForm").addEventListener("submit",e=>{
  e.preventDefault(); const value=Number($("weightInput").value);
  if(value<20||value>400)return toast("Confira o peso informado.");
  state.weights.push({value,date:$("weightDate").value||isoToday});
  state.weights.sort((a,b)=>a.date.localeCompare(b.date)); $("weightInput").value="";
  save(); toast("Peso registrado!");
});
$("workoutForm").addEventListener("submit",e=>{
  e.preventDefault(); const name=$("workoutName").value.trim(); if(!name)return;
  state.workouts.push({name,date:$("workoutDate").value||isoToday,notes:$("workoutNotes").value.trim()});
  state.workouts.sort((a,b)=>b.date.localeCompare(a.date)); $("workoutName").value=""; $("workoutNotes").value="";
  save(); toast("Treino registrado!");
});
$("measureForm").addEventListener("submit",e=>{
  e.preventDefault(); const record={date:$("measureDate").value||isoToday,waist:$("waistInput").value,chest:$("chestInput").value,hip:$("hipInput").value};
  if(!record.waist&&!record.chest&&!record.hip)return toast("Informe pelo menos uma medida.");
  state.measures.push(record); state.measures.sort((a,b)=>b.date.localeCompare(a.date));
  ["waistInput","chestInput","hipInput"].forEach(id=>$(id).value=""); save(); toast("Medidas registradas!");
});
function render(){
  renderCheckin();
  const p=state.profile||{};
  $("headerName").textContent=p.name?`Olá, ${p.name}`:"Olá, atleta";
  $("nameInput").value=p.name||""; $("ageInput").value=p.age||""; $("heightInput").value=p.height||""; $("startWeightInput").value=p.startWeight||""; $("goalInput").value=p.goal||"Recomposição";
  const latest=state.weights[state.weights.length-1];
  $("homeWeight").textContent=latest?latest.value.toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1}):"—";
  $("latestWeight").textContent=latest?latest.value.toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1}):"—";
  $("latestDate").textContent=latest?dateLabel(latest.date):"Nenhum registro ainda";
  $("weightHint").textContent=latest?`Último registro em ${dateLabel(latest.date)}`:"Registre seu primeiro peso";
  $("homeWorkouts").textContent=state.workouts.length;
  $("homeGoal").textContent=p.goal||"Recomposição";
  $("weightList").innerHTML=state.weights.length? [...state.weights].reverse().map(w=>`<div class="record-item"><div><strong>Registro de peso</strong><small>${dateLabel(w.date)}</small></div><span class="record-value">${w.value.toLocaleString("pt-BR")} kg</span></div>`).join(""):'<div class="empty-state">Registre seu peso para começar a visualizar seu histórico.</div>';
  $("workoutList").innerHTML=state.workouts.length?state.workouts.map(w=>`<div class="record-item"><div><strong>${escapeHtml(w.name)}</strong><small>${dateLabel(w.date)}${w.notes?" · "+escapeHtml(w.notes):""}</small></div><span class="record-value">✓</span></div>`).join(""):'<div class="empty-state">Seus treinos aparecerão aqui depois do primeiro registro.</div>';
  $("measureList").innerHTML=state.measures.map(m=>`<div class="record-item"><div><strong>Medidas · ${dateLabel(m.date)}</strong><small>${m.waist?"Cintura "+m.waist+" cm · ":""}${m.chest?"Peitoral "+m.chest+" cm · ":""}${m.hip?"Quadril "+m.hip+" cm":""}</small></div><span class="record-value">＋</span></div>`).join("");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

const checkin = state.checkin ||= {days:{},goal:null};
let checkinWeek=0;
const checkinDate=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
function checkinDates(offset=0){
 const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7+offset*7);
 return Array.from({length:7},(_,i)=>{const x=new Date(d);x.setDate(x.getDate()+i);return checkinDate(x);});
}
function checkinRecorded(date){return (state.workouts||[]).some(w=>w.date===date)||(state.train?.sessions||[]).some(w=>w.date===date);}
function checkinConfirmed(date){return checkinRecorded(date)||checkin.days[date]===true;}
function checkinGoal(){return Math.min(7,Math.max(1,Number(checkin.goal||state.train?.settings?.days||4)||4));}
const checkinPanel=document.createElement('section');checkinPanel.className='form-card';checkinPanel.style.marginBottom='16px';
document.querySelector('#page-home .welcome-row').after(checkinPanel);
function renderCheckin(){
 const dates=checkinDates(checkinWeek),now=checkinDate(new Date()),goal=checkinGoal(),count=dates.filter(d=>d<=now&&checkinConfirmed(d)).length;
 checkinPanel.innerHTML=`<span class="eyebrow">AURVIK CHECK-IN</span><h2>Sua frequência semanal.</h2><p class="muted">Marque os dias em que treinou.</p><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><button type="button" class="train-btn" data-check-week="-1" aria-label="Semana anterior">‹</button><small>${dateLabel(dates[0])} – ${dateLabel(dates[6])}</small><button type="button" class="train-btn" data-check-week="1" aria-label="Próxima semana" ${checkinWeek>=0?'disabled':''}>›</button></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:12px 0">${dates.map((d,i)=>{const auto=checkinRecorded(d),on=d<=now&&checkinConfirmed(d);return `<button type="button" class="train-btn" data-check-date="${d}" aria-label="${dateLabel(d)}${auto?' — treino registrado':''}" aria-pressed="${on}" ${d>now||auto?'disabled':''} style="margin:0;padding:8px 0;min-width:0;min-height:52px;${on?'background:var(--green);color:var(--bg);opacity:1':''}"><small>${['SEG','TER','QUA','QUI','SEX','SÁB','DOM'][i]}</small><strong style="display:block">${on?'✓':'○'}</strong></button>`}).join('')}</div><strong style="color:var(--green);font-size:24px">${count}/${goal}</strong> <small>dias da meta semanal</small><progress aria-label="Progresso da meta semanal" value="${Math.min(count,goal)}" max="${goal}" style="display:block;width:100%;accent-color:var(--green);margin:8px 0"></progress><label>Meta semanal <select id="checkinGoal">${Array.from({length:7},(_,i)=>`<option value="${i+1}" ${goal===i+1?'selected':''}>${i+1} dias</option>`).join('')}</select></label><p class="muted">Treinos registrados são marcados automaticamente. Dias sem marcação não significam descanso confirmado.</p>`;
}
checkinPanel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.checkWeek){checkinWeek=Math.min(0,checkinWeek+Number(b.dataset.checkWeek));renderCheckin();}else if(b.dataset.checkDate){const d=b.dataset.checkDate;if(d>checkinDate(new Date())||checkinRecorded(d))return;if(checkin.days[d])delete checkin.days[d];else checkin.days[d]=true;save();checkinPanel.querySelector('[data-check-date="'+d+'"]')?.focus();}});
checkinPanel.addEventListener('change',e=>{if(e.target.id==='checkinGoal'){checkin.goal=Number(e.target.value);save();checkinPanel.querySelector('#checkinGoal')?.focus();}});

render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
