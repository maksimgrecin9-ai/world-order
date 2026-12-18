const $ = id => document.getElementById(id);
const COUNTRY_DATA = {
  "Россия": {gdp: 2100, budget: 320, stability: 68, industry: 72, military: 82, focus: "промышленность и безопасность"},
  "США": {gdp: 17400, budget: 3500, stability: 74, industry: 78, military: 96, focus: "технологии и международное влияние"},
  "Китай": {gdp: 10400, budget: 1800, stability: 78, industry: 91, military: 79, focus: "промышленность и торговля"},
  "Германия": {gdp: 3900, budget: 400, stability: 82, industry: 88, military: 48, focus: "экспорт и европейская интеграция"},
  "Франция": {gdp: 2900, budget: 390, stability: 73, industry: 76, military: 65, focus: "европейская политика и безопасность"},
  "Великобритания": {gdp: 3000, budget: 420, stability: 75, industry: 73, military: 68, focus: "торговля и внешняя политика"},
  "Украина": {gdp: 130, budget: 35, stability: 52, industry: 58, military: 43, focus: "экономическая устойчивость"},
  "Япония": {gdp: 4900, budget: 800, stability: 80, industry: 86, military: 54, focus: "технологии и торговля"},
  "Индия": {gdp: 2000, budget: 260, stability: 66, industry: 64, military: 68, focus: "развитие и региональное влияние"},
  "Бразилия": {gdp: 2400, budget: 300, stability: 67, industry: 62, military: 42, focus: "инфраструктура и региональная торговля"},
  "Турция": {gdp: 950, budget: 150, stability: 61, industry: 67, military: 62, focus: "региональная дипломатия"},
  "Польша": {gdp: 540, budget: 85, stability: 72, industry: 66, military: 48, focus: "экономический рост и безопасность"}
};
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const fmt = d => `${String(d.getUTCDate()).padStart(2,'0')}.${String(d.getUTCMonth()+1).padStart(2,'0')}.${d.getUTCFullYear()}`;
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state = {date:new Date(Date.UTC(2014,0,1)), countries:[], nations:{}, orders:[], days:1, log:[]};

function toast(msg){ $('toast').textContent=msg; $('toast').classList.add('show'); setTimeout(()=>$('toast').classList.remove('show'),2400); }
function addLog(message){ state.log.unshift({date:fmt(state.date),message}); state.log=state.log.slice(0,150); renderLog(); }
function renderLog(){ $('log').innerHTML=state.log.map(x=>`<div class="log-item"><b>${x.date}</b><span>${escapeHtml(x.message)}</span></div>`).join('')||'<div class="empty">Записей пока нет.</div>'; }

function createWorld(){
  state.nations = {};
  Object.entries(COUNTRY_DATA).forEach(([name, data]) => {
    state.nations[name] = {...data, relations:{}, player:state.countries.includes(name)};
  });
  const names = Object.keys(state.nations);
  names.forEach(a => names.forEach(b => { if(a!==b) state.nations[a].relations[b] = 0; }));
}

function renderDashboard(){
  $('countryDashboard').innerHTML = Object.entries(state.nations).map(([name,n]) => `
    <article class="country-card">
      <div class="country-title"><strong>${escapeHtml(name)}</strong>${n.player?'<span class="pill">ИГРОК</span>':'<span class="npc-tag">МИРОВОЙ ИИ</span>'}</div>
      <div class="country-focus">${escapeHtml(n.focus)}</div>
      <div class="metric"><span>ВВП</span><b>${n.gdp.toLocaleString('ru-RU')} млрд $</b></div>
      <div class="metric"><span>Бюджет</span><b>${n.budget.toLocaleString('ru-RU')} млрд $</b></div>
      <div class="metric"><span>Стабильность</span><b>${n.stability}/100</b></div>
      <div class="metric"><span>Промышленность</span><b>${n.industry}/100</b></div>
      <div class="metric"><span>Военный потенциал</span><b>${n.military}/100</b></div>
    </article>`).join('');
}

function renderOrders(){
  $('orders').innerHTML = state.orders.length ? state.orders.map((o,i)=>`
    <div class="order-item"><b>Приказ ${i+1} · ${escapeHtml(o.country)}</b>
    <span class="order-status">${escapeHtml(o.result || 'Принят симуляцией')}</span>
    <p>${escapeHtml(o.text)}</p></div>`).join('') : '<div class="empty">Пока приказов нет.</div>';
}
function render(){
  const d=fmt(state.date);
  $('topDate').textContent=d; $('gameDate').textContent=d;
  $('p1Name').textContent=state.countries[0]; $('p2Name').textContent=state.countries[1];
  $('orderCountry').innerHTML=state.countries.map(c=>`<option>${escapeHtml(c)}</option>`).join('');
  $('timePreview').textContent=`Следующая дата: ${fmt(new Date(state.date.getTime()+state.days*86400000))}`;
  renderDashboard(); renderOrders(); renderLog();
}

function processPlayerOrder(country, text){
  const n=state.nations[country];
  const t=text.toLowerCase();
  let result='Приказ внесён в журнал. Симуляция пока не распознала конкретное направление.';
  if(/дорог|мост|порт|аэропорт|инфраструктур/.test(t)){
    n.gdp+=Math.max(1,Math.round(n.gdp*0.002)); n.budget=Math.max(0,n.budget-2); n.industry=clamp(n.industry+1,0,100);
    result='Инфраструктурная программа: бюджет −2 млрд $, промышленный потенциал +1.';
  } else if(/образован|школ|университет|наук|исследован/.test(t)){
    n.budget=Math.max(0,n.budget-2); n.stability=clamp(n.stability+1,0,100); n.industry=clamp(n.industry+1,0,100);
    result='Инвестиции в образование и науку: бюджет −2 млрд $, долгосрочный потенциал +1.';
  } else if(/торгов|соглашен|экспорт|импорт/.test(t)){
    n.gdp+=Math.max(1,Math.round(n.gdp*0.003)); n.budget+=1;
    result='Торговая инициатива: ожидаемый ВВП увеличен, бюджет +1 млрд $.';
  } else if(/налог|бюджет|расход|финансирован/.test(t)){
    n.budget=Math.max(0,n.budget-2); n.stability=clamp(n.stability+1,0,100);
    result='Бюджетное решение зарегистрировано: расходы −2 млрд $, стабильность +1.';
  } else if(/арм|оборон|безопасност|военн/.test(t)){
    n.budget=Math.max(0,n.budget-2); n.military=clamp(n.military+1,0,100);
    result='Оборонная программа: бюджет −2 млрд $, военный потенциал +1.';
  } else if(/переговор|дипломат|посол|отношен/.test(t)){
    n.stability=clamp(n.stability+1,0,100);
    result='Дипломатическая инициатива зарегистрирована: внутренняя стабильность +1.';
  }
  addLog(`${country}: ${result}`);
  return result;
}

function runWorldAI(months){
  const names=Object.keys(state.nations);
  for(let m=0;m<months;m++){
    names.forEach(name=>{
      const n=state.nations[name];
      if(n.player) return;
      const roll=Math.random();
      if(roll<0.34){
        n.industry=clamp(n.industry+1,0,100);
        n.gdp+=Math.max(1,Math.round(n.gdp*0.0015));
        addLog(`${name}: правительство направило ресурсы на развитие промышленности.`);
      } else if(roll<0.58){
        n.stability=clamp(n.stability+(n.stability<65?1:0),0,100);
        n.budget=Math.max(0,n.budget-1);
        addLog(`${name}: утверждена внутренняя социально-экономическая программа.`);
      } else if(roll<0.78){
        n.budget+=1;
        addLog(`${name}: кабинет министров пересмотрел государственные расходы.`);
      } else {
        const partner=names.find(x=>x!==name);
        if(partner){
          n.relations[partner]=clamp(n.relations[partner]+1,-100,100);
          addLog(`${name}: проведена дипломатическая консультация с государством «${partner}».`);
        }
      }
    });
  }
}

$('startGame').addEventListener('click',()=>{
  const a=$('country1').value,b=$('country2').value;
  if(a===b){toast('Выберите две разные страны.');return;}
  state={date:new Date(Date.UTC(2014,0,1)),countries:[a,b],nations:{},orders:[],days:1,log:[]};
  createWorld(); $('setup').hidden=true; $('game').hidden=false;
  addLog(`Партия создана. ${a} и ${b} выбраны игроками. Остальные государства управляются мировой симуляцией.`);
  render(); window.scrollTo(0,0);
});
$('resetGame').addEventListener('click',()=>{
  if(confirm('Начать новую партию? Текущее сохранение останется, если вы его сохраняли.')){
    $('game').hidden=true; $('setup').hidden=false;
  }
});
$('addOrder').addEventListener('click',()=>{
  const text=$('orderText').value.trim();
  if(!text){toast('Сначала напишите приказ.');return;}
  const country=$('orderCountry').value;
  const result=processPlayerOrder(country,text);
  state.orders.push({country,text,result,createdAt:fmt(state.date)});
  $('orderText').value=''; render(); toast('Приказ обработан базовой симуляцией.');
});
document.querySelectorAll('.time-option').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.time-option').forEach(x=>x.classList.remove('selected'));
  btn.classList.add('selected'); state.days=Number(btn.dataset.days); render();
}));
$('advanceTime').addEventListener('click',()=>{
  const oldMonth=state.date.getUTCMonth();
  state.date=new Date(state.date.getTime()+state.days*86400000);
  const elapsedMonths=Math.max(1,Math.round((state.date.getTime()-Date.UTC(state.date.getUTCFullYear(),oldMonth,1))/2592000000));
  runWorldAI(Math.min(3,elapsedMonths));
  addLog(`Игровое время продвинуто на ${state.days} дн.`);
  render(); toast('Мировая симуляция обновлена.');
});
$('saveGame').addEventListener('click',()=>{
  localStorage.setItem('worldOrderSave',JSON.stringify({...state,date:state.date.toISOString()}));
  toast('Партия сохранена на этом устройстве.');
});
window.addEventListener('load',()=>{
  const saved=localStorage.getItem('worldOrderSave');
  if(saved){
    try{
      const s=JSON.parse(saved);
      if(s.countries?.length===2){
        state={...s,date:new Date(s.date)};
        if(!state.nations || !Object.keys(state.nations).length) createWorld();
        $('setup').hidden=true; $('game').hidden=false; render(); toast('Найдено сохранение партии.');
      }
    }catch(e){console.warn('Не удалось загрузить сохранение',e);}
  }
});
if('serviceWorker'in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
