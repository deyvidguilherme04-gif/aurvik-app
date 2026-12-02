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
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
