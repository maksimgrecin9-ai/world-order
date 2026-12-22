const $ = id => document.getElementById(id);
const COUNTRY_DATA = {
  "Россия": {gdp:2100,budget:320,stability:68,industry:72,military:82,tanks:9000,armored:18000,aircraft:1400,helicopters:900,focus:"промышленность и безопасность"},
  "США": {gdp:17400,budget:3500,stability:74,industry:78,military:96,tanks:6500,armored:39000,aircraft:13500,helicopters:5700,focus:"технологии и международное влияние"},
  "Китай": {gdp:10400,budget:1800,stability:78,industry:91,military:79,tanks:7500,armored:9000,aircraft:2900,helicopters:800,focus:"промышленность и торговля"},
  "Германия": {gdp:3900,budget:400,stability:82,industry:88,military:48,tanks:300,armored:5000,aircraft:400,helicopters:300,focus:"экспорт и европейская интеграция"},
  "Франция": {gdp:2900,budget:390,stability:73,industry:76,military:65,tanks:400,armored:6000,aircraft:600,helicopters:500,focus:"европейская политика и безопасность"},
  "Великобритания": {gdp:3000,budget:420,stability:75,industry:73,military:68,tanks:220,armored:5000,aircraft:850,helicopters:700,focus:"торговля и внешняя политика"},
  "Украина": {gdp:130,budget:35,stability:52,industry:58,military:43,tanks:700,armored:2500,aircraft:180,helicopters:120,focus:"экономическая устойчивость"},
  "Япония": {gdp:4900,budget:800,stability:80,industry:86,military:54,tanks:700,armored:3000,aircraft:600,helicopters:250,focus:"технологии и торговля"},
  "Индия": {gdp:2000,budget:260,stability:66,industry:64,military:68,tanks:3500,armored:8000,aircraft:2000,helicopters:700,focus:"развитие и региональное влияние"},
  "Бразилия": {gdp:2400,budget:300,stability:67,industry:62,military:42,tanks:200,armored:2500,aircraft:500,helicopters:300,focus:"инфраструктура и региональная торговля"},
  "Турция": {gdp:950,budget:150,stability:61,industry:67,military:62,tanks:2500,armored:8000,aircraft:500,helicopters:350,focus:"региональная дипломатия"},
  "Польша": {gdp:540,budget:85,stability:72,industry:66,military:48,tanks:900,armored:3000,aircraft:250,helicopters:150,focus:"экономический рост и безопасность"}
};
const MILITARY_GROUPS = [
  {title:'Личный состав',icon:'✦',items:[['Сухопутные войска','ground'],['Военно-воздушные силы','airForce'],['Военно-морской флот','navy'],['Резерв','reserve'],['Другие формирования','otherPersonnel']]},
  {title:'Бронетехника',icon:'▣',items:[['Основные боевые танки','tanks'],['Лёгкие танки','lightTanks'],['БМП','ifv'],['БТР','apc'],['Бронеавтомобили','armoredCars'],['Разведывательная техника','reconVehicles'],['Инженерная бронетехника','engineeringVehicles']]},
  {title:'Артиллерия',icon:'▤',items:[['Самоходные артиллерийские установки','spg'],['Самоходные гаубицы','spHowitzers'],['Буксируемые гаубицы','towedHowitzers'],['РСЗО','mlrs'],['Миномёты','mortars'],['Прочая артиллерия','otherArtillery']]},
  {title:'Авиация',icon:'✈',items:[['Истребители','fighters'],['Бомбардировщики','bombers'],['Штурмовики','attackAircraft'],['Транспортные самолёты','transportAircraft'],['Разведывательные самолёты','reconAircraft'],['Ударные вертолёты','attackHelicopters'],['Транспортные вертолёты','transportHelicopters'],['Беспилотные аппараты','uav']]},
  {title:'Военно-морской флот',icon:'≈',items:[['Авианосцы','carriers'],['Крейсеры','cruisers'],['Эсминцы','destroyers'],['Фрегаты','frigates'],['Корветы','corvettes'],['Подводные лодки','submarines'],['Десантные корабли','landingShips'],['Вспомогательные суда','supportShips']]},
  {title:'Прочие системы',icon:'⌁',items:[['Комплексы ПВО','airDefense'],['Береговая оборона','coastalDefense'],['Военные транспортные машины','militaryTrucks'],['Логистический транспорт','logisticsVehicles']]}
];
function buildMilitaryStats(base){
  const scale=Math.max(.12,base.military/80),round=(v)=>Math.max(0,Math.round(v*scale));
  return {personnel:{ground:round(base.tanks*115),airForce:round(base.aircraft*42),navy:round(base.helicopters*13),reserve:round(base.tanks*75),otherPersonnel:round(base.tanks*9)},equipment:{
    tanks:base.tanks,lightTanks:round(base.tanks*.06),ifv:round(base.armored*.31),apc:round(base.armored*.38),armoredCars:round(base.armored*.22),reconVehicles:round(base.armored*.035),engineeringVehicles:round(base.armored*.025),
    spg:round(base.tanks*.16),spHowitzers:round(base.tanks*.11),towedHowitzers:round(base.tanks*.13),mlrs:round(base.tanks*.045),mortars:round(base.tanks*.19),otherArtillery:round(base.tanks*.035),
    fighters:round(base.aircraft*.43),bombers:round(base.aircraft*.07),attackAircraft:round(base.aircraft*.12),transportAircraft:round(base.aircraft*.16),reconAircraft:round(base.aircraft*.06),attackHelicopters:round(base.helicopters*.43),transportHelicopters:round(base.helicopters*.47),uav:round(base.aircraft*.75),
    carriers:round(base.helicopters*.001),cruisers:round(base.helicopters*.004),destroyers:round(base.helicopters*.009),frigates:round(base.helicopters*.012),corvettes:round(base.helicopters*.018),submarines:round(base.helicopters*.008),landingShips:round(base.helicopters*.01),supportShips:round(base.helicopters*.025),
    airDefense:round(base.tanks*.08),coastalDefense:round(base.tanks*.012),militaryTrucks:round(base.armored*.42),logisticsVehicles:round(base.armored*.24)
  }};
}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const fmt=d=>`${String(d.getUTCDate()).padStart(2,'0')}.${String(d.getUTCMonth()+1).padStart(2,'0')}.${d.getUTCFullYear()}`;
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={date:new Date(Date.UTC(2014,0,1)),countries:[],nations:{},orders:[],days:1,log:[],selectedCountry:null};
let worldMap=null,worldLayer=null,mapReady=false,gameSpeed=0,lastTick=0,clockTimer=null;
const ISO_TO_COUNTRY={RUS:'Россия',USA:'США',CHN:'Китай',DEU:'Германия',FRA:'Франция',GBR:'Великобритания',UKR:'Украина',JPN:'Япония',IND:'Индия',BRA:'Бразилия',TUR:'Турция',POL:'Польша'};
const COUNTRY_TO_ISO=Object.fromEntries(Object.entries(ISO_TO_COUNTRY).map(([iso,name])=>[name,iso]));

function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2500)}
function addLog(message){state.log.unshift({date:fmt(state.date),message});state.log=state.log.slice(0,150);renderLog()}
function renderLog(){$('log').innerHTML=state.log.map(x=>`<div class="log-item"><b>${escapeHtml(x.date)}</b><span>${escapeHtml(x.message)}</span></div>`).join('')||'<div class="empty">Записей пока нет.</div>'}
function createWorld(){
  state.nations={};
  Object.entries(COUNTRY_DATA).forEach(([name,data])=>state.nations[name]={...data,militaryStats:buildMilitaryStats(data),relations:{},player:state.countries.includes(name)});
  const names=Object.keys(state.nations);
  names.forEach(a=>names.forEach(b=>{if(a!==b)state.nations[a].relations[b]=0}));
}
function countryIso(feature){const p=feature.properties||{};return p.ISO_A3||p.ADM0_A3||p.iso_a3||p.ISO3||'';}
function countryStyle(feature){
  const iso=countryIso(feature),name=ISO_TO_COUNTRY[iso],isPlayer=name&&state.nations[name]?.player,isSelected=name&&state.selectedCountry===name;
  return {color:isSelected?'#f4d27a':(isPlayer?'#8ed8ff':'#58758e'),weight:isSelected?2.8:1,opacity:.95,fillColor:isSelected?'#b98a35':(isPlayer?'#267db0':'#1c3449'),fillOpacity:isSelected?.88:(isPlayer?.78:.72)};
}
function selectMapCountry(name){
  if(!state.nations[name]){toast('Эта страна пока не входит в игровой список государств.');return;}
  state.selectedCountry=name;renderSelectedCountry();if(worldLayer)worldLayer.setStyle(countryStyle); 
}
function renderSelectedCountry(){
  const name=state.selectedCountry,n=name?state.nations[name]:null;
  const title=$('selectedCountryName'),role=$('selectedCountryRole'),stats=$('selectedCountryStats');
  if(!title||!role||!stats)return;
  const panel=$('mapCountryInfo');
  if(!n){if(panel)panel.hidden=true;stats.innerHTML='';return;}
  if(panel)panel.hidden=false;title.textContent=name;
  role.textContent=n.player?'Государство игрока':'Управляется мировой симуляцией';
  stats.innerHTML=`<span><small>ВВП</small><b>${n.gdp.toLocaleString('ru-RU')} млрд $</b></span><span><small>Бюджет</small><b>${n.budget.toLocaleString('ru-RU')} млрд $</b></span><span><small>Стабильность</small><b>${n.stability}/100</b></span><span><small>Промышленность</small><b>${n.industry}/100</b></span><span><small>Танки</small><b>${n.tanks.toLocaleString('ru-RU')}</b></span><span><small>Бронемашины</small><b>${n.armored.toLocaleString('ru-RU')}</b></span><span><small>Самолёты</small><b>${n.aircraft.toLocaleString('ru-RU')}</b></span><span><small>Вертолёты</small><b>${n.helicopters.toLocaleString('ru-RU')}</b></span>`;
}
async function initWorldMap(){
  const el=$('worldMap');if(!el||worldMap||!window.L)return;
  worldMap=L.map(el,{worldCopyJump:true,minZoom:1,maxZoom:7,zoomControl:true,attributionControl:true}).setView([22,8],2);
  window.baseMapLayer=L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{subdomains:'abcd',maxZoom:19,attribution:'&copy; OpenStreetMap &copy; CARTO'}).addTo(worldMap);
  try{
    const response=await fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson');
    if(!response.ok)throw new Error('Не удалось загрузить границы стран');
    const geo=await response.json();
    worldLayer=L.geoJSON(geo,{style:countryStyle,onEachFeature:(feature,layer)=>{
      const name=ISO_TO_COUNTRY[countryIso(feature)];
      if(name){layer.bindTooltip(name,{sticky:true,direction:'auto'});layer.on('click',()=>selectMapCountry(name));}
    }}).addTo(worldMap);
    mapReady=true;$('mapLoading')?.remove();
    renderSelectedCountry();worldMap.invalidateSize();
  }catch(error){
    const loading=$('mapLoading');if(loading)loading.textContent='Не удалось загрузить границы. Проверь интернет-соединение и перезапусти карту.';
    console.warn('World map:',error);
  }
}
function renderMilitaryStats(){
  const select=$('militaryCountry');if(!select)return;
  const current=select.value||state.countries[0]||Object.keys(state.nations)[0];
  if(select.options.length!==Object.keys(state.nations).length){select.innerHTML=Object.keys(state.nations).map(name=>`<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');}
  if(state.nations[current])select.value=current;
  const name=select.value,n=state.nations[name];if(!n)return;
  if(!n.militaryStats)n.militaryStats=buildMilitaryStats(n);
  const personnel=n.militaryStats.personnel,equipment=n.militaryStats.equipment;
  const total=Object.values(personnel).reduce((a,b)=>a+(Number(b)||0),0);
  $('militaryPersonnel').textContent=total.toLocaleString('ru-RU');
  const overview=[['Сухопутные войска',personnel.ground],['Авиационный персонал',personnel.airForce],['Морской персонал',personnel.navy],['Резерв',personnel.reserve]];
  $('militaryOverview').innerHTML=overview.map(([label,value])=>`<div class="military-kpi"><span>${label}</span><b>${Number(value).toLocaleString('ru-RU')}</b></div>`).join('');
  $('militaryCategories').innerHTML=MILITARY_GROUPS.map((group,index)=>{
    const source=index===0?personnel:equipment;
    return `<article class="military-category"><div class="military-category-head"><span class="military-category-icon">${group.icon}</span><b>${group.title}</b></div><div class="military-category-list">${group.items.map(([label,key])=>`<div class="military-row"><span>${label}</span><b>${(Number(source[key])||0).toLocaleString('ru-RU')}</b></div>`).join('')}</div></article>`;
  }).join('');
}
function renderDashboard(){
  const nations=Object.values(state.nations);
  const sum=key=>nations.reduce((total,n)=>total+(Number(n[key])||0),0);
  const stats=[['Государств в симуляции',nations.length],['Суммарный ВВП',`${sum('gdp').toLocaleString('ru-RU')} млрд $`],['Государственные бюджеты',`${sum('budget').toLocaleString('ru-RU')} млрд $`],['Танки',sum('tanks').toLocaleString('ru-RU')],['Бронемашины',sum('armored').toLocaleString('ru-RU')],['Самолёты',sum('aircraft').toLocaleString('ru-RU')],['Вертолёты',sum('helicopters').toLocaleString('ru-RU')]];
  $('globalStatsGrid').innerHTML=stats.map(([label,value])=>`<div class="global-stat"><span>${label}</span><b>${value}</b></div>`).join('');
}
function renderOrders(){
  $('orders').innerHTML=state.orders.length?state.orders.map((o,i)=>`<div class="order-item"><b>Приказ ${i+1} · ${escapeHtml(o.country)}</b><span class="order-status">${escapeHtml(o.result||'Ожидает обработки')}</span><p>${escapeHtml(o.text)}</p></div>`).join(''):'<div class="empty">Пока приказов нет.</div>';
}
function render(){
  const d=fmt(state.date);$('topDate').textContent=d;$('gameDate').textContent=d;
  const mainNation=state.nations[state.countries[0]];if(mainNation){$('topBudget').textContent=`${mainNation.budget.toLocaleString('ru-RU')} млрд`; $('topGDP').textContent=`${mainNation.gdp.toLocaleString('ru-RU')} млрд`; $('topStability').textContent=`${mainNation.stability}%`;}
  $('p1Name').textContent=state.countries[0];$('p2Name').textContent=state.countries[1];
  $('orderCountry').innerHTML=state.countries.map(c=>`<option>${escapeHtml(c)}</option>`).join('');
  renderDashboard();renderMilitaryStats();renderOrders();renderLog();renderSelectedCountry();if(!worldMap&&window.L)initWorldMap();else if(worldLayer)worldLayer.setStyle(countryStyle);
}
function processPlayerOrder(country,text){
  const n=state.nations[country],t=text.toLowerCase();let result='Приказ записан. Для его содержательной обработки сформируйте запрос ИИ ниже.';
  if(/дорог|мост|порт|аэропорт|инфраструктур/.test(t)){n.gdp+=Math.max(1,Math.round(n.gdp*.002));n.budget=Math.max(0,n.budget-2);n.industry=clamp(n.industry+1,0,100);result='Локальная модель: инфраструктурная программа, бюджет −2 млрд $, промышленность +1.'}
  else if(/образован|школ|университет|наук|исследован/.test(t)){n.budget=Math.max(0,n.budget-2);n.stability=clamp(n.stability+1,0,100);n.industry=clamp(n.industry+1,0,100);result='Локальная модель: инвестиции в образование и науку, бюджет −2 млрд $, стабильность и промышленность +1.'}
  else if(/торгов|соглашен|экспорт|импорт/.test(t)){n.gdp+=Math.max(1,Math.round(n.gdp*.003));n.budget+=1;result='Локальная модель: торговая инициатива, ВВП и бюджет немного увеличены.'}
  else if(/налог|бюджет|расход|финансирован/.test(t)){n.budget=Math.max(0,n.budget-2);n.stability=clamp(n.stability+1,0,100);result='Локальная модель: бюджетное решение, расходы −2 млрд $, стабильность +1.'}
  else if(/арм|оборон|безопасност|военн/.test(t)){n.budget=Math.max(0,n.budget-2);n.military=clamp(n.military+1,0,100);result='Локальная модель: оборонная программа, бюджет −2 млрд $, военная готовность +1.'}
  else if(/переговор|дипломат|посол|отношен/.test(t)){n.stability=clamp(n.stability+1,0,100);result='Локальная модель: дипломатическая инициатива, стабильность +1.'}
  addLog(`${country}: ${result}`);return result;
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
  const payload={
    task:"Проанализируй ход в политической стратегии WORLD ORDER. Учитывай интересы стран, ресурсы, отношения и последствия. Предлагай только мирные политические, дипломатические, экономические и общественные решения. Не описывай реальные боевые действия.",
    date:fmt(state.date),playerCountries:state.countries,
    nations:state.nations,orders:state.orders.slice(-12),recentLog:state.log.slice(0,20),
    responseFormat:{
      summary:"Краткий разбор ситуации на русском",
      changes:[{country:"Название страны",gdp:0,budget:0,stability:0,industry:0,military:0,relations:{"Другая страна":0}}],
      events:["Короткое событие для игрового журнала"],
      decisions:[{country:"Страна",text:"Что решила страна"}]
    },
    rules:"Верни ТОЛЬКО JSON без markdown. В changes указывай именно изменения показателей (дельты), а не новые значения. Для отношений указывай дельты от -10 до 10. Для gdp и budget — разумные дельты в млрд долларов. Для stability, industry и military — дельты от -5 до 5. Не добавляй страны, которых нет в nations. Не меняй показатели игрока без прямого приказа. Не добавляй неизвестные поля."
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
  state.orders.push({country:'Мировая симуляция',text:'Обработка хода языковой моделью',result:`Применён ответ ИИ: обновлено стран — ${applied}.`,createdAt:fmt(state.date)});
  $('aiResponse').value='';render();toast(`Ответ ИИ применён. Обновлено стран: ${applied}.`);
}
$('startGame').addEventListener('click',()=>{
  const a=$('country1').value,b=$('country2').value;if(a===b){toast('Выберите две разные страны.');return}
  state={date:new Date(Date.UTC(2014,0,1)),countries:[a,b],nations:{},orders:[],days:1,log:[],selectedCountry:null};
  createWorld();gameSpeed=0;document.querySelectorAll('.speed-button').forEach(b=>b.classList.toggle('active',b.dataset.speed==='0'));$('clockState').textContent='ПАУЗА';$('setup').hidden=true;$('game').hidden=false;addLog(`Партия создана. ${a} и ${b} выбраны игроками. Остальные государства управляются мировой симуляцией.`);render();window.scrollTo(0,0);
});
$('militaryCountry').addEventListener('change',renderMilitaryStats);
$('toggleGlobalStats').addEventListener('click',()=>{const panel=$('globalStatsPanel');panel.hidden=!panel.hidden;$('toggleGlobalStats').textContent=panel.hidden?'Показать глобальную статистику':'Скрыть глобальную статистику';});
$('resetGame').addEventListener('click',()=>{if(confirm('Начать новую партию? Текущее сохранение останется, если вы его сохраняли.')){$('game').hidden=true;$('setup').hidden=false}});
$('addOrder').addEventListener('click',()=>{
  const text=$('orderText').value.trim();if(!text){toast('Сначала напишите приказ.');return}
  const country=$('orderCountry').value,result=processPlayerOrder(country,text);
  state.orders.push({country,text,result,createdAt:fmt(state.date)});$('orderText').value='';render();toast('Приказ записан. Теперь можно передать его ИИ.');
});
$('makeAIRequest').addEventListener('click',()=>{if(!state.countries.length){toast('Сначала начни партию.');return}$('aiRequest').value=makeAIRequest();$('aiRequest').focus();$('aiRequest').select();toast('Запрос сформирован. Скопируй его и отправь в ChatGPT.')});
$('copyAIRequest').addEventListener('click',()=>{if(!$('aiRequest').value.trim())$('aiRequest').value=makeAIRequest();copyText($('aiRequest').value)});
$('applyAIResponse').addEventListener('click',applyAIResponse);
$('mapMode').addEventListener('change',e=>{const mode=e.target.value;if(window.baseMapLayer&&worldMap){worldMap.removeLayer(window.baseMapLayer);const urls={political:'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',physical:'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',economic:'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',industry:'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',stability:'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'};window.baseMapLayer=L.tileLayer(urls[mode],{subdomains:'abcd',maxZoom:19,attribution:'&copy; OpenStreetMap &copy; CARTO'}).addTo(worldMap);worldLayer?.setStyle(feature=>{const iso=countryIso(feature),name=ISO_TO_COUNTRY[iso],n=name&&state.nations[name];if(mode==='economic'&&n)return {...countryStyle(feature),fillColor:n.gdp>3000?'#3e9b86':n.gdp>1000?'#8a9b48':'#9b7442'};if(mode==='industry'&&n)return {...countryStyle(feature),fillColor:n.industry>75?'#3c9c8b':n.industry>55?'#8c9d4c':'#a36d42'};if(mode==='stability'&&n)return {...countryStyle(feature),fillColor:n.stability>75?'#3c9c8b':n.stability>55?'#8c9d4c':'#a34c48'};return countryStyle(feature)});}});
document.querySelectorAll('.game-nav [data-open]').forEach(btn=>btn.addEventListener('click',()=>{const target=btn.dataset.open;document.querySelectorAll('.drawer-panel').forEach(p=>p.classList.toggle('open',p.dataset.drawer===target&&!p.classList.contains('open')));if(worldMap)setTimeout(()=>worldMap.invalidateSize(),120)}));
document.querySelectorAll('.speed-button').forEach(btn=>btn.addEventListener('click',()=>{gameSpeed=Number(btn.dataset.speed);document.querySelectorAll('.speed-button').forEach(b=>b.classList.toggle('active',b===btn));$('clockState').textContent=gameSpeed?'СКОРОСТЬ '+gameSpeed:'ПАУЗА';lastTick=performance.now()}));

clockTimer=setInterval(()=>{if(!gameSpeed||!state.countries.length)return;const now=performance.now();if(!lastTick)lastTick=now;const elapsed=now-lastTick;lastTick=now;const dayMs=9000/gameSpeed;state._timeRemainder=(state._timeRemainder||0)+elapsed;if(state._timeRemainder>=dayMs){const days=Math.floor(state._timeRemainder/dayMs);state._timeRemainder%=dayMs;state.date=new Date(state.date.getTime()+days*86400000);if(state.date.getUTCDate()===1)runWorldAI(1);render();}} ,250);
$('saveGame').addEventListener('click',()=>{localStorage.setItem('worldOrderSave',JSON.stringify({...state,date:state.date.toISOString()}));toast('Партия сохранена на этом устройстве.')});
window.addEventListener('load',()=>{
  const saved=localStorage.getItem('worldOrderSave');
  if(saved)try{
    const s=JSON.parse(saved);
    if(s.countries?.length===2){
      state={...s,date:new Date(s.date),selectedCountry:s.selectedCountry??null};
      if(!state.nations||!Object.keys(state.nations).length)createWorld();
      else Object.entries(COUNTRY_DATA).forEach(([name,base])=>{
        if(state.nations[name]){
          Object.entries(base).forEach(([k,v])=>{if(state.nations[name][k]===undefined)state.nations[name][k]=v});
          if(!state.nations[name].militaryStats)state.nations[name].militaryStats=buildMilitaryStats(state.nations[name]);
        }
      });
      $('setup').hidden=true;$('game').hidden=false;render();toast('Найдено сохранение партии.');
    }
  }catch(e){console.warn('Не удалось загрузить сохранение',e)}
});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
