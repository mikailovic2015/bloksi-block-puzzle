
const $=s=>document.querySelector(s),app=$('#app'),overlay=$('#overlay'),key='bloksi:v2',canVibrate=typeof navigator.vibrate==='function';
const defaults=()=>({size:'8×8',appearance:'normal',classicDifficulty:'normal',sound:true,effects:true,vibrate:canVibrate,scores:{},progress:{},figurePool:Array(6).fill(null),custom:{w:8,h:8,fill:10,crystals:false,combo:true,event:0,limit:0,pool:0}});
let data=defaults();try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const hadSharedGemWallet='gems' in data||Object.values(data.progress||{}).some(level=>level&&'gems' in level);delete data.gems;for(const level of Object.values(data.progress||{}))if(level)delete level.gems;
if(!['normal','child'].includes(data.appearance))data.appearance='normal';
if(!['easy','normal','hard','expert'].includes(data.classicDifficulty))data.classicDifficulty='normal';
if(!Array.isArray(data.figurePool))data.figurePool=Array(6).fill(null);else data.figurePool=Array.from({length:6},(_,i)=>data.figurePool[i]||null);
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{notify('Хранилище недоступно — прогресс только в памяти')}}
if(hadSharedGemWallet)save();
const colors=[['#74cfff','#2885ff','#1861db'],['#ffc0c4','#ff556d','#da3654'],['#ffe988','#ffb322','#e78a10'],['#85f5ce','#1ac9a1','#0ba780'],['#d1a1ff','#9958f7','#703bda'],['#82efff','#26c4ea','#079ac5']];
const paint=i=>`--l:${colors[i][0]};--c:${colors[i][1]};--d:${colors[i][2]}`,cube=i=>`<div class="cube" style="${paint(i)}"></div>`;
const icons={sound:'<path d="M11 4 5 9H2v6h3l6 5z" fill="currentColor"/><path d="M15 8q4 4 0 8m3-12q8 8 0 16"/>',vibrate:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 8v8m18-8v8M12 18h.1"/>',settings:'<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M9 1h6l.7 3 2 .9 2.8-1.1 3 5-2.4 2v2.5l2.4 2-3 5-2.8-1.1-2 .9L15 23H9l-.7-3-2-.9-2.8 1.1-3-5 2.4-2v-2.5L.5 8.8l3-5 2.8 1.1 2-.9zM12 7.5a4.5 4.5 0 1 0 .01 9A4.5 4.5 0 0 0 12 7.5"/>',trophy:'<g stroke="#ef9712"><path d="M6 5H2q0 8 7 8m9-8h4q0 8-7 8M12 15v5m-5 1h10"/><path fill="#ffce32" d="M5 3h14q0 13-7 13T5 3Z"/><path stroke="#fff5a2" d="M8 6l.5 3"/></g>',help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01"/>',next:'<path d="m9 5 7 7-7 7" stroke-width="4"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="5"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'};
function icon(i,n=24){return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[i]}</svg>`}
const patterns=['1','11','111','1/1','1/1/1','11/11','10/11','01/11','11/10','11/01','1111','1/1/1/1','111/010','010/111','10/11/10','01/11/01','110/011','011/110','10/10/11','01/01/11','111/111','11/11/11','111/111/111','100/100/111','001/001/111','11111','1/1/1/1/1','010/111/010','101/111','10/01','100/010/001','111/101/111'];
function cells(s){return s.split('/').flatMap((r,y)=>[...r].flatMap((v,x)=>v==='1'?[[x,y]]:[]))}
$('#decor').innerHTML=[[10,23,-16,2,13],[89,23,15,0,23],[2,55,13,4,5],[96,53,-13,1,16],[14,84,15,3,24],[86,85,-12,4,12]].map(([x,y,a,c,k])=>`<div class="scatter" style="left:${x}%;top:${y}%;--a:${a}deg;${paint(c)};font-size:clamp(27px,4.4vw,72px)">${cells(patterns[k]).map(([i,j])=>`<div class="cube" style="grid-area:${j+1}/${i+1};width:1em;height:1em"></div>`).join('')}</div>`).join('')+[[20,40],[77,67],[80,10],[6,73],[91,37],[24,92],[72,89],[21,13]].map(([x,y],i)=>`<b class="spark" style="left:${x}%;top:${y}%;font-size:${i%2?26:40}px">✦</b>`).join('');
$('#snow').innerHTML=Array.from({length:110},(_,i)=>`<i class="flake" style="left:${(i*47+13)%100}%;--fall:${9+i*17%13}s;--delay:-${i*13%21}s;--drift:${i*29%19-9}vw;--flake-size:${11+i*7%18}px;opacity:${.38+i%5*.12}">❄</i>`).join('');
function logo(){let letters=['M48 0H3V72H30C62 72 62 33 30 33H4','M0 72Q12 67 12 0H52V72','M27 -1C-10 -1 -10 73 27 73C64 73 64 -1 27 -1Z','M2 0V72M50 0 5 37 52 72','M50 6C-13 -27 -13 98 50 66','M2 0V72L54 0V72'],cs=[0,4,1,2,3,0];let layer=(w,dy,shade)=>letters.map((d,i)=>`<path transform="translate(${46+i*82},${32+[7,0,-5,-5,0,7][i]+dy}) rotate(${i*2-5} 25 36)" d="${d}" fill="none" stroke="${typeof shade==='number'?colors[cs[i]][shade]:shade||`url(#g${i})`}" stroke-width="${w}"/>`).join('');return `<svg class="logo" viewBox="0 0 555 150" stroke-linecap="round" stroke-linejoin="round" aria-label="Bloksi Blast!"><defs>${cs.map((c,i)=>`<linearGradient id="g${i}" gradientUnits="userSpaceOnUse" x2="0" y1="-12" y2="76"><stop stop-color="${colors[c][0]}"/><stop offset=".48" stop-color="${colors[c][1]}"/><stop offset="1" stop-color="${colors[c][1]}"/></linearGradient>`).join('')}</defs>${layer(45,8,'white')+layer(44,0,'white')+layer(26,8,2)+layer(25,0,2)+layer(22,-1)+layer(5,-8,'#ffffff35')}<path fill="#ffc535" d="M13 3Q15 19 28 20Q15 22 13 37Q10 22 -3 20Q10 18 13 3M538 0Q540 14 552 16Q539 18 538 31Q536 18 524 16Q536 14 538 0"/></svg>`}
function art(i){let b=(x,y,c)=>`<g transform="translate(${x} ${y})"><rect width="22" height="24" rx="5" fill="${colors[c][2]}"/><rect width="22" height="20" rx="5" fill="${colors[c][1]}"/><rect x="2" y="2" width="18" height="14" rx="3" fill="${colors[c][0]}"/><path stroke="#fff9" stroke-width="2" d="M5 5h10"/></g>`;return `<svg class="art" viewBox="0 0 70 70">${[b(12,34,1)+b(36,34,3)+b(12,9,2)+b(36,9,4),'<path stroke="white" stroke-width="3" d="M39 34V5"/><path fill="#ff5869" d="M40 5h22l-6 7 6 7H40Z"/><path fill="#73b9ff" d="M2 58 23 22 46 58Z"/><path fill="white" d="m14 38 9-16 10 17-10-4-4 5Z"/><path fill="#39d8b0" d="m14 58 25-39 28 39Z"/><path fill="#13ab9c" d="M39 19 67 58H42Z"/><path fill="white" d="m26 39 13-20 15 21-11-5-5 6-5-6Z"/>',[16,35,54].map((y,j)=>`<path stroke="#067e81" stroke-width="8" stroke-linecap="round" d="M12 ${y+2}h46"/><path stroke="white" stroke-width="6" stroke-linecap="round" d="M12 ${y}h46"/><circle cx="${[25,47,31][j]}" cy="${y}" r="8" fill="${['#ffca36','#ff7183','#a889ff'][j]}" stroke="white" stroke-width="3"/>`).join('')][i]}</svg>`}
const sizes=['6×6','8×8','9×9','10×10','12×12','8×10','10×8'],modes=['Классика','Приключение','Кастом'],events=['Без событий','Двойной крест','Ледяные клетки','Гонка комбо','Прилив очков','Редкие фигуры'],rules=['','Бонус за крест удвоен','Снежинки нужно очистить дважды','Каждый подряд успешный ход увеличивает множитель. Пропуск сбрасывает серию.','Золотые звёзды дают 75 очков при установке. Меняются через 3 хода.','Каждая вторая тройка — редкие формы'];
let g,levels,levelPromise,drag,busy=false,audio,noticeTimer,mapChapter=0;
function notify(s){let t=$('#toast');clearTimeout(noticeTimer);t.textContent=s;noticeTimer=setTimeout(()=>t.textContent='',1450)}
function sound(name,n=0){if(!data.sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();let tones={pick:[420],place:[250,380],line:[520,660,780],cross:[490,660,830,980],combo:[600,900],event:[880,1180],win:[392,523,659,784,1046],loss:[392,330,262,196]}[name];tones.forEach((f,i)=>{let o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.075;o.frequency.value=f*2**(Math.min(n,10)/12);o.type='sine';v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.095,t+.009);v.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.24)})}catch{}}
function buzz(ms){if(canVibrate&&data.vibrate)try{navigator.vibrate(ms)}catch{}}
function best(m,size){return data.scores[m+':'+size]||0}
function btn(a,label,cls=''){return `<button class="${cls}" data-a="${a}">${label}</button>`}
const fallbackKey='bloksi:language:v1';let fallbackLanguage='ru';try{fallbackLanguage=localStorage.getItem(fallbackKey)==='en'?'en':'ru'}catch{}
const fallbackWords={'Рекорды':'Records','Размер поля':'Board size','Классика':'Classic','Приключение':'Adventure','Кастом':'Custom','Обычный':'Classic look','Детский':'Kids look','Настройки':'Settings','Звук':'Sound','Вибрация':'Vibration','Готово':'Done','Как играть':'How to play','Начать игру':'Start game','Играть':'Play','Рекорд':'Best','Рекорд:':'Best:','Очки':'Score','Линии':'Lines','Ходы':'Moves','Ход':'Move','Пауза':'Paused','Продолжить':'Resume','Начать заново':'Restart','В меню':'Main menu','Ещё раз':'Play again','Победа!':'You win!','Игра окончена':'Game over','Цель достигнута':'Goal reached','Ходы закончились':'Moves used up','Нет места для фигур':'No room for pieces','Следующий уровень':'Next level','Следующая глава →':'Next chapter →','Карта уровней':'Level map','Собери кристаллы этого уровня':'Collect this level’s crystals','Собирай кристаллы очисткой линий и крестов. Серия очисток усиливает комбо.':'Collect crystals by clearing lines and crosses. Consecutive clears build your combo.','Сбросить прогресс':'Reset progress','Сбросить прогресс?':'Reset progress?','Удалить всё':'Delete all','Отмена':'Cancel','Понятно':'Got it','Проверка игры':'Game checks','Редактор фигур':'Shape editor','Редактор фигур · 3×3':'Shape editor · 3×3','Очистить':'Clear','Сохранить фигуру':'Save shape','Пул фигур':'Shape pool','Включите хотя бы одну клетку':'Select at least one cell','Фигура сохранена в пуле':'Shape saved to the pool','Такая форма уже есть среди стандартных фигур':'This shape already exists in the standard set','Сетка 3×3':'3×3 grid','Базовые':'Basic','Маленькие':'Small','Крупные':'Large','Все':'All','Ширина · 6–12':'Width · 6–12','Высота · 6–12':'Height · 6–12','Заполнение':'Fill','Кристаллы · +50 очков':'Crystals · +50 points','Комбо-множитель':'Combo multiplier','Ходы · 0 = без лимита':'Moves · 0 = unlimited','Фигуры':'Shapes','Событие':'Event','Без событий':'No event','Двойной крест':'Double cross','Ледяные клетки':'Icy cells','Гонка комбо':'Combo rush','Прилив очков':'Score surge','Редкие фигуры':'Rare pieces','Лёгкая':'Easy','Обычная':'Normal','Сложная':'Hard','Эксперт':'Expert','Солнечная долина':'Sunny Valley','Ледяные вершины':'Icy Peaks','Звёздные острова':'Star Islands','Северное сияние':'Northern Lights','Хрустальный лес':'Crystal Forest','Праздничная деревня':'Festive Village','Морозная бухта':'Frosty Bay','Звёздная ночь':'Starry Night','Снежные равнины':'Snowy Plains','Полярный экспресс':'Polar Express','Алмазный дворец':'Diamond Palace','Новогодняя вершина':'New Year Summit','Алмаз':'Diamond','Аметист':'Amethyst','Цитрин':'Citrine','Очистить линии':'Clear lines','Сделать крест':'Make a cross','Собрать алмазы':'Collect diamonds','Очистить столбцы':'Clear columns','Набрать очки':'Score points','Серия очисток':'Clear streak','Режим':'Mode','Правила':'Rules','Управление':'Controls','Данные':'Data','Проверка':'Check','Ошибка':'Error'};
const fallbackInverse=Object.fromEntries(Object.entries(fallbackWords).map(([ru,en])=>[en,ru]));
function fallbackConvert(text){let result=text;const words=fallbackLanguage==='en'?fallbackWords:fallbackInverse;for(const [from,to] of Object.entries(words).sort((a,b)=>b[0].length-a[0].length))result=result.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),to);result=result.replace(/^Глава (\d+) из (\d+) · (.+)$/,'Chapter $1 of $2 · $3').replace(/^Уровень (\d+)$/,'Level $1').replace(/^(\d+) ходов · Поле 9×9$/,'$1 moves · 9×9 board').replace(/^Рекорд: (.+)$/,'Best: $1');if(fallbackLanguage==='ru')result=result.replace(/^Chapter (\d+) of (\d+) · (.+)$/,'Глава $1 из $2 · $3').replace(/^Level (\d+)$/,'Уровень $1').replace(/^(\d+) moves · 9×9 board$/,'$1 ходов · Поле 9×9').replace(/^Best: (.+)$/,'Рекорд: $1');return result}
function fallbackTranslate(root=document.body){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const node=walker.currentNode;if(node.nodeValue.trim())node.nodeValue=fallbackConvert(node.nodeValue)}root.querySelectorAll?.('[aria-label],[title],[placeholder]').forEach(el=>['aria-label','title','placeholder'].forEach(a=>{if(el.hasAttribute(a))el.setAttribute(a,fallbackConvert(el.getAttribute(a)))}));document.documentElement.lang=fallbackLanguage}
function languageButton(){return `<div class="languageSwitch" role="group" aria-label="Выбор языка">${['ru','en'].map(lang=>`<button type="button" data-a="language" data-lang="${lang}" aria-pressed="${fallbackLanguage===lang}" class="${fallbackLanguage===lang?'active':''}">${lang.toUpperCase()}</button>`).join('')}</div>`}
function viewportState(){const visual=window.visualViewport,width=Math.max(1,visual?.width||innerWidth||document.documentElement.clientWidth),height=Math.max(1,visual?.height||innerHeight||document.documentElement.clientHeight),screenType=screen.orientation?.type,screenOrientation=screenType?.startsWith('portrait')?'portrait':screenType?.startsWith('landscape')?'landscape':null,orientation=screenOrientation&&(Math.abs(width-height)<2||screenOrientation===(height>=width?'portrait':'landscape'))?screenOrientation:matchMedia('(orientation: portrait)').matches?'portrait':'landscape',ratio=Math.max(width,height)/Math.min(width,height),tablet=Math.min(width,height)>=600,deviceClass=ratio>=2.05?'ultrawide':`${tablet?'tablet':'phone'}-${orientation}`,screenRatio=Math.abs(ratio-1.6)<=.06?'16:10':Math.abs(ratio-1.5)<=.06?'3:2':'other',boardSize=Math.min(Math.max(1,width-24),Math.max(1,height-24)),scale=Math.min(1.08,Math.max(.82,Math.min(width/430,height/760))),values={'--board-size':`${Math.round(boardSize)}px`,'--tray-scale':scale.toFixed(3),'--tray-piece-scale':orientation==='portrait'&&Math.abs(ratio-1.6)<=.06?'1.28':'1.08','--hud-scale':Math.min(1,Math.max(.82,scale)).toFixed(3),'--safe-top':'env(safe-area-inset-top, 0px)','--safe-bottom':'env(safe-area-inset-bottom, 0px)','--safe-left':'env(safe-area-inset-left, 0px)','--safe-right':'env(safe-area-inset-right, 0px)'};for(const element of [document.documentElement,document.body]){element.dataset.orientation=orientation;element.dataset.deviceClass=deviceClass;element.dataset.screenRatio=screenRatio;for(const [name,value] of Object.entries(values))element.style.setProperty(name,value)}return{orientation,deviceClass,screenRatio,width,height,ratio,boardSize}}
let lastOrientation=viewportState().orientation;
function updateViewport(){const state=viewportState(),turned=state.orientation!==lastOrientation;if(turned){lastOrientation=state.orientation;cancelDrag()}scheduleResize();return state}
window.addEventListener('resize',updateViewport,{passive:true});window.addEventListener('orientationchange',updateViewport,{passive:true});screen.orientation?.addEventListener?.('change',updateViewport);window.visualViewport?.addEventListener('resize',updateViewport,{passive:true});window.visualViewport?.addEventListener('scroll',updateViewport,{passive:true});
function menu(){g=null;busy=false;overlay.innerHTML='';document.body.classList.remove('playing');document.body.classList.toggle('noFX',!data.effects);document.body.classList.toggle('childMode',data.appearance==='child');app.innerHTML=`<header class="top">${btn('records',icon('trophy',27)+'Рекорды')}${languageButton()}${['sound',...(canVibrate?['vibrate']:[]),'settings'].map((v,i)=>`<button aria-label="${v==='sound'?'Звук':v==='vibrate'?'Вибрация':'Настройки'}" data-a="${v}" class="${data[v]===false?'off':''}">${icon(v,26)}</button>`).join('')}</header><section class="menu"><div class="appearanceToggle" role="group" aria-label="Вид игры">${btn('appearance:normal','Обычный',data.appearance==='normal'?'active':'')}${btn('appearance:child','Детский',data.appearance==='child'?'active':'')}</div>${logo()}<div class="panel"><div class="label">Размер поля</div><div class="sizes">${sizes.map((s,i)=>{let x=[3,4,5,5,6,4,5][i],y=[3,4,5,5,6,5,4][i];return btn('size:'+s,`<div class="gridIcon" style="grid-template-columns:repeat(${x},1fr);${i===5?'width:70%':i===6?'height:23px;margin:3px 0':''}">${'<i></i>'.repeat(x*y)}</div>${s}`,s===data.size?'active':'')}).join('')}</div><div class="modes">${modes.map((v,i)=>btn(['classic','map','custom'][i],`${art(i)}<span>${v}<small>Рекорд: ${best(i,data.size).toLocaleString('ru-RU')}</small></span>${icon('next',26)}`,'mode '+['blue','purple','mint'][i])).join('')}</div></div>${btn('help',icon('help',21)+'Как играть','help')}</section>`}
function modal(title,body,close='close'){overlay.innerHTML=`<section class="panel sheet" role="dialog" aria-modal="true"><div class="row"><h2>${title}</h2>${close?btn(close,icon('close'),'round'):''}</div>${body}</section>`;overlay.querySelector('button')?.focus({preventScroll:true})}
const check=(id,label,val)=>`<label class="row field">${label}<input type="checkbox" id="${id}" ${val?'checked':''}></label>`,num=(id,label,val,min,max)=>`<label class="row field">${label}<input required type="number" id="${id}" value="${val}" min="${min}" max="${max}"></label>`,select=(id,label,arr,val)=>`<label class="row field">${label}<select id="${id}">${arr.map((v,i)=>`<option value="${i}" ${i===val?'selected':''}>${v}</option>`).join('')}</select></label>`;
function settings(){modal('Настройки',languageButton()+check('sound','Звук',data.sound)+check('effects','Анимации и частицы',data.effects)+(canVibrate?check('vibrate','Вибрация',data.vibrate):'')+(g?'':btn('checks','Проверка игры','alt')+btn('reset','Сбросить прогресс','danger settingsAction'))+`<nav class="legalLinks" aria-label="Юридическая информация"><a href="./privacy.html">Политика конфиденциальности</a><a href="./eula.html">Лицензионное соглашение (EULA)</a></nav>`+btn(g?'pause':'close','Готово','primary settingsAction'),g?'pause':'close')}
async function diagnostics(){
 if(g)return;
 const results=[];
 function test(title,fn){let pass=false;try{pass=!!fn()}catch{}results.push(`<div class="row field">${title}<b style="color:${pass?'#079879':'#d64e62'}">${pass?'OK':'Ошибка'}</b></div>`)}
 test('Чтение и запись localStorage',()=>{
  const id=key+':test:'+Date.now(),s=JSON.stringify({...data,custom:{...data.custom,w:7,h:11,event:4}});
  try{localStorage.setItem(id,s);return localStorage.getItem(id)===s}finally{localStorage.removeItem(id)}
 });
 test('Сетки и кресты · 49 размеров',()=>{
  try{for(let w=6;w<=12;w++)for(let h=6;h<=12;h++){
   g={w,h,board:Array(w*h).fill(null)};
   g.board.forEach((_,j)=>{if(j>0&&(j<w||j%w===0))g.board[j]={}});
   let l=lines(new Set([0]));if(l.rows!==1||l.cols!==1||l.ids.size!==w+h-1)return false;
  }return true}finally{g=null}
 });
 test('Касание · края и центр',()=>sizes.every(size=>{
  const [w,h]=size.split('×').map(Number),u=37.25,r={top:40,left:20,width:u*w,height:u*h,right:20+w*u,bottom:40+h*u};
  return [1,3,5].every(k=>[[0,0],[w-k,h-k],[1,1]].every(([x,y])=>{
   const pos=landing(20+(x+k/2)*u,40+(y+k)*u+.72*u,{w:k,h:k},true,r,w,h,1000);
   return pos.x===x&&pos.y===y;
  }))
 }));
 const density=window.devicePixelRatio||1;
 test('Масштаб Canvas · DPR '+density,()=>canvas.width===Math.round(innerWidth*density)&&canvas.height===Math.round(innerHeight*density));
 const viewport=viewportState();
 test('Ориентация и класс экрана',()=>['portrait','landscape'].includes(viewport.orientation)&&['phone-portrait','phone-landscape','tablet-portrait','tablet-landscape','ultrawide'].includes(viewport.deviceClass)&&['16:10','3:2','other'].includes(viewport.screenRatio)&&document.documentElement.dataset.orientation===viewport.orientation&&document.body.dataset.deviceClass===viewport.deviceClass);
 test('Поле · квадратные клетки и safe-area',()=>{const board=document.querySelector('.board'),rect=board?.getBoundingClientRect(),style=getComputedStyle(document.documentElement),square=!board||Math.abs(rect.width/(g?.w||1)-rect.height/(g?.h||1))<1;return Number.isFinite(viewport.ratio)&&viewport.ratio>0&&viewport.boardSize>0&&square&&['--safe-top','--safe-bottom','--safe-left','--safe-right'].every(name=>style.getPropertyValue(name).trim().length>0)});
 const state=event=>({event,points:0,combo:true,chain:0,board:[{ice:true,gem:0}],type:4,value:0,gemCounts:[0,0,0]});
 const line={rows:1,cols:0,ids:new Set()},cross={...line,cols:1};
 test('Крест и прилив очков',()=>resolveMove(state(1),cross,1,0).gain===405&&resolveMove(state(4),line,1,75).gain===130);
 test('Лёд и кристаллы',()=>{let s=state(2),l={...line,ids:new Set([0])};resolveMove(s,l,1,0);if(s.value||!s.board[0])return false;resolveMove(s,l,1,0);return s.value===1&&!s.board[0]});
 test('Комбо и сброс серии',()=>{const s=state(3);resolveMove(s,line,1,0);if(resolveMove(s,line,1,0).gain!==130)return false;resolveMove(s,{...line,rows:0},1,0);return s.chain===0});
 test('Пулы и редкие фигуры',()=>[0,1,2,3].every(p=>[true,false].every(rare=>{const ids=poolIds(p,rare);return ids.length&&ids.every(i=>p===1?cells(patterns[i]).length<=3:p!==2||cells(patterns[i]).length>=5)})));
 let list;try{list=await loadLevels()}catch{}
 test('Приключение · 300 целей по алмазам',()=>list.length===300&&list.every(([t,n,m,f,e])=>t===4&&n>0&&m>0&&events[e]));
 if(!g)modal('Проверка игры',results.join('')+btn('settings','Готово','primary'),'settings');
}
document.addEventListener('click',e=>{if(e.target.closest('[data-a="checks"]'))diagnostics()});
let pendingSize=false;
function chooseSize(v,b){data.size=v;pendingSize=true;save();document.querySelectorAll('.sizes button').forEach(el=>el.classList.toggle('active',el===b));document.querySelectorAll('.mode small').forEach((el,i)=>el.textContent='Рекорд: '+best(i,v).toLocaleString('ru-RU'));sound('pick')}
function custom(){
 const c={...data.custom};
 if(pendingSize)[c.w,c.h]=data.size.split('×').map(Number);
 modal('Кастом',`<form id="options">${num('w','Ширина · 6–12',c.w,6,12)+num('h','Высота · 6–12',c.h,6,12)+select('fill','Заполнение',['0%','10%','20%','30%'],c.fill/10)+check('crystals','Кристаллы · +50 очков',c.crystals)+check('combo','Комбо-множитель',c.combo)+num('limit','Ходы · 0 = без лимита',c.limit,0,999)+select('pool','Фигуры',['Базовые','Маленькие','Крупные','Все'],c.pool)+select('event','Событие',events,c.event)}<p id="rule"></p><small id="customBest"></small><button type="button" class="alt" data-a="figure-editor">Редактор фигур · 3×3</button><button class="primary">Начать игру</button></form>`);
 const f=$('#options');
 f.oninput=e=>{
  const event=+$('#event').value;
  if(event===3)$('#combo').checked=true;
  $('#combo').disabled=event===3;
  if(!+$('#fill').value&&$('#crystals').checked){if(e?.target.id==='crystals')$('#fill').value='1';else $('#crystals').checked=false}
  $('#rule').textContent=rules[event];
  $('#customBest').textContent='Рекорд: '+best(2,$('#w').value+'×'+$('#h').value);
 };
 f.oninput();
 f.onsubmit=e=>{e.preventDefault();for(let k of Object.keys(c)){let el=$('#'+k);c[k]=el.type==='checkbox'?el.checked:+el.value*(k==='fill'?10:1)}pendingSize=false;data.custom=c;save();start(2)}
}
let editor={slot:0,color:0,cells:Array(9).fill(false),pointer:null,last:-1};
function editorShape(coords,color){const bounded=coords.filter(([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<3&&y>=0&&y<3),unique=[...new Map(bounded.map(([x,y])=>[y*3+x,[x,y]])).values()];if(!unique.length)throw new Error('Фигура должна содержать хотя бы одну клетку сетки 3×3');const xs=unique.map(([x])=>x),ys=unique.map(([,y])=>y),minX=Math.min(...xs),minY=Math.min(...ys),maxX=Math.max(...xs),maxY=Math.max(...ys);return {coords:unique.map(([x,y])=>[x-minX,y-minY]),w:maxX-minX+1,h:maxY-minY+1,c:color,custom:true}}
function shapeKey(coords){const variants=[];for(let turn=0;turn<8;turn++){const transformed=coords.map(([x,y])=>[turn===0?x:turn===1?-x:turn===2?x:turn===3?-x:turn===4?y:turn===5?-y:turn===6?y:-y,turn===0?y:turn===1?y:turn===2?-y:turn===3?-y:turn===4?x:turn===5?x:turn===6?-x:-x]);const minX=Math.min(...transformed.map(([x])=>x)),minY=Math.min(...transformed.map(([,y])=>y));variants.push(transformed.map(([x,y])=>`${x-minX},${y-minY}`).sort().join(';'))}return variants.sort()[0]}
function openFigureEditor(slot=0){editor={slot,color:editor.color||0,cells:Array(9).fill(false),pointer:null,last:-1};const saved=data.figurePool[slot];if(saved){editor.color=saved.c||0;for(const [x,y] of saved.coords||[])if(x>=0&&x<3&&y>=0&&y<3)editor.cells[y*3+x]=true}renderFigureEditor()}
function renderFigureEditor(){const pal=colors.map((c,i)=>`<button type="button" class="swatch ${i===editor.color?'active':''}" style="--swatch:${c[1]}" data-color="${i}" aria-label="Цвет ${i+1}"></button>`).join('');const grid=editor.cells.map((on,i)=>`<button type="button" class="editorCell ${on?'on':''}" style="${on?'--cell-color:'+colors[editor.color][1]:''}" data-cell="${i}" aria-label="Клетка ${i+1}"></button>`).join('');const slots=data.figurePool.map((p,i)=>`<button type="button" class="shapeSlot" data-a="edit-slot:${i}" aria-label="Слот ${i+1}">${p?shape(editorShape(p.coords,p.c),18):`<span class="muted">Слот ${i+1}</span>`}</button>`).join('');modal('Редактор фигур · слот '+(editor.slot+1),`<p>Форма ограничена сеткой 3×3. Нажмите или проведите по клеткам, чтобы включить или выключить их.</p><div class="swatches">${pal}</div><div class="editorGrid">${grid}</div><div class="editorTools">${btn('editor-clear','Очистить','alt')}${btn('editor-save','Сохранить фигуру','primary')}</div><h3>Пул фигур</h3><div class="shapeSlots">${slots}</div><p>Сохранённые фигуры будут появляться в кастомной игре.</p>`,'custom')}
function editorToggle(index){if(index<0||index>8||editor.last===index)return;editor.last=index;editor.cells[index]=!editor.cells[index];const el=overlay.querySelector(`[data-cell="${index}"]`);if(el){el.classList.toggle('on',editor.cells[index]);el.style.setProperty('--cell-color',colors[editor.color][1])}}
overlay.addEventListener('pointerdown',e=>{const cell=e.target.closest('[data-cell]');if(!cell)return;e.preventDefault();cell.setPointerCapture(e.pointerId);editor.pointer=e.pointerId;editor.last=-1;editorToggle(+cell.dataset.cell)});
overlay.addEventListener('pointermove',e=>{if(editor.pointer!==e.pointerId)return;const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');if(el)editorToggle(+el.dataset.cell)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])overlay.addEventListener(ev,e=>{if(editor.pointer===e.pointerId){editor.pointer=null;editor.last=-1}});
overlay.addEventListener('click',e=>{const swatch=e.target.closest('[data-color]');if(swatch){editor.color=+swatch.dataset.color;renderFigureEditor();return}if(e.target.closest('[data-a="editor-clear"]')){editor.cells.fill(false);renderFigureEditor()}if(e.target.closest('[data-a="editor-save"]')){const points=editor.cells.flatMap((on,i)=>on?[[i%3,Math.floor(i/3)]]:[]);if(!points.length){notify('Включите хотя бы одну клетку');return}const candidate=editorShape(points,editor.color),key=shapeKey(candidate.coords);if(patterns.some(pattern=>shapeKey(cells(pattern))===key)){notify('Такая форма уже есть среди стандартных фигур');return}const duplicateSlot=data.figurePool.findIndex((figure,index)=>index!==editor.slot&&figure&&shapeKey(figure.coords)===key);if(duplicateSlot!==-1){notify(`Такая форма уже сохранена в слоте ${duplicateSlot+1}`);return}data.figurePool[editor.slot]=candidate;save();renderFigureEditor();notify('Фигура сохранена в пуле')}});
const goalNames=['Набрать очки','Очистить линии','Сделать крест','Серия очисток','Собрать алмазы','Очистить столбцы'];
const chapterNames=['Солнечная долина','Ледяные вершины','Звёздные острова','Северное сияние','Хрустальный лес','Праздничная деревня','Морозная бухта','Звёздная ночь','Снежные равнины','Полярный экспресс','Алмазный дворец','Новогодняя вершина'],difficultyNames={easy:'Лёгкая',normal:'Обычная',hard:'Сложная',expert:'Эксперт'},difficultyRanges={easy:[1,4],normal:[1,6],hard:[2,8],expert:[3,10]};
const crystalNames=['Алмаз','Аметист','Цитрин'];
function crystalTargets(index,total){let base=Math.floor(total/3),extra=total%3,start=index%3;return [0,1,2].map(type=>base+Number((type-start+3)%3<extra))}
function crystalIcon(type){return `<span class="crystal crystal${type}" role="img" aria-label="${crystalNames[type]}" title="${crystalNames[type]}"></span>`}
function block(color,type){return `<div class="gemBlock">${cube(color)}${Number.isInteger(type)?crystalIcon(type):''}</div>`}
function gemAt(p,x,y){return p.gems?.find(([gx,gy])=>gx===x&&gy===y)?.[2]}
function withSeededRandom(seed,run){const original=Math.random;let state=seed>>>0;Math.random=()=>{state=(state+0x6D2B79F5)|0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};try{return run()}finally{Math.random=original}}
function randomCrystalType(){let needed=[];for(let type=0;type<3;type++){let onBoard=g.board.reduce((n,cell)=>n+(cell?.gem===type?1:0),0),left=Math.max(0,g.gemTargets[type]-g.gemCounts[type]-onBoard);for(let i=0;i<left;i++)needed.push(type)}return needed.length?needed[rand(needed.length)]:rand(3)}
function loadLevels(){return levelPromise??=Promise.resolve(JSON.parse('[[4,3,24,10,0],[4,4,24,15,0],[4,4,24,18,0],[4,5,24,20,4],[4,5,27,23,1],[4,6,28,15,4],[4,6,32,22,2],[4,7,30,23,3],[4,8,32,24,5],[4,8,25,25,2],[4,9,31,26,5],[4,10,36,25,3],[4,11,40,30,2],[4,12,35,28,4],[4,15,45,30,1],[4,16,34,22,0],[4,16,34,22,0],[4,16,34,22,0],[4,16,34,22,0],[4,16,34,22,0],[4,16,34,22,0],[4,16,34,22,0],[4,17,34,22,0],[4,17,34,22,0],[4,17,34,22,0],[4,17,35,25,4],[4,17,35,25,4],[4,17,36,25,4],[4,17,36,25,4],[4,18,36,25,4],[4,18,36,25,4],[4,18,36,25,4],[4,18,36,25,4],[4,18,36,25,4],[4,18,36,25,4],[4,18,36,25,4],[4,19,36,25,4],[4,19,36,25,4],[4,19,36,25,4],[4,19,37,25,4],[4,19,37,25,4],[4,19,37,25,4],[4,19,37,25,4],[4,20,37,25,4],[4,20,37,25,4],[4,20,37,26,4],[4,20,37,26,4],[4,20,37,26,4],[4,20,37,26,4],[4,20,37,26,4],[4,22,38,29,1],[4,22,39,29,1],[4,22,39,29,1],[4,22,39,29,1],[4,22,39,29,1],[4,22,39,29,1],[4,22,39,29,1],[4,23,39,29,1],[4,23,39,29,1],[4,23,39,29,1],[4,23,39,29,1],[4,23,39,29,1],[4,23,39,29,1],[4,23,40,29,1],[4,24,40,29,1],[4,24,40,29,1],[4,24,40,29,1],[4,24,40,29,1],[4,24,40,29,1],[4,24,40,29,1],[4,24,40,29,1],[4,25,40,29,1],[4,25,40,29,1],[4,25,40,29,1],[4,25,40,29,1],[4,25,42,33,2],[4,25,42,33,2],[4,25,42,33,2],[4,26,42,33,2],[4,26,42,33,2],[4,26,42,33,2],[4,26,42,33,2],[4,26,42,33,2],[4,26,42,33,2],[4,26,42,33,2],[4,27,42,33,2],[4,27,42,33,2],[4,27,43,33,2],[4,27,43,33,2],[4,27,43,33,2],[4,27,43,33,2],[4,27,43,33,2],[4,28,43,33,2],[4,28,43,33,2],[4,28,43,33,2],[4,28,43,33,2],[4,28,43,33,2],[4,28,43,33,2],[4,28,43,33,2],[4,29,44,33,2],[4,30,45,24,3],[4,30,45,24,3],[4,30,45,24,3],[4,30,45,24,3],[4,30,45,24,3],[4,30,45,25,3],[4,31,45,25,3],[4,31,45,25,3],[4,31,45,25,3],[4,31,45,25,3],[4,31,45,25,3],[4,31,46,25,3],[4,31,46,25,3],[4,32,46,25,3],[4,32,46,25,3],[4,32,46,25,3],[4,32,46,25,3],[4,32,46,25,3],[4,32,46,25,3],[4,32,46,25,3],[4,33,46,25,3],[4,33,46,25,3],[4,33,46,25,3],[4,33,47,25,3],[4,33,47,25,3],[4,33,48,28,5],[4,33,48,28,5],[4,34,48,28,5],[4,34,48,28,5],[4,34,48,28,5],[4,34,48,28,5],[4,34,48,28,5],[4,34,48,28,5],[4,34,48,28,5],[4,35,48,28,5],[4,35,49,29,5],[4,35,49,29,5],[4,35,49,29,5],[4,35,49,29,5],[4,35,49,29,5],[4,35,49,29,5],[4,36,49,29,5],[4,36,49,29,5],[4,36,49,29,5],[4,36,49,29,5],[4,36,49,29,5],[4,36,49,29,5],[4,36,50,29,5],[4,37,50,29,5],[4,37,50,29,5],[4,38,51,32,4],[4,38,51,32,4],[4,38,51,32,4],[4,38,51,32,4],[4,38,51,32,4],[4,39,51,32,4],[4,39,51,32,4],[4,39,51,32,4],[4,39,51,32,4],[4,39,52,32,4],[4,39,52,32,4],[4,39,52,32,4],[4,40,52,32,4],[4,40,52,32,4],[4,40,52,32,4],[4,40,52,33,4],[4,40,52,33,4],[4,40,52,33,4],[4,40,52,33,4],[4,41,52,33,4],[4,41,52,33,4],[4,41,53,33,4],[4,41,53,33,4],[4,41,53,33,4],[4,41,53,33,4],[4,41,54,36,2],[4,42,54,36,2],[4,42,54,36,2],[4,42,54,36,2],[4,42,54,36,2],[4,42,54,36,2],[4,42,54,36,2],[4,42,54,36,2],[4,43,55,36,2],[4,43,55,36,2],[4,43,55,36,2],[4,43,55,36,2],[4,43,55,36,2],[4,43,55,36,2],[4,43,55,36,2],[4,44,55,36,2],[4,44,55,36,2],[4,44,55,36,2],[4,44,55,36,2],[4,44,55,36,2],[4,44,56,37,2],[4,44,56,37,2],[4,45,56,37,2],[4,45,56,37,2],[4,45,56,37,2],[4,46,57,28,1],[4,46,57,28,1],[4,46,57,28,1],[4,46,57,28,1],[4,47,57,28,1],[4,47,57,28,1],[4,47,57,28,1],[4,47,58,28,1],[4,47,58,28,1],[4,47,58,28,1],[4,47,58,28,1],[4,48,58,28,1],[4,48,58,28,1],[4,48,58,28,1],[4,48,58,28,1],[4,48,58,28,1],[4,48,58,28,1],[4,48,58,28,1],[4,49,58,28,1],[4,49,59,28,1],[4,49,59,28,1],[4,49,59,28,1],[4,49,59,28,1],[4,49,59,28,1],[4,49,59,28,1],[4,50,60,32,3],[4,50,60,32,3],[4,50,60,32,3],[4,50,60,32,3],[4,50,60,32,3],[4,50,60,32,3],[4,50,61,32,3],[4,51,61,32,3],[4,51,61,32,3],[4,51,61,32,3],[4,51,61,32,3],[4,51,61,32,3],[4,51,61,32,3],[4,51,61,32,3],[4,52,61,32,3],[4,52,61,32,3],[4,52,61,32,3],[4,52,61,32,3],[4,52,62,32,3],[4,52,62,32,3],[4,52,62,32,3],[4,53,62,32,3],[4,53,62,32,3],[4,53,62,32,3],[4,53,62,32,3],[4,54,62,35,0],[4,54,62,35,0],[4,54,62,35,0],[4,55,62,35,0],[4,55,62,35,0],[4,55,62,36,0],[4,55,62,36,0],[4,55,62,36,0],[4,55,62,36,0],[4,55,62,36,0],[4,56,62,36,0],[4,56,62,36,0],[4,56,62,36,0],[4,56,62,36,0],[4,56,62,36,0],[4,56,62,36,0],[4,56,62,36,0],[4,57,62,36,0],[4,57,62,36,0],[4,57,62,36,0],[4,57,62,36,0],[4,57,62,36,0],[4,57,62,36,0],[4,57,62,36,0],[4,58,62,36,0],[4,58,62,39,4],[4,58,62,39,4],[4,58,62,39,4],[4,58,62,39,4],[4,58,62,39,4],[4,58,62,39,4],[4,59,62,39,4],[4,59,62,39,4],[4,59,62,39,4],[4,59,62,39,4],[4,59,62,40,4],[4,59,62,40,4],[4,59,62,40,4],[4,60,62,40,4],[4,60,62,40,4],[4,60,62,40,4],[4,60,62,40,4],[4,60,62,40,4],[4,60,62,40,4],[4,60,62,40,4],[4,61,62,40,4],[4,61,62,40,4],[4,61,62,40,4],[4,61,62,40,4],[4,61,62,40,4]]'))}
const progress=i=>data.progress['9×9:'+i]||{stars:0,score:0};
async function map(chapter=mapChapter){levels=await loadLevels();mapChapter=Math.max(0,Math.min(chapter,Math.ceil(levels.length/25)-1));const first=mapChapter*25,last=Math.min(first+25,levels.length);modal('Приключение · 9×9',`<div class="chapterNav">${btn('chapter:'+(mapChapter-1),'‹','alt chapterArrow')}${btn('chapter:'+mapChapter,`Глава ${mapChapter+1} из ${Math.ceil(levels.length/25)} · ${chapterNames[mapChapter%chapterNames.length]}`,'alt chapterTitle')}${btn('chapter:'+(mapChapter+1),'›','alt chapterArrow')}</div><div class="levels">${levels.slice(first,last).map((l,k)=>{let i=first+k,s=progress(i).stars,lock=i&&!progress(i-1).stars;return `<button data-a="level:${i}" ${lock?'disabled':''}>${lock?icon('lock',20):i+1}<span class="stars">${'★'.repeat(s)+'☆'.repeat(3-s)}</span></button>`}).join('')}</div><p class="chapterHint">Собирай кристаллы очисткой линий и крестов. Серия очисток усиливает комбо. Глава ${mapChapter+1}: ${last-first} уровней · поле 9×9.</p>${btn('chapter:'+(mapChapter+1),'Следующая глава →','primary')}`,'close')}
function levelInfo(i){let [t,n,m,f,e]=levels[i],goals=crystalTargets(i,n);mapChapter=Math.floor(i/25);modal('Уровень '+(i+1),`<h3>Собери все кристаллы</h3><div class="levelCrystalGoals">${goals.map((count,type)=>`<span title="${crystalNames[type]}">${crystalIcon(type)}<b>${count} ${crystalNames[type].toLowerCase()}</b></span>`).join('')}</div><p>${m} ходов · Поле 9×9</p>${e?`<h3>${events[e]}</h3><p>${rules[e]}</p>`:''}`+btn('play:'+i,'Играть','primary'),'map')}
function classicMenu(){const descriptions={easy:'В основном компактные формы: проще находить место.',normal:'Сбалансированный набор форм для обычной игры.',hard:'Чаще приходят крупные и неудобные формы.',expert:'Преобладают большие формы с длинными сторонами.'};modal('Классика · сложность',Object.entries(difficultyNames).map(([id,name])=>`<button data-a="classic-difficulty:${id}" class="difficultyChoice ${data.classicDifficulty===id?'active':''}"><b>${name}</b><small>${descriptions[id]}</small></button>`).join(''))}
const rand=n=>Math.floor(Math.random()*n),shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function start(mode,index=0,difficulty=data.classicDifficulty){cancelDrag();overlay.innerHTML='';let [w,h]=mode===1?[9,9]:data.size.split('×').map(Number),[type,target,limit,fill,event]=mode===1?levels[index]:[-1,0,0,0,0],c={w,h,fill,limit,event,combo:true,pool:0,crystals:mode===1||type===4};if(mode===2)Object.assign(c,data.custom);let count=c.w*c.h;g={...c,mode,index,type,target,gemTargets:mode===1?crystalTargets(index,target):[0,0,0],classicDifficulty:difficulty,size:c.w+'×'+h,board:Array(count).fill(null),pieces:[],moves:0,points:0,chain:0,value:0,gemCounts:[0,0,0],bonus:new Set(),batch:0,over:false};busy=false;const levelSeed=(0x51f15e+Math.imul(index+1,0x9e3779b1))>>>0;const buildBoard=()=>{let ids=shuffle([...g.board.keys()]),amount=Math.round(count*c.fill/100);for(let i of ids){if(!amount)break;g.board[i]={color:rand(6)};if(lines().ids.size)g.board[i]=null;else amount--}let filled=ids.filter(i=>g.board[i]);if(g.event===2){if(!filled.length)for(let i of ids.slice(0,3)){g.board[i]={color:5};filled.push(i)}shuffle(filled).slice(0,Math.ceil(count/22)).forEach(i=>g.board[i].ice=true)}if(mode===1)for(const cell of g.board)if(cell&&!cell.ice&&rand(100)<43)cell.gem=randomCrystalType()};if(mode===1)withSeededRandom(levelSeed,buildBoard);else buildBoard();
 document.body.classList.add('playing');app.innerHTML=`<div class="play" data-mode="${mode}"><div class="sidePanel"><div class="hud row"><div class="hudCurrent"><span id="points" class="score"></span><small class="recordLine">Рекорд <b id="best"></b></small></div><div class="hudRight">${btn('pause',icon('pause'),'round')}</div></div><div class="objective"></div><div class="tray"></div></div><div class="boardSpace"><div class="board"></div></div></div>`;if(mode===1)withSeededRandom(levelSeed^0x6d2b79f5,()=>spawn());else spawn();draw();fit();sound('pick')}
function poolIds(pool,rare){
 return patterns.map((_,i)=>i).filter(i=>{
  if(pool===1)return cells(patterns[i]).length<=3&&(rare?i>=29:i<29);
  if(pool===2)return rare?(i>=23&&i<=28)||i===31:i>=20&&i<=28;
  return rare?i>=23:pool===3||i<23;
 });
}
function spawn(){
 const rare=g.event===5&&g.batch%2===1;g.batch++;
 let ids=poolIds(g.pool,rare);
 function piece(i){const s=patterns[i],p={coords:cells(s),w:s.split('/')[0].length,h:s.split('/').length,c:rand(6),gems:[]};if(g.mode===1&&rand(100)<43){const [x,y]=p.coords[rand(p.coords.length)];p.gems.push([x,y,randomCrystalType()])}return p}
 if(g.mode===0){const [min,max]=difficultyRanges[g.classicDifficulty]||difficultyRanges.normal,candidates=patterns.map((shape,i)=>({i,n:cells(shape).length})).filter(p=>p.n>=min&&p.n<=max);ids=candidates.map(p=>p.i);let available=shuffle(candidates);g.pieces=Array.from({length:3},()=>{if(!available.length)available=shuffle(candidates);const selected=available.splice(rand(available.length),1)[0];return piece(selected.i)})}
 else g.pieces=Array.from({length:3},()=>piece(ids[rand(ids.length)]));
 if(g.mode===2){const saved=data.figurePool.filter(Boolean);if(saved.length){const chosen=shuffle([...saved]).slice(0,3).map(s=>editorShape(s.coords,s.c));chosen.forEach((p,i)=>g.pieces[i]=p)}}
 if(!g.pieces.some(fits)){
  const ok=shuffle(ids).map(piece).find(fits);
  if(ok)g.pieces[0]=ok;
  else if(!g.moves){
   const p=piece(20);g.pieces[0]=p;
   const keep=new Set(p.coords.map(([x,y])=>y*g.w+x));
   const free=shuffle(g.board.flatMap((cell,j)=>!cell&&!keep.has(j)?[j]:[]));
   for(const j of keep){if(g.board[j]){const old=g.board[j];g.board[j]=null;for(const k of free){if(g.board[k])continue;g.board[k]=old;if(!lines().ids.size)break;g.board[k]=null}}}
  }
 }
 if(g.event===4)g.bonus=new Set(shuffle(g.board.flatMap((b,i)=>b?[]:[i])).slice(0,3));
 if(rare)effect('Редкие фигуры!');
}
function legal(p,x,y){return x>=0&&y>=0&&x+p.w<=g.w&&y+p.h<=g.h&&p.coords.every(([a,b])=>!g.board[(y+b)*g.w+x+a])}
function fits(p){if(!p)return false;for(let y=0;y<=g.h-p.h;y++)for(let x=0;x<=g.w-p.w;x++)if(legal(p,x,y))return true;return false}
function lines(extra=new Set()){let rows=0,cols=0,ids=new Set(),full=i=>g.board[i]||extra.has(i);for(let y=0;y<g.h;y++){let r=Array.from({length:g.w},(_,x)=>y*g.w+x);if(r.every(full)){rows++;r.forEach(i=>ids.add(i))}}for(let x=0;x<g.w;x++){let c=Array.from({length:g.h},(_,y)=>y*g.w+x);if(c.every(full)){cols++;c.forEach(i=>ids.add(i))}}return {ids,rows,cols}}
function hud(){let record=Math.max(g.points,best(g.mode,g.size));$('#points').textContent=g.points;$('#best').textContent=record;let statsWidth=$('.hudCurrent').clientWidth;const scoreLimit=Math.min(innerWidth<600?42:52,innerHeight*.105);$('#points').style.fontSize=Math.min(scoreLimit,Math.max(24,statsWidth/(String(g.points).length*.62)))+'px';$('#best').style.fontSize=Math.min(innerWidth<600?18:21,Math.max(13,(statsWidth-30)/(String(record).length*.6)))+'px';let goal=g.mode===1?`<div class="objectiveTitle">Цель этого уровня · собери</div><div class="objectiveGoals">${g.gemTargets.map((needed,type)=>`<span class="objectiveGem ${g.gemCounts[type]>=needed?'complete':''}" title="${crystalNames[type]}: собрано ${g.gemCounts[type]} из ${needed}" aria-label="${crystalNames[type]}: ${g.gemCounts[type]} из ${needed}">${crystalIcon(type)}<small>${crystalNames[type]}</small><b>${g.gemCounts[type]}/${needed}</b></span>`).join('')}</div>`:'Ход '+g.moves;$('.objective').innerHTML=goal+(g.limit?' · Ходов осталось: '+Math.max(0,g.limit-g.moves):'')+(g.chain>1?' · Комбо ×'+g.chain:'')+(g.event?`<div class="event">${['','✚','❄','⚡','★','◆'][g.event]} ${events[g.event]}${g.event===4?' · '+(3-g.moves%3)+' х.':g.event===5?(g.batch%2?' · обычные':' · активны'):''}</div>`:'')}
function tile(b,i){return (b?block(b.color,b.gem):'')+(b?.ice?'<span class="mark ice">❄</span>':'')+(g.bonus.has(i)?'<span class="mark bonus">★</span>':'')}
function shape(p,size){return `<div class="shape" style="font-size:${size}px;grid-template-columns:repeat(${p.w},1em);grid-template-rows:repeat(${p.h},1em)">${p.coords.map(([x,y])=>`<div style="grid-area:${y+1}/${x+1}">${block(p.c,gemAt(p,x,y))}</div>`).join('')}</div>`}
let unit=30;
function draw(){hud();let board=$('.board');board.style.gridTemplateColumns=`repeat(${g.w},1fr)`;board.style.gridTemplateRows=`repeat(${g.h},1fr)`;board.innerHTML=g.board.map((b,i)=>`<div class="cell">${tile(b,i)}</div>`).join('');tray()}
function tray(){let t=$('.tray'),pieceScale=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tray-piece-scale'))||1.18;t.innerHTML=g.pieces.map((p,i)=>`<div class="slot" data-i="${i}">${p?shape(p,unit*.95):''}</div>`).join('');for(let slot of t.children){let p=g.pieces[+slot.dataset.i];if(!p)continue;let size=Math.min(unit*pieceScale,(slot.clientHeight-12)/p.h,(slot.clientWidth-12)/p.w);slot.firstElementChild.outerHTML=shape(p,Math.max(1,size))}}
function fit(){if(!g)return;let s=$('.boardSpace'),b=$('.board'),limit=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--board-size'))||Infinity;unit=Math.min((s.clientWidth-8)/g.w,(s.clientHeight-8)/g.h,(limit-8)/Math.max(g.w,g.h));Object.assign(b.style,{width:unit*g.w+8+'px',height:unit*g.h+8+'px',fontSize:unit+'px'});tray()}
function resetPreview(){if(!drag)return;for(let el of $('.board').querySelectorAll('.preview,.clear')){if(el.classList.contains('preview'))el.querySelector('.gemBlock')?.remove();el.className='cell'}}
function cancelDrag(){if(!drag)return;resetPreview();if(drag.frame)cancelAnimationFrame(drag.frame);drag.el.remove();drag.slot.style.opacity='';drag=null}
app.addEventListener('pointerdown',e=>{let slot=e.target.closest('.slot');if(!slot||busy||drag||!g||g.over||overlay.children.length||e.button!==0)return;let i=+slot.dataset.i,p=g.pieces[i];if(!p)return;e.preventDefault();app.setPointerCapture(e.pointerId);let el=document.createElement('div');el.className='float';el.innerHTML=shape(p,unit);document.body.append(el);drag={p,i,el,slot,id:e.pointerId,touch:e.pointerType!=='mouse',x:null,y:null,ok:false,frame:0,floatX:0,floatY:0};slot.style.opacity='.18';sound('pick');move(e)});
function landing(px,py,p,touch,r,w,h,viewport){
 const u=r.width/w,v=r.height/h;
 const lift=touch?Math.min(38,Math.max(16,v*.72),Math.max(0,viewport-r.bottom-6)):0;
 let left=px-u*p.w/2,top=py-v*p.h*(touch?1:.5)-lift;
 if(touch&&py>=r.top-8)top=Math.max(r.top,top);
 if(touch&&px>=r.left-6&&px<=r.right+6)left=Math.min(r.right-u*p.w,Math.max(r.left,left));
 const x=Math.round((left-r.left)/u),y=Math.round((top-r.top)/v);
 return {x,y,left,top,u,v};
}
function move(e){
 if(!drag||e.pointerId!==drag.id)return;
 drag.pointer={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId,pointerType:e.pointerType};
 const {p,el,touch}=drag,all=$('.board').children;
 const first=all[0].getBoundingClientRect(),last=all[all.length-1].getBoundingClientRect();
 const r={left:first.left,top:first.top,right:last.right,bottom:last.bottom,width:last.right-first.left,height:last.bottom-first.top};
 const {x,y,u,v}=landing(e.clientX,e.clientY,p,touch,r,g.w,g.h,innerHeight);
 const ok=legal(p,x,y);
 const lift=touch?Math.min(38,Math.max(16,v*.72),Math.max(0,innerHeight-r.bottom-6)):0;
 drag.floatX=e.clientX-u*p.w/2;drag.floatY=e.clientY-v*p.h*(touch?1:.5)-lift;
 if(!drag.frame)drag.frame=requestAnimationFrame(animateFloat);
 if(x===drag.x&&y===drag.y&&ok===drag.ok)return;
 resetPreview();Object.assign(drag,{x,y,ok});if(!ok)return;
 const ids=new Set(p.coords.map(([a,b])=>(b+y)*g.w+x+a));
 p.coords.forEach(([a,b])=>{let i=(b+y)*g.w+x+a;all[i].classList.add('preview');all[i].insertAdjacentHTML('afterbegin',block(p.c,gemAt(p,a,b)))});
 lines(ids).ids.forEach(i=>all[i].classList.add('clear'));drag.ids=ids;
}
function animateFloat(){if(!drag)return;const d=drag,x=d.floatX,y=d.floatY;let left=parseFloat(d.el.dataset.x),top=parseFloat(d.el.dataset.y);if(!Number.isFinite(left)||!Number.isFinite(top)){left=x;top=y}left+=(x-left)*.32;top+=(y-top)*.32;if(Math.abs(x-left)<.25&&Math.abs(y-top)<.25){left=x;top=y;d.frame=0}else d.frame=requestAnimationFrame(animateFloat);d.el.dataset.x=left;d.el.dataset.y=top;d.el.style.transform=`translate3d(${left}px,${top}px,0)`}
function refreshDrag(){if(drag?.pointer){move(drag.pointer)}}
app.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)drag.pointer={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId,pointerType:e.pointerType}},true);app.addEventListener('pointermove',move);app.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;move(e);let d=drag;cancelDrag();if(d.ok)place(d)});for(let ev of ['pointercancel','lostpointercapture'])app.addEventListener(ev,e=>{if(e.pointerId===drag?.id)cancelDrag()});
function effect(text){notify(text);sound('event');$('.event')?.classList.add('flash')}
function resolveMove(state,l,count,bonus){
 const n=l.rows+l.cols,cross=Number(l.rows>0&&l.cols>0),old=state.chain;
 state.chain=n&&(state.combo||state.event===3)?old+1:0;
 const mult=state.event===3?1+Math.max(0,state.chain-1)*1.5:Math.max(1,state.chain);
 let gems=0,ice=false,gemsByType=[0,0,0];
 for(const j of l.ids){
  const cell=state.board[j];
  if(cell.ice){cell.ice=false;ice=true;continue}
  if(Number.isInteger(cell.gem)){gems++;gemsByType[cell.gem]++;state.gemCounts[cell.gem]++}
  state.board[j]=null;
 }
 const gain=count*5+bonus+Math.round(n*50*mult)+cross*(state.event===1?300:150)+(state.mode===2?50*gems:0);
 state.points+=gain;
 if(state.type>=0)state.value=state.type===3?state.chain:state.value+[gain,n,cross,0,gems,l.cols][state.type];
 return {n,cross,old,gain,ice,gems,gemsByType};
}
async function place({p,i,ids,x,y}){
 busy=true;const game=g;g.moves++;g.pieces[i]=null;
 let bonus=0;
 ids.forEach(j=>{let row=Math.floor(j/g.w)-y,col=j%g.w-x;g.board[j]={color:p.c};const gem=gemAt(p,col,row);if(Number.isInteger(gem))g.board[j].gem=gem;if(g.bonus.delete(j))bonus+=75});
 const l=lines();draw();const nodes=$('.board').children;
 ids.forEach(j=>nodes[j].firstElementChild.classList.add('pop'));
 l.ids.forEach(j=>{nodes[j].classList.add('burn');burst(nodes[j],Number.isInteger(g.board[j]?.gem)?[5,4,2][g.board[j].gem]:g.board[j].color)});
 const {n,cross,old,gain,ice,gems,gemsByType}=resolveMove(g,l,ids.size,bonus);
let dirty=false;
if(g.mode===1){let prev=progress(g.index),next={...prev};if(g.points>prev.score)next.score=g.points;if(next.score!==prev.score){data.progress[g.size+':'+g.index]=next;dirty=true}}
if(g.points>best(g.mode,g.size)){data.scores[g.mode+':'+g.size]=g.points;dirty=true}
if(dirty)save();
hud();sound(cross?'cross':n?'line':'place');buzz(n?28:9);if(n&&g.chain>1&&g.combo){sound('combo',g.chain);if(g.chain>=3)$('.board').classList.add('shake')}
if(gems)effect(`${gemsByType.map((count,type)=>count?`${crystalNames[type]} ×${count}`:'').filter(Boolean).join(' · ')} · ${cross?'крест':g.chain>1?'комбо ×'+g.chain:'очистка линий'}`);else if(cross&&g.event===1)effect('Двойной крест! +'+gain);else if(ice)effect('Лёд разбит!');else if(bonus)effect('Прилив! +'+bonus);else if(old&&!n&&g.event===3)effect('Серия прервана');else if(n)notify((cross?'Крест! ':g.chain>1?'Комбо ×'+g.chain+' ':'Линии: '+n+' ')+'+'+gain);
if(n&&data.effects)await new Promise(r=>setTimeout(r,250));if(game!==g)return;$('.board').classList.remove('shake');let win=g.mode===1&&g.gemTargets.every((needed,type)=>g.gemCounts[type]>=needed),end=g.limit&&g.moves>=g.limit;if(!win&&!end&&g.pieces.every(p=>!p))spawn();draw();if(g.moves%3===0)document.querySelectorAll('.shape').forEach(el=>el.classList.add('pop'));busy=false;if(win||end||!g.pieces.some(fits))finish(win||!!end&&g.mode===2)}
function finish(win){g.over=true;let stars=0;if(g.mode===1){let prev=progress(g.index);if(win)stars=1+Number(g.moves<=g.limit*.85)+Number(g.moves<=g.limit*.7);data.progress[g.size+':'+g.index]={...prev,stars:Math.max(prev.stars,stars),score:Math.max(prev.score,g.points)};save()}sound(win?'win':'loss');if(win)for(let i=0;i<14;i++)burst($('.board').children[rand(g.board.length)],rand(6));notify('');let crystalSummary=g.mode===1?`<div class="resultCrystalGoals">${g.gemTargets.map((needed,type)=>`<span>${crystalIcon(type)}<b>${crystalNames[type]} ${g.gemCounts[type]}/${needed}</b></span>`).join('')}</div>`:'';modal(win?'Победа!':'Игра окончена',`<div class="big">${g.mode===1?'💎 '+g.value+'/'+g.target:g.points}</div>${crystalSummary}${stars?`<div class="stars" style="font-size:34px">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</div>`:''}<p style="text-align:center">${win?'Цель достигнута':g.limit&&g.moves>=g.limit?'Ходы закончились':'Нет места для фигур'} · ${g.mode===1?'Собрано по видам кристаллов':'Рекорд: '+best(g.mode,g.size)}</p>`+(win&&g.mode===1&&g.index<levels.length-1?btn('level:'+(g.index+1),'Следующий уровень','primary'):'')+btn('retry','Ещё раз','primary')+(g.mode===1?btn('map','Карта уровней','alt'):'')+btn('home','В меню','alt'),'')}
function pause(){if(!g||g.over)return;cancelDrag();modal('Пауза',`<p>${modes[g.mode]}${g.mode===0?' · '+difficultyNames[g.classicDifficulty]:''} · ${g.size} · ${g.points} очков<br>${rules[g.event]}</p>`+btn('close','Продолжить','primary')+btn('retry','Начать заново','alt')+btn('settings','Настройки','alt')+btn('home','В меню','alt'))}
const canvas=$('#fx'),ctx=canvas.getContext('2d');let particles=[],frame;
function resize(){
 const d=window.devicePixelRatio||1,w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 canvas.style.width=w+'px';canvas.style.height=h+'px';
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);fit();refreshDrag();
}
let resizeFrame=0;
function scheduleResize(){if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()})}
function watchDensity(){
 const query=matchMedia(`(resolution: ${window.devicePixelRatio||1}dppx)`);
 query.addEventListener?.('change',()=>{scheduleResize();watchDensity()},{once:true});
}
watchDensity();
function burst(el,c){if(!data.effects)return;let r=el.getBoundingClientRect();for(let k=0;k<8;k++)particles.push({x:r.x+r.width/2,y:r.y+r.height/2,vx:Math.random()*9-4.5,vy:Math.random()*8-6,color:colors[c][rand(2)],life:1});if(!frame)frame=requestAnimationFrame(animate)}
function animate(){ctx.clearRect(0,0,innerWidth,innerHeight);particles=particles.filter(p=>p.life>0);for(let p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.27;ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,7*p.life,7*p.life);p.life-=.034}frame=particles.length?requestAnimationFrame(animate):0}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&g&&!overlay.children.length)pause()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(overlay.children.length)overlay.querySelector('.round')?.click();else pause()}});
document.addEventListener('change',e=>{let k=e.target.id;if(['sound','effects','vibrate'].includes(k)){data[k]=e.target.checked;document.body.classList.toggle('noFX',!data.effects);save();if(!g)document.querySelectorAll('.top button').forEach(b=>b.classList.toggle('off',data[b.dataset.a]===false));if(k==='sound')sound('pick');if(k==='vibrate')buzz(20)}});
document.addEventListener('click',e=>{
let b=e.target.closest('[data-a]');if(!b)return;
let [a,v]=b.dataset.a.split(':');
switch(a){
case 'language':if(b.dataset.lang&&b.dataset.lang!==fallbackLanguage){fallbackLanguage=b.dataset.lang;try{localStorage.setItem(fallbackKey,fallbackLanguage)}catch{};fallbackTranslate()}document.querySelectorAll('[data-a="language"]').forEach(button=>{const active=button.dataset.lang===fallbackLanguage;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});break;
case 'download':exportProject();break;
case 'size':chooseSize(v,b);break;
case 'appearance':data.appearance=v==='child'?'child':'normal';save();menu();break;
case 'settings':settings();break;
case 'sound':case 'vibrate':data[a]=!data[a];save();b.classList.toggle('off',!data[a]);if(a==='sound')sound('pick');else buzz(25);break;
case 'reset':modal('Сбросить прогресс?', '<p>Все рекорды, звёзды и настройки будут удалены.</p>'+btn('confirm','Удалить всё','danger')+btn('settings','Отмена','alt'),'settings');break;
case 'confirm':pendingSize=false;data=defaults();save();menu();break;
case 'help':modal('Как играть','<p>Перетащите фигуру из нижнего лотка на свободные клетки. На сенсорном экране фигура поднимается над пальцем. Отпустите, когда увидите нужную тень.</p><p>Заполните ряд или столбец целиком, чтобы очистить его. Одновременная очистка ряда и столбца даёт бонус за крест. Очищайте линии на ходах подряд для комбо.</p><p>После установки трёх фигур появятся новые. Если ни одна не помещается, игра окончена. Кристаллы собираются при очистке их клеток.</p>'+btn('close','Понятно','primary'));break;
case 'records':modal('Рекорды','<div class="stat"><b>Поле</b><b>Классика</b><b>Приключение</b><b>Кастом</b></div>'+[...new Set([...sizes,...Object.keys(data.scores).map(k=>k.split(':')[1])])].map(s=>`<div class="stat"><b>${s}</b>${modes.map((_,i)=>`<span>${best(i,s)}</span>`).join('')}</div>`).join(''));break;
case 'classic':classicMenu();break;
case 'classic-difficulty':if(difficultyRanges[v]){data.classicDifficulty=v;save();start(0,0,v)}break;
case 'chapter':map(Math.max(0,Math.min(Math.ceil((levels?.length||300)/25)-1,+v)));break;
case 'custom':custom();break;
case 'figure-editor':openFigureEditor();break;
case 'edit-slot':openFigureEditor(+v);break;
case 'map':map();break;
case 'level':levelInfo(+v);break;
case 'play':start(1,+v);break;
case 'retry':start(g.mode,g.index,g.classicDifficulty||data.classicDifficulty);break;
case 'pause':pause();break;
case 'home':menu();break;
case 'close':overlay.innerHTML='';if(g?.over)menu();else fit();break}});
resize();menu();fallbackTranslate();
new MutationObserver(records=>{if(fallbackLanguage!=='en')return;for(const record of records){for(const node of record.addedNodes||[]){if(node.nodeType===Node.ELEMENT_NODE)fallbackTranslate(node);else if(node.nodeType===Node.TEXT_NODE&&node.nodeValue.trim())node.nodeValue=fallbackConvert(node.nodeValue)}}}).observe(document.body,{childList:true,subtree:true,characterData:true});
// Package tools
function zipFiles(files){
 const encode=s=>new TextEncoder().encode(s),parts=[],directory=[];
 let offset=0;
 const block=n=>new DataView(new ArrayBuffer(n));
 const u16=(d,i,n)=>d.setUint16(i,n,true),u32=(d,i,n)=>d.setUint32(i,n,true);
 for(const [path,source] of Object.entries(files)){
  const name=encode(path),bytes=encode(source),size=bytes.length;
  let crc=-1;
  for(const b of bytes){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const header=block(30);u32(header,0,0x04034b50);u16(header,4,20);u16(header,6,2048);u16(header,12,23585);
  u32(header,14,~crc);u32(header,18,size);u32(header,22,size);u16(header,26,name.length);
  const entry=block(46);u32(entry,0,0x02014b50);u16(entry,4,20);
  new Uint8Array(entry.buffer,6,26).set(new Uint8Array(header.buffer,4));u32(entry,42,offset);
  parts.push(header,name,bytes);directory.push(entry,name);offset+=30+name.length+size;
 }
 const end=block(22);u32(end,0,0x06054b50);u16(end,8,directory.length/2);u16(end,10,directory.length/2);
 u32(end,12,directory.reduce((n,b)=>n+b.byteLength,0));u32(end,16,offset);
 return new Blob([...parts,...directory,end],{type:'application/zip'});
}
function projectFiles(){
 const original=$('#gameSource').textContent.split('// Package tools')[0].replace("case 'download':exportProject();break;",'').replace("(typeof exportProject==='function'?btn('download','Скачать проект · ZIP','alt'):'')+",'');
 let main=original;
 const files={};
 function take(a,b){const i=main.indexOf(a),j=main.indexOf(b,i+1);if(i<0||j<i)throw Error(a);const s=main.slice(i,j);main=main.slice(0,i)+main.slice(j);return s}
 let imports='';
 function module(name,symbols,body){
  files['src/'+name+'.js']=body.trim()+'\n\nexport { '+symbols+' };\n';
  imports+=`import { ${symbols} } from './${name}.js';\n`;
 }
 module('graphics','colors,paint,cube,icon,logo,art',take('const colors=','const patterns=')+take('function logo()','const sizes='));
 module('pieces','patterns,cells,rand,shuffle,poolIds',take('const patterns=',"$('#decor').innerHTML")+take('const rand=','function start(')+take('function poolIds(','function spawn('));
 module('scoring','resolveMove',take('function resolveMove(','async function place('));
 module('pointer','landing',take('function landing(','function move('));
 const board=take('function legal(','function hud(');
 module('board','boardRules',`function boardRules(g){\n${board}\nreturn {legal,fits,lines};\n}`);
 main=`const legal=(...args)=>boardRules(g).legal(...args);\nconst lines=(...args)=>boardRules(g).lines(...args);\nconst fits=p=>boardRules(g).fits(p);\n`+main;
 const audioFns=take('function sound(','function best(');
 module('audio','createAudio',`function createAudio(options,canVibrate){\nlet audio;\n${audioFns.replaceAll('data.','options().')}\nreturn {sound,buzz};\n}`);
 main=main.replace('busy=false,audio,noticeTimer;','busy=false,noticeTimer;\nconst {sound,buzz}=createAudio(()=>data,canVibrate);');
 const loader=take('function loadLevels()','const progress=');
 files['src/levels.js']=loader.split('`')[1]+';\n';
 main=main.replace('const progress=',`function loadLevels(){return levelPromise??=import('./levels.js').then(m=>m.default)}\nconst progress=`);
 const opts=take('function custom(){','const goalNames=');
 module('custom','custom',opts.replace('function custom(){','function custom({data,pendingSize,modal,num,select,check,events,rules,best,$,apply}){').replace('pendingSize=false;data.custom=c;save();start(2)','apply(c)'));
 main=main.replace("case 'custom':custom();",`case 'custom':custom({data,pendingSize,modal,num,select,check,events,rules,best,$,apply(c){pendingSize=false;data.custom=c;save();start(2)}});`);
 files['src/main.js']=imports+'\n'+main;
 files['local.js']="'use strict';\n(()=>{\n"+original+'\n})();';
 files['style.css']=$('style').textContent.replaceAll('}','}\n');
 files['index.html']=`<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
  <title>Bloksi Blast!</title><link rel="stylesheet" href="style.css"></head>
<body><div id="decor"></div><main id="app"></main><canvas id="fx"></canvas><div id="toast" role="status"></div><div id="overlay"></div>
<script>
const local=location.protocol==='file:';
const game=document.createElement('script');
if(!local)game.type='module';
game.src=local?'./local.js':'./src/main.js';document.body.append(game);
if(location.protocol==='https:'&&window.isSecureContext&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
<\/script></body></html>`;
 const assets=['./',...Object.keys(files).filter(k=>k!=='local.js').map(k=>'./'+k)];
 files['sw.js']=`const version='bloksi-'+${Date.now()};
const assets=${JSON.stringify(assets)};
const urls=new Set(assets.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(assets))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bloksi-')&&k!==version).map(k=>caches.delete(k))))));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!urls.has(event.request.url))return;
 event.respondWith(caches.open(version).then(async cache=>(await cache.match(event.request))||fetch(event.request)));
});`;
 return files;
}
function exportProject(){
 try{
 const files=projectFiles();
 const zip=zipFiles(files),link=document.createElement('a');
 link.download='bloksi.zip';link.href=URL.createObjectURL(zip);document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),60000);
 notify('ZIP подготовлен · '+Object.keys(files).length+' файлов');
 }catch(err){notify('Не удалось собрать архив: '+err.message)}
}

