const $ = id => document.getElementById(id);
const COUNTRY_DATA = {
  "Россия": {gdp:2100,budget:320,stability:68,industry:72,military:82,focus:"промышленность и безопасность"},
  "США": {gdp:17400,budget:3500,stability:74,industry:78,military:96,focus:"технологии и международное влияние"},
  "Китай": {gdp:10400,budget:1800,stability:78,industry:91,military:79,focus:"промышленность и торговля"},
  "Германия": {gdp:3900,budget:400,stability:82,industry:88,military:48,focus:"экспорт и европейская интеграция"},
  "Франция": {gdp:2900,budget:390,stability:73,industry:76,military:65,focus:"европейская политика и безопасность"},
  "Великобритания": {gdp:3000,budget:420,stability:75,industry:73,military:68,focus:"торговля и внешняя политика"},
  "Украина": {gdp:130,budget:35,stability:52,industry:58,military:43,focus:"экономическая устойчивость"},
  "Япония": {gdp:4900,budget:800,stability:80,industry:86,military:54,focus:"технологии и торговля"},
  "Индия": {gdp:2000,budget:260,stability:66,industry:64,military:68,focus:"развитие и региональное влияние"},
  "Бразилия": {gdp:2400,budget:300,stability:67,industry:62,military:42,focus:"инфраструктура и региональная торговля"},
  "Турция": {gdp:950,budget:150,stability:61,industry:67,military:62,focus:"региональная дипломатия"},
  "Польша": {gdp:540,budget:85,stability:72,industry:66,military:48,focus:"экономический рост и безопасность"}
};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const fmt=d=>`${String(d.getUTCDate()).padStart(2,'0')}.${String(d.getUTCMonth()+1).padStart(2,'0')}.${d.getUTCFullYear()}`;
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={date:new Date(Date.UTC(2014,0,1)),countries:[],nations:{},orders:[],days:1,log:[]};

function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2500)}
function addLog(message){state.log.unshift({date:fmt(state.date),message});state.log=state.log.slice(0,150);renderLog()}
function renderLog(){$('log').innerHTML=state.log.map(x=>`<div class="log-item"><b>${escapeHtml(x.date)}</b><span>${escapeHtml(x.message)}</span></div>`).join('')||'<div class="empty">Записей пока нет.</div>'}
function createWorld(){
  state.nations={};
  Object.entries(COUNTRY_DATA).forEach(([name,data])=>state.nations[name]={...data,relations:{},player:state.countries.includes(name)});
  const names=Object.keys(state.nations);
  names.forEach(a=>names.forEach(b=>{if(a!==b)state.nations[a].relations[b]=0}));
}
function renderDashboard(){
  $('countryDashboard').innerHTML=Object.entries(state.nations).map(([name,n])=>`
  <article class="country-card"><div class="country-title"><strong>${escapeHtml(name)}</strong>${n.player?'<span class="pill">ИГРОК</span>':'<span class="npc-tag">МИРОВОЙ ИИ</span>'}</div>
  <div class="country-focus">${escapeHtml(n.focus)}</div>
  <div class="metric"><span>ВВП</span><b>${n.gdp.toLocaleString('ru-RU')} млрд $</b></div>
  <div class="metric"><span>Бюджет</span><b>${n.budget.toLocaleString('ru-RU')} млрд $</b></div>
  <div class="metric"><span>Стабильность</span><b>${n.stability}/100</b></div>
  <div class="metric"><span>Промышленность</span><b>${n.industry}/100</b></div>
  <div class="metric"><span>Военный потенциал</span><b>${n.military}/100</b></div></article>`).join('');
}
function renderOrders(){
  $('orders').innerHTML=state.orders.length?state.orders.map((o,i)=>`<div class="order-item"><b>Приказ ${i+1} · ${escapeHtml(o.country)}</b><span class="order-status">${escapeHtml(o.status==='processed'?'Обработан мировым ИИ':o.result||'Ожидает обработки')}</span>${o.analysis?.category?`<small class="order-category">Направление: ${escapeHtml(o.analysis.category)}</small>`:''}<p>${escapeHtml(o.text)}</p></div>`).join(''):'<div class="empty">Пока приказов нет.</div>';
}
function render(){
  const d=fmt(state.date);$('topDate').textContent=d;$('gameDate').textContent=d;
  $('p1Name').textContent=state.countries[0];$('p2Name').textContent=state.countries[1];
  $('orderCountry').innerHTML=state.countries.map(c=>`<option>${escapeHtml(c)}</option>`).join('');
  $('timePreview').textContent=`Следующая дата: ${fmt(new Date(state.date.getTime()+state.days*86400000))}`;
  renderDashboard();renderOrders();renderLog();
}
function classifyOrder(text){
  const t = text.toLowerCase().replace(/ё/g,"е");
  const rules = [
    {id:"diplomacy", label:"Дипломатия", patterns:[/переговор/,/дипломат/,/посол/,/отношен/,/союз/,/соглашен/,/встреч[уа]/,/саммит/,/посредничеств/,/договориться/,/налажив/]},
    {id:"education", label:"Образование и наука", patterns:[/образован/,/школ/,/университет/,/наук/,/исследован/,/учен/,/стипенд/,/обучен/,/технологическ.*центр/]},
    {id:"infrastructure", label:"Инфраструктура", patterns:[/дорог/,/мост/,/порт/,/аэропорт/,/железн/,/транспорт/,/инфраструктур/,/водоснабжен/,/электросет/,/энергетическ.*сет/]},
    {id:"economy", label:"Экономика и торговля", patterns:[/торгов/,/экспорт/,/импорт/,/предприним/,/бизнес/,/инвестиц/,/производств/,/промышлен/,/рынок/,/экономик/,/предприят/]},
    {id:"social", label:"Социальная политика", patterns:[/пенси/,/медицин/,/больниц/,/здравоохран/,/жиль/,/социал/,/пособи/,/зарплат/,/трудоустройств/,/населен/]},
    {id:"finance", label:"Финансы и налоги", patterns:[/налог/,/бюджет/,/расход/,/финансирован/,/субсид/,/государственн.*долг/,/денежн.*политик/,/инфляц/]},
    {id:"public_safety", label:"Общественная безопасность", patterns:[/общественн.*безопасност/,/полици/,/спасател/,/чс\b/,/чрезвычаин/,/правопоряд/,/кибербезопасност/]},
    {id:"environment", label:"Экология и ресурсы", patterns:[/эколог/,/загрязнен/,/лес/,/заповедник/,/климат/,/переработк/,/отход/,/водн.*ресурс/]},
    {id:"governance", label:"Государственное управление", patterns:[/реформ/,/министерств/,/правительств/,/чиновник/,/коррупц/,/выборн/,/администрац/,/законопроект/,/законодател/]},
    {id:"defense_policy", label:"Оборонная политика", patterns:[/оборон/,/военн/,/арм/,/безопасност/]}
  ];
  const matched = rules.filter(rule => rule.patterns.some(pattern => pattern.test(t)));
  const target = Object.keys(state.nations).find(name =>
    new RegExp(`(^|[^а-яё])${name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}([^а-яё]|$)`).test(t)
  );
  return {
    category: matched.length ? matched.map(x => x.label).join(" + ") : "Требуется уточнение",
    categoryIds: matched.map(x => x.id),
    target: target || null,
    confidence: matched.length > 1 ? "несколько направлений" : matched.length === 1 ? "предварительно определено" : "низкая",
    note: matched.length
      ? "Приказ сохранён без изменения показателей. Последствия будут рассчитаны после анализа мирового хода."
      : "Приказ сохранён без изменения показателей. В запросе для ChatGPT он будет отмечен как требующий уточнения."
  };
}
function processPlayerOrder(country,text){
  const analysis = classifyOrder(text);
  addLog(`${country}: получен приказ («${analysis.category}»). Показатели пока не изменены.`);
  return analysis;
}
function runWorldAI(months){
  const names=Object.keys(state.nations);
  for(let m=0;m<months;m++)names.forEach(name=>{
    const n=state.nations[name];if(n.player)return;const roll=Math.random();
    if(roll<.34){n.industry=clamp(n.industry+1,0,100);n.gdp+=Math.max(1,Math.round(n.gdp*.0015));addLog(`${name}: правительство направило ресурсы на развитие промышленности.`)}
    else if(roll<.58){n.stability=clamp(n.stability+(n.stability<65?1:0),0,100);n.budget=Math.max(0,n.budget-1);addLog(`${name}: утверждена социально-экономическая программа.`)}
    else if(roll<.78){n.budget+=1;addLog(`${name}: кабинет министров пересмотрел государственные расходы.`)}
    else{const partner=names.find(x=>x!==name);if(partner){n.relations[partner]=clamp(n.relations[partner]+1,-100,100);addLog(`${name}: проведена дипломатическая консультация с государством «${partner}».`)}}
  });
}
function makeAIRequest(){
  const pendingOrders = state.orders.filter(order => order.status !== "processed");
  const payload={
    task:"Ты — аналитический модуль политической стратегии WORLD ORDER. Проанализируй приказы игроков, состояние стран, ресурсы, отношения и последствия. Предлагай только мирные политические, дипломатические, экономические, общественные и институциональные решения. Не описывай боевые действия, применение оружия или тактические операции.",
    date:fmt(state.date),
    playerCountries:state.countries,
    nations:state.nations,
    pendingOrders:pendingOrders.map(o=>({
      country:o.country,
      text:o.text,
      preliminaryCategory:o.analysis?.category || "не определена",
      possibleTarget:o.analysis?.target || null
    })),
    recentLog:state.log.slice(0,20),
    responseFormat:{
      summary:"Краткий разбор ситуации на русском",
      changes:[{country:"Название страны",gdp:0,budget:0,stability:0,industry:0,military:0,relations:{"Другая страна":0}}],
      events:["Короткое событие для игрового журнала"],
      decisions:[{country:"Страна",text:"Что решила страна"}]
    },
    rules:"Верни ТОЛЬКО JSON без markdown. В changes указывай именно изменения показателей (дельты), а не новые значения. Для отношений указывай дельты от -10 до 10. Для gdp и budget — разумные дельты в млрд долларов. Для stability, industry и military — дельты от -5 до 5. Не добавляй страны, которых нет в nations. Не меняй показатели игрока без соответствующего приказа из pendingOrders. Не выдумывай, что приказ выполнен мгновенно: учитывай срок, стоимость, доступные ресурсы, политические ограничения и возможные компромиссы. Не добавляй неизвестные поля. Любые решения по безопасности описывай только на общем политическом и гражданском уровне, без оперативных или боевых подробностей."
  };
  return JSON.stringify(payload,null,2);
}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);toast('Запрос скопирован. Вставь его в ChatGPT.')}
  catch(e){$('aiRequest').value=text;$('aiRequest').focus();$('aiRequest').select();toast('Автокопирование недоступно — выдели текст и скопируй вручную.')}
}
function applyAIResponse(){
  let raw=$('aiResponse').value.trim();
  raw=raw.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  let data;try{data=JSON.parse(raw)}catch(e){toast('Не удалось прочитать JSON. Проверь ответ ИИ.');return}
  if(!data||!Array.isArray(data.changes)){toast('В ответе нет массива changes.');return}
  let applied=0;
  data.changes.forEach(change=>{
    const n=state.nations[change.country];if(!n)return;
    ['gdp','budget','stability','industry','military'].forEach(key=>{
      const delta=Number(change[key]);if(Number.isFinite(delta)){
        if(n.player&&key==='military')return;
        const limits={gdp:[0,1000000],budget:[0,1000000],stability:[0,100],industry:[0,100],military:[0,100]};
        n[key]=clamp(n[key]+delta,...limits[key]);
      }
    });
    if(change.relations&&typeof change.relations==='object'){
      Object.entries(change.relations).forEach(([other,delta])=>{if(n.relations[other]!==undefined&&Number.isFinite(Number(delta)))n.relations[other]=clamp(n.relations[other]+Number(delta),-100,100)});
    }
    applied++;
  });
  (Array.isArray(data.events)?data.events:[]).slice(0,12).forEach(e=>addLog(`Событие ИИ: ${String(e).slice(0,400)}`));
  (Array.isArray(data.decisions)?data.decisions:[]).slice(0,12).forEach(d=>{if(state.nations[d.country])addLog(`${d.country}: ${String(d.text||'принято решение').slice(0,400)}`)});
  if(data.summary)addLog(`Анализ ИИ: ${String(data.summary).slice(0,500)}`);
  state.orders.forEach(order=>{if(order.status!=="processed")order.status="processed";});
  state.orders.push({country:'Мировая симуляция',text:'Обработка хода языковой моделью',result:`Применён ответ ИИ: обновлено стран — ${applied}.`,status:"processed",createdAt:fmt(state.date)});
  $('aiResponse').value='';render();toast(`Ответ ИИ применён. Обновлено стран: ${applied}.`);
}
$('startGame').addEventListener('click',()=>{
  const a=$('country1').value,b=$('country2').value;if(a===b){toast('Выберите две разные страны.');return}
  state={date:new Date(Date.UTC(2014,0,1)),countries:[a,b],nations:{},orders:[],days:1,log:[]};
  createWorld();$('setup').hidden=true;$('game').hidden=false;addLog(`Партия создана. ${a} и ${b} выбраны игроками. Остальные государства управляются мировой симуляцией.`);render();window.scrollTo(0,0);
});
$('resetGame').addEventListener('click',()=>{if(confirm('Начать новую партию? Текущее сохранение останется, если вы его сохраняли.')){$('game').hidden=true;$('setup').hidden=false}});
$('addOrder').addEventListener('click',()=>{
  const text=$('orderText').value.trim();if(!text){toast('Сначала напишите приказ.');return}
  const country=$('orderCountry').value,analysis=processPlayerOrder(country,text);
  state.orders.push({country,text,analysis,result:analysis.note,status:"pending",createdAt:fmt(state.date)});
  $('orderText').value='';render();toast('Приказ сохранён. Показатели изменятся после анализа ИИ.');
});
$('makeAIRequest').addEventListener('click',()=>{if(!state.countries.length){toast('Сначала начни партию.');return}$('aiRequest').value=makeAIRequest();$('aiRequest').focus();$('aiRequest').select();toast('Запрос сформирован. Скопируй его и отправь в ChatGPT.')});
$('copyAIRequest').addEventListener('click',()=>{if(!$('aiRequest').value.trim())$('aiRequest').value=makeAIRequest();copyText($('aiRequest').value)});
$('applyAIResponse').addEventListener('click',applyAIResponse);
document.querySelectorAll('.time-option').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.time-option').forEach(x=>x.classList.remove('selected'));btn.classList.add('selected');state.days=Number(btn.dataset.days);render()}));
$('advanceTime').addEventListener('click',()=>{
  const oldMonth=state.date.getUTCMonth();state.date=new Date(state.date.getTime()+state.days*86400000);
  const elapsedMonths=Math.max(1,Math.round((state.date.getTime()-Date.UTC(state.date.getUTCFullYear(),oldMonth,1))/2592000000));
  runWorldAI(Math.min(3,elapsedMonths));addLog(`Игровое время продвинуто на ${state.days} дн. Приказы, ожидающие анализа, сохранены для мирового ИИ.`);render();toast('Дата обновлена.');
});
$('saveGame').addEventListener('click',()=>{localStorage.setItem('worldOrderSave',JSON.stringify({...state,date:state.date.toISOString()}));toast('Партия сохранена на этом устройстве.')});
window.addEventListener('load',()=>{
  const saved=localStorage.getItem('worldOrderSave');if(saved)try{const s=JSON.parse(saved);if(s.countries?.length===2){state={...s,date:new Date(s.date)};if(!state.nations||!Object.keys(state.nations).length)createWorld();$('setup').hidden=true;$('game').hidden=false;render();toast('Найдено сохранение партии.')}}catch(e){console.warn('Не удалось загрузить сохранение',e)}
});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
