import { colors,paint,cube,icon,logo,art } from './graphics.js';
import { patterns,cells,rand,shuffle,poolIds } from './pieces.js';
import { resolveMove } from './scoring.js';
import { landing } from './pointer.js';
import { boardRules } from './board.js';
import { createAudio } from './audio.js';
import { custom,createFigureEditor,editorShape } from './custom.js';
import { exportProject } from './package.js';
import { viewportState,watchViewport } from './viewport.js';
import { createReplayStore } from './brick-replay-store.js';
import { createBrickMode } from './brick-mode.js';
import { BrickGame } from './brick-game.js';
import { getLanguage, initLanguage, toggleLanguage } from './i18n.js';

const legal=(...args)=>boardRules(g).legal(...args);
const lines=(...args)=>boardRules(g).lines(...args);
const fits=p=>boardRules(g).fits(p);

const $=s=>document.querySelector(s),app=$('#app'),overlay=$('#overlay'),key='bloksi:v2',canVibrate=typeof navigator.vibrate==='function';
const defaults=()=>({size:'8×8',appearance:'normal',classicDifficulty:'normal',sound:true,effects:true,vibrate:canVibrate,scores:{},progress:{},figurePool:Array(6).fill(null),custom:{w:8,h:8,fill:10,crystals:false,combo:true,event:0,limit:0,pool:0}});
let data=defaults();try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const hadSharedGemWallet='gems' in data||Object.values(data.progress||{}).some(level=>level&&'gems' in level);delete data.gems;for(const level of Object.values(data.progress||{}))if(level)delete level.gems;
if(!['normal','child'].includes(data.appearance))data.appearance='normal';
if(!['easy','normal','hard','expert'].includes(data.classicDifficulty))data.classicDifficulty='normal';
if(!Array.isArray(data.figurePool))data.figurePool=Array(6).fill(null);else data.figurePool=data.figurePool.map(figure=>figure||null);
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{notify('Хранилище недоступно — прогресс только в памяти')}}
if(hadSharedGemWallet)save();
$('#decor').innerHTML=[[10,23,-16,2,13],[89,23,15,0,23],[2,55,13,4,5],[96,53,-13,1,16],[14,84,15,3,24],[86,85,-12,4,12]].map(([x,y,a,c,k])=>`<div class="scatter" style="left:${x}%;top:${y}%;--a:${a}deg;${paint(c)};font-size:clamp(27px,4.4vw,72px)">${cells(patterns[k]).map(([i,j])=>`<div class="cube" style="grid-area:${j+1}/${i+1};width:1em;height:1em"></div>`).join('')}</div>`).join('')+[[20,40],[77,67],[80,10],[6,73],[91,37],[24,92],[72,89],[21,13]].map(([x,y],i)=>`<b class="spark" style="left:${x}%;top:${y}%;font-size:${i%2?26:40}px">✦</b>`).join('');
$('#snow').innerHTML=Array.from({length:110},(_,i)=>`<i class="flake" style="left:${(i*47+13)%100}%;--fall:${9+i*17%13}s;--delay:-${i*13%21}s;--drift:${i*29%19-9}vw;--flake-size:${11+i*7%18}px;opacity:${.38+i%5*.12}">❄</i>`).join('');
const sizes=['6×6','8×8','9×9','10×10','12×12','8×10','10×8'],modes=['Классика','Приключение','Кастом'],events=['Без событий','Двойной крест','Ледяные клетки','Гонка комбо','Прилив очков','Редкие фигуры'],rules=['','Бонус за крест удвоен','Снежинки нужно очистить дважды','Каждый подряд успешный ход увеличивает множитель. Пропуск сбрасывает серию.','Золотые звёзды дают 75 очков при установке. Меняются через 3 хода.','Каждая вторая тройка — редкие формы'];
let g,levels,levelPromise,drag,busy=false,noticeTimer,mapChapter=0,scoreDisplay=0,scoreFrame=0;
const {sound,buzz}=createAudio(()=>data,canVibrate);
function notify(s){let t=$('#toast');clearTimeout(noticeTimer);t.textContent=s;noticeTimer=setTimeout(()=>t.textContent='',1450)}
function best(m,size){return data.scores[m+':'+size]||0}
function btn(a,label,cls=''){return `<button class="${cls}" data-a="${a}">${label}</button>`}
function languageButton(){const current=getLanguage();return `<div class="languageSwitch" role="group" aria-label="Выбор языка">${['ru','en'].map(lang=>`<button type="button" data-a="language" data-lang="${lang}" aria-pressed="${current===lang}" class="${current===lang?'active':''}">${lang.toUpperCase()}</button>`).join('')}</div>`}
function menu(){g=null;busy=false;overlay.innerHTML='';document.body.classList.remove('playing');document.body.classList.toggle('noFX',!data.effects);document.body.classList.toggle('childMode',data.appearance==='child');app.innerHTML=`<header class="top">${btn('records',icon('trophy',27)+'Рекорды')}${languageButton()}${['sound',...(canVibrate?['vibrate']:[]),'settings'].map((v,i)=>`<button aria-label="${v==='sound'?'Звук':v==='vibrate'?'Вибрация':'Настройки'}" data-a="${v}" class="${data[v]===false?'off':''}">${icon(v,26)}</button>`).join('')}</header><section class="menu"><div class="appearanceToggle" role="group" aria-label="Вид игры">${btn('appearance:normal','Обычный',data.appearance==='normal'?'active':'')}${btn('appearance:child','Детский',data.appearance==='child'?'active':'')}</div>${logo()}<div class="panel"><div class="label">Размер поля</div><div class="sizes">${sizes.map((s,i)=>{let x=[3,4,5,5,6,4,5][i],y=[3,4,5,5,6,5,4][i];return btn('size:'+s,`<div class="gridIcon" style="grid-template-columns:repeat(${x},1fr);${i===5?'width:70%':i===6?'height:23px;margin:3px 0':''}">${'<i></i>'.repeat(x*y)}</div>${s}`,s===data.size?'active':'')}).join('')}</div><div class="modes">${modes.map((v,i)=>btn(['classic','map','custom'][i],`${art(i)}<span>${v}<small>Рекорд: ${best(i,data.size).toLocaleString('ru-RU')}</small></span>${icon('next',26)}`,'mode '+['blue','purple','mint'][i])).join('')}</div></div><button class="mode brickEntry" data-a="brick-home"><span class="brickEntryMark">${icon('brick',34)}</span><span>Brick 2D / 3D<small>Отдельная партия · объёмный обзор</small></span>${icon('next',26)}</button>${replayStore.getLast()?.game?btn('last-overview','Последняя партия · 3D','lastReview'):''}${btn('help',icon('help',21)+'Как играть','help')}</section>`}
function modal(title,body,close='close'){overlay.innerHTML=`<section class="panel sheet" role="dialog" aria-modal="true"><div class="row"><h2>${title}</h2>${close?btn(close,icon('close'),'round'):''}</div>${body}</section>`;overlay.querySelector('button')?.focus({preventScroll:true})}
const check=(id,label,val)=>`<label class="row field">${label}<input type="checkbox" id="${id}" ${val?'checked':''}></label>`,num=(id,label,val,min,max)=>`<label class="row field">${label}<input required type="number" id="${id}" value="${val}" min="${min}" max="${max}"></label>`,select=(id,label,arr,val)=>`<label class="row field">${label}<select id="${id}">${arr.map((v,i)=>`<option value="${i}" ${i===val?'selected':''}>${v}</option>`).join('')}</select></label>`;
function settings(){modal('Настройки',languageButton()+check('sound','Звук',data.sound)+check('effects','Анимации и частицы',data.effects)+(canVibrate?check('vibrate','Вибрация',data.vibrate):'')+(g?'':btn('download','Скачать проект · ZIP','alt')+btn('checks','Проверка игры','alt')+btn('reset','Сбросить прогресс','danger settingsAction'))+`<nav class="legalLinks" aria-label="Юридическая информация"><a href="./privacy.html">Политика конфиденциальности</a><a href="./eula.html">Лицензионное соглашение (EULA)</a></nav>`+btn(g?'pause':'close','Готово','primary settingsAction'),g?'pause':'close')}
async function diagnostics(){
 if(g)return;
 const results=[];
 function test(title,fn){let pass=false;try{pass=!!fn()}catch{}results.push(`<div class="row field">${title}<b style="color:${pass?'#079879':'#d64e62'}">${pass?'OK':'Ошибка'}</b></div>`)}
 test('Чтение и запись localStorage',()=>{
  const id=key+':test:'+Date.now(),s=JSON.stringify({...data,custom:{...data.custom,w:7,h:11,event:4}});
  try{localStorage.setItem(id,s);return localStorage.getItem(id)===s}finally{localStorage.removeItem(id)}
 });
 test('Brick replay · ход, финальный снимок, bloksi:v2 не меняется',()=>{
  const replayKey='bloksi:replay:v1',oldReplay=localStorage.getItem(replayKey),oldSave=localStorage.getItem(key);
  try{localStorage.removeItem(replayKey);const store=createReplayStore(),sample={w:2,h:2,moves:1,points:20,board:[{color:2,gem:1},null,null,null]};store.begin(sample);store.record({...sample,moves:2},'move');store.finish({...sample,moves:3},'game-over');const last=store.getLast();return last?.status==='game-over'&&last.game.moves===3&&store.getHistory().length===3&&localStorage.getItem(key)===oldSave}
  finally{if(oldReplay===null)localStorage.removeItem(replayKey);else localStorage.setItem(replayKey,oldReplay)}
 });
 test('Brick · отдельное поле и рекорд, bloksi:v2 не меняется',()=>{
  const recordKey='bloksi:brick:v1:record',oldRecord=localStorage.getItem(recordKey),oldSave=localStorage.getItem(key);
  let brick;
  try{
   localStorage.removeItem(recordKey);
   brick=new BrickGame();
   const snapshot=brick.snapshot(),active=snapshot.board.filter(cell=>cell?.active);
   brick.drop();
   return snapshot.mode==='brick'&&snapshot.w===10&&snapshot.h===18&&active.length===4&&localStorage.getItem(key)===oldSave&&localStorage.getItem(recordKey)!==null;
  }finally{
   brick?.destroy();
   if(oldRecord===null)localStorage.removeItem(recordKey);else localStorage.setItem(recordKey,oldRecord);
  }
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
const goalNames=['Набрать очки','Очистить линии','Сделать крест','Серия очисток','Собрать алмазы','Очистить столбцы'];
const chapterNames=['Солнечная долина','Ледяные вершины','Звёздные острова','Северное сияние','Хрустальный лес','Праздничная деревня','Морозная бухта','Звёздная ночь','Снежные равнины','Полярный экспресс','Алмазный дворец','Новогодняя вершина'];
const difficultyNames={easy:'Лёгкая',normal:'Обычная',hard:'Сложная',expert:'Эксперт'};
const difficultyRanges={easy:[1,4],normal:[1,6],hard:[2,8],expert:[3,10]};
const crystalNames=['Алмаз','Аметист','Цитрин'];
function crystalTargets(index,total){let base=Math.floor(total/3),extra=total%3,start=index%3;return [0,1,2].map(type=>base+Number((type-start+3)%3<extra))}
function crystalIcon(type){return `<span class="crystal crystal${type}" role="img" aria-label="${crystalNames[type]}" title="${crystalNames[type]}"></span>`}
function block(color,type){return `<div class="gemBlock">${cube(color)}${Number.isInteger(type)?crystalIcon(type):''}</div>`}
function gemAt(p,x,y){return p.gems?.find(([gx,gy])=>gx===x&&gy===y)?.[2]}
function withSeededRandom(seed,run){const original=Math.random;let state=seed>>>0;Math.random=()=>{state=(state+0x6D2B79F5)|0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};try{return run()}finally{Math.random=original}}
function randomCrystalType(){let needed=[];for(let type=0;type<3;type++){let onBoard=g.board.reduce((n,cell)=>n+(cell?.gem===type?1:0),0),left=Math.max(0,g.gemTargets[type]-g.gemCounts[type]-onBoard);for(let i=0;i<left;i++)needed.push(type)}return needed.length?needed[rand(needed.length)]:rand(3)}
function loadLevels(){return levelPromise??=import('./levels.js').then(m=>m.default)}
const progress=i=>data.progress['9×9:'+i]||{stars:0,score:0};
async function map(chapter=mapChapter){levels=await loadLevels();mapChapter=Math.max(0,Math.min(chapter,Math.ceil(levels.length/25)-1));const first=mapChapter*25,last=Math.min(first+25,levels.length);modal('Приключение · 9×9',`<div class="chapterNav">${btn('chapter:'+(mapChapter-1),'‹','alt chapterArrow')}${btn('chapter:'+mapChapter,`Глава ${mapChapter+1} из ${Math.ceil(levels.length/25)} · ${chapterNames[mapChapter%chapterNames.length]}`,'alt chapterTitle')}${btn('chapter:'+(mapChapter+1),'›','alt chapterArrow')}</div><div class="levels">${levels.slice(first,last).map((l,k)=>{let i=first+k,s=progress(i).stars,lock=i&&!progress(i-1).stars;return `<button data-a="level:${i}" ${lock?'disabled':''}>${lock?icon('lock',20):i+1}<span class="stars">${'★'.repeat(s)+'☆'.repeat(3-s)}</span></button>`}).join('')}</div><p class="chapterHint">Собирай кристаллы очисткой линий и крестов. Серия очисток усиливает комбо. Глава ${mapChapter+1}: ${last-first} уровней · поле 9×9.</p>${btn('chapter:'+(mapChapter+1),'Следующая глава →','primary')}`,'close')}
function levelInfo(i){let [t,n,m,f,e]=levels[i],goals=crystalTargets(i,n);mapChapter=Math.floor(i/25);modal('Уровень '+(i+1),`<h3>Собери кристаллы этого уровня</h3><div class="levelCrystalGoals">${goals.map((count,type)=>`<span title="${crystalNames[type]}">${crystalIcon(type)}<b>${count} ${crystalNames[type].toLowerCase()}</b></span>`).join('')}</div><p>${m} ходов · Поле 9×9</p>${e?`<h3>${events[e]}</h3><p>${rules[e]}</p>`:''}`+btn('play:'+i,'Играть','primary'),'map')}
function classicMenu(){const descriptions={easy:'В основном компактные формы: проще находить место.',normal:'Сбалансированный набор форм для обычной игры.',hard:'Чаще приходят крупные и неудобные формы.',expert:'Преобладают большие формы с длинными сторонами.'};modal('Классика · сложность',Object.entries(difficultyNames).map(([id,name])=>`<button data-a="classic-difficulty:${id}" class="difficultyChoice ${data.classicDifficulty===id?'active':''}"><b>${name}</b><small>${descriptions[id]}</small></button>`).join(''))}
function brickSnapshot(status='playing'){if(!g)return null;return{mode:g.mode,index:g.index,w:g.w,h:g.h,size:g.size,moves:g.moves,points:g.points,chain:g.chain,value:g.value,gemCounts:g.gemCounts,gemTargets:g.gemTargets,status,board:g.board.map(cell=>cell?{color:cell.color,...(Number.isInteger(cell.gem)?{gem:cell.gem}:{}),...(cell.ice?{ice:true}:{})}:null),pieces:g.pieces.map(piece=>piece?{w:piece.w,h:piece.h,c:piece.c,coords:piece.coords,gems:piece.gems}:null)}}
const replayStore=createReplayStore();
const brickMode=createBrickMode({app,replayStore,exitToMenu:()=>menu(),onCell:cell=>notify(`Клетка ${cell.x+1}, ${cell.y+1}`)});
function start(mode,index=0,difficulty=data.classicDifficulty){cancelDrag();overlay.innerHTML='';if(scoreFrame)cancelAnimationFrame(scoreFrame);scoreFrame=0;scoreDisplay=0;let [w,h]=mode===1?[9,9]:data.size.split('×').map(Number),[type,target,limit,fill,event]=mode===1?levels[index]:[-1,0,0,0,0],c={w,h,fill,limit,event,combo:true,pool:0,crystals:mode===1||type===4};if(mode===2)Object.assign(c,data.custom);let count=c.w*c.h;g={...c,mode,index,type,target,gemTargets:mode===1?crystalTargets(index,target):[0,0,0],classicDifficulty:difficulty,size:c.w+'×'+h,board:Array(count).fill(null),pieces:[],moves:0,points:0,chain:0,value:0,gemCounts:[0,0,0],bonus:new Set(),batch:0,over:false};busy=false;const levelSeed=(0x51f15e+Math.imul(index+1,0x9e3779b1))>>>0;const buildBoard=()=>{let ids=shuffle([...g.board.keys()]),amount=Math.round(count*c.fill/100);for(let i of ids){if(!amount)break;g.board[i]={color:rand(6)};if(lines().ids.size)g.board[i]=null;else amount--}let filled=ids.filter(i=>g.board[i]);if(g.event===2){if(!filled.length)for(let i of ids.slice(0,3)){g.board[i]={color:5};filled.push(i)}shuffle(filled).slice(0,Math.ceil(count/22)).forEach(i=>g.board[i].ice=true)}if(mode===1)for(const cell of g.board)if(cell&&!cell.ice&&rand(100)<43)cell.gem=randomCrystalType()};if(mode===1)withSeededRandom(levelSeed,buildBoard);else buildBoard();
 document.body.classList.add('playing');app.innerHTML=`<div class="play" data-mode="${mode}"><div class="sidePanel"><div class="hud row"><div class="hudCurrent"><span id="points" class="score"></span><small class="recordLine">Рекорд <b id="best"></b></small></div><div class="hudRight">${btn('brick-overview','3D','round')}${btn('pause',icon('pause'),'round')}</div></div><div class="objective"></div><div class="tray"></div></div><div class="boardSpace"><div class="board"></div></div></div>`;if(mode===1)withSeededRandom(levelSeed^0x6d2b79f5,()=>spawn());else spawn();draw();fit();replayStore.begin(brickSnapshot());sound('pick')}
function spawn(){
 const rare=g.event===5&&g.batch%2===1;g.batch++;
 let ids=poolIds(g.pool,rare);
 function piece(i){const s=patterns[i],p={coords:cells(s),w:s.split('/')[0].length,h:s.split('/').length,c:rand(6),gems:[]};if(g.mode===1&&rand(100)<43){const [x,y]=p.coords[rand(p.coords.length)];p.gems.push([x,y,randomCrystalType()])}return p}
 if(g.mode===0){const [min,max]=difficultyRanges[g.classicDifficulty]||difficultyRanges.normal,candidates=patterns.map((s,i)=>({i,n:cells(s).length})).filter(p=>p.n>=min&&p.n<=max);ids=candidates.map(p=>p.i);let available=shuffle(candidates);g.pieces=Array.from({length:3},()=>{if(!available.length)available=shuffle(candidates);const selected=available.splice(rand(available.length),1)[0];return piece(selected.i)});const playable=shuffle(candidates.filter(({i})=>fits(piece(i))));const playableSlots=g.pieces.map((p,index)=>fits(p)?index:-1).filter(index=>index>=0);if(playable.length){if(playableSlots.length>1&&rand(100)<30){const losing=shuffle(candidates.filter(({i})=>!fits(piece(i))));if(losing.length)g.pieces[playableSlots[rand(playableSlots.length)]]=piece(losing[0].i)}else if(!playableSlots.length){g.pieces[rand(g.pieces.length)]=piece(playable[0].i)}}}
 else g.pieces=Array.from({length:3},()=>piece(ids[rand(ids.length)]));
 if(g.mode===2){const saved=data.figurePool.filter(Boolean);if(saved.length){const chosen=shuffle([...saved]).slice(0,3).map(s=>editorShape(s.coords,s.c));chosen.forEach((p,i)=>g.pieces[i]=p)}}
 if(!g.pieces.some(fits)){
  const ok=shuffle(ids).map(piece).find(fits);
  if(ok)g.pieces[0]=ok;
  else if(!g.moves&&g.mode!==0){
   const p=piece(20);g.pieces[0]=p;
   const keep=new Set(p.coords.map(([x,y])=>y*g.w+x));
   const free=shuffle(g.board.flatMap((cell,j)=>!cell&&!keep.has(j)?[j]:[]));
   for(const j of keep){if(g.board[j]){const old=g.board[j];g.board[j]=null;for(const k of free){if(g.board[k])continue;g.board[k]=old;if(!lines().ids.size)break;g.board[k]=null}}}
  }
 }
 if(g.event===4)g.bonus=new Set(shuffle(g.board.flatMap((b,i)=>b?[]:[i])).slice(0,3));
 if(rare)effect('Редкие фигуры!');
}
function countScore(target){const el=$('#points');if(scoreFrame)cancelAnimationFrame(scoreFrame);const from=scoreDisplay,delta=target-from;if(Math.abs(delta)<1){scoreDisplay=target;el.textContent=target;return}const duration=Math.min(1350,Math.max(480,Math.sqrt(Math.abs(delta))*36)),start=performance.now();el.classList.add('score-counting');const tick=now=>{const t=Math.min(1,(now-start)/duration),ease=1-Math.pow(1-t,3);scoreDisplay=Math.round(from+delta*ease);el.textContent=scoreDisplay;if(t<1)scoreFrame=requestAnimationFrame(tick);else{scoreDisplay=target;el.textContent=target;el.classList.remove('score-counting');scoreFrame=0}};scoreFrame=requestAnimationFrame(tick)}
function hud(){let record=Math.max(g.points,best(g.mode,g.size));countScore(g.points);$('#best').textContent=record;let statsWidth=$('.hudCurrent').clientWidth,tallPortrait=document.documentElement.dataset.orientation==='portrait'&&document.documentElement.dataset.screenRatio==='16:10',scoreLimit=Math.min(innerWidth<600?(tallPortrait?54:42):(tallPortrait?66:52),innerHeight*.12);$('#points').style.fontSize=Math.min(scoreLimit,Math.max(24,statsWidth/(String(g.points).length*.58)))+'px';$('#best').style.fontSize=Math.min(innerWidth<600?(tallPortrait?23:18):(tallPortrait?27:21),Math.max(14,(statsWidth-24)/(String(record).length*.55)))+'px';let goal=g.mode===1?`<div class="objectiveTitle">Цель этого уровня · собери</div><div class="objectiveGoals">${g.gemTargets.map((needed,type)=>`<span class="objectiveGem ${g.gemCounts[type]>=needed?'complete':''}" title="${crystalNames[type]}: собрано ${g.gemCounts[type]} из ${needed}" aria-label="${crystalNames[type]}: ${g.gemCounts[type]} из ${needed}">${crystalIcon(type)}<small>${crystalNames[type]}</small><b>${g.gemCounts[type]}/${needed}</b></span>`).join('')}</div>`:'Ход '+g.moves;$('.objective').innerHTML=goal+(g.limit?' · Ходов осталось: '+Math.max(0,g.limit-g.moves):'')+(g.chain>1?' · Комбо ×'+g.chain:'')+(g.event?`<div class="event">${['','✚','❄','⚡','★','◆'][g.event]} ${events[g.event]}${g.event===4?' · '+(3-g.moves%3)+' х.':g.event===5?(g.batch%2?' · обычные':' · активны'):''}</div>`:'')}
function tile(b,i){return (b?block(b.color,b.gem):'')+(b?.ice?'<span class="mark ice">❄</span>':'')+(g.bonus.has(i)?'<span class="mark bonus">★</span>':'')}
function shape(p,size){return `<div class="shape" style="font-size:${size}px;grid-template-columns:repeat(${p.w},1em);grid-template-rows:repeat(${p.h},1em)">${p.coords.map(([x,y])=>`<div style="grid-area:${y+1}/${x+1}">${block(p.c,gemAt(p,x,y))}</div>`).join('')}</div>`}
const {openFigureEditor}=createFigureEditor({data,modal,overlay,notify,save,btn,shape,colors,existingShapes:patterns.map(pattern=>cells(pattern))});
function figureViewer(){const builtIn=patterns.map((pattern,index)=>{const p=editorShape(cells(pattern),index%colors.length);return `<div class="figureCard"><span>${shape(p,14)}</span><small>${cells(pattern).length} клет.</small></div>`}).join('');const saved=data.figurePool.map((figure,index)=>figure?`<div class="figureCard"><span>${shape(editorShape(figure.coords,figure.c),14)}</span><small>Слот ${index+1}</small></div>`:'').join('');modal('Просмотр фигур',`<p>Стандартные фигуры, которые могут появляться в игре.</p><div class="figureLibrary">${builtIn}</div>${saved?'<h3>Сохранённые фигуры</h3><div class="figureLibrary">'+saved+'</div>':''}`, 'custom')}
let unit=30;
function draw(){hud();let board=$('.board');board.style.gridTemplateColumns=`repeat(${g.w},1fr)`;board.style.gridTemplateRows=`repeat(${g.h},1fr)`;board.innerHTML=g.board.map((b,i)=>`<div class="cell" style="--cell-order:${i}">${tile(b,i)}</div>`).join('');tray()}
function tray(){let t=$('.tray'),pieceScale=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tray-piece-scale'))||1.18;t.innerHTML=g.pieces.map((p,i)=>`<div class="slot" data-i="${i}" style="--slot-order:${i}">${p?shape(p,unit*.95):''}</div>`).join('');for(let slot of t.children){let p=g.pieces[+slot.dataset.i];if(!p)continue;let size=Math.min(unit*pieceScale,(slot.clientHeight-12)/p.h,(slot.clientWidth-12)/p.w);slot.firstElementChild.outerHTML=shape(p,Math.max(1,size))}}
function fit(){if(!g)return;let s=$('.boardSpace'),b=$('.board'),limit=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--board-size'))||Infinity;unit=Math.min((s.clientWidth-8)/g.w,(s.clientHeight-8)/g.h,(limit-8)/Math.max(g.w,g.h));Object.assign(b.style,{width:unit*g.w+8+'px',height:unit*g.h+8+'px',fontSize:unit+'px'});tray()}
function resetPreview(){if(!drag)return;for(let el of $('.board').querySelectorAll('.preview,.clear')){if(el.classList.contains('preview'))el.querySelector('.gemBlock')?.remove();el.className='cell'}}
function cancelDrag(){if(!drag)return;resetPreview();if(drag.frame)cancelAnimationFrame(drag.frame);drag.el.remove();drag.slot.style.opacity='';drag=null}
app.addEventListener('pointerdown',e=>{let slot=e.target.closest('.slot');if(!slot||busy||drag||!g||g.over||overlay.children.length||e.button!==0)return;let i=+slot.dataset.i,p=g.pieces[i];if(!p)return;e.preventDefault();app.setPointerCapture(e.pointerId);let el=document.createElement('div');el.className='float';el.innerHTML=shape(p,unit);document.body.append(el);drag={p,i,el,slot,id:e.pointerId,touch:e.pointerType!=='mouse',x:null,y:null,ok:false,frame:0,floatX:0,floatY:0};slot.style.opacity='.18';sound('pick');move(e)});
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
if(n&&data.effects)await new Promise(r=>setTimeout(r,250));if(game!==g)return;$('.board').classList.remove('shake');let win=g.mode===1&&g.gemTargets.every((needed,type)=>g.gemCounts[type]>=needed),end=g.limit&&g.moves>=g.limit;if(!win&&!end&&g.pieces.every(p=>!p))spawn();draw();if(g.moves%3===0)document.querySelectorAll('.shape').forEach(el=>el.classList.add('pop'));busy=false;replayStore.record(brickSnapshot(),'move');if(win||end||!g.pieces.some(fits))finish(win||!!end&&g.mode===2)}
function finish(win){g.over=true;const game=g;replayStore.finish(brickSnapshot(win?'win':'game-over'),win?'win':'game-over');let stars=0;if(g.mode===1){let prev=progress(g.index);if(win)stars=1+Number(g.moves<=g.limit*.85)+Number(g.moves<=g.limit*.7);data.progress[g.size+':'+g.index]={...prev,stars:Math.max(prev.stars,stars),score:Math.max(prev.score,g.points)};save()}sound(win?'win':'loss');if(win)for(let i=0;i<14;i++)burst($('.board').children[rand(g.board.length)],rand(6));notify('');const play=$('.play');play?.classList.add(win?'game-winning':'game-ending');setTimeout(()=>{if(g!==game)return;let crystalSummary=game.mode===1?`<div class="resultCrystalGoals">${game.gemTargets.map((needed,type)=>`<span>${crystalIcon(type)}<b>${crystalNames[type]} ${game.gemCounts[type]}/${needed}</b></span>`).join('')}</div>`:'';modal(win?'Победа!':'Игра окончена',`<div class="big">${game.mode===1?'💎 '+game.value+'/'+game.target:game.points}</div>${crystalSummary}${stars?`<div class="stars" style="font-size:34px">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</div>`:''}<p style="text-align:center">${win?'Цель достигнута':game.limit&&game.moves>=game.limit?'Ходы закончились':'Нет места для фигур'} · ${game.mode===1?'Собрано по видам кристаллов':'Рекорд: '+best(game.mode,game.size)}</p>`+(win&&game.mode===1&&game.index<levels.length-1?btn('level:'+(game.index+1),'Следующий уровень','primary'):'')+btn('retry','Ещё раз','primary')+(game.mode===1?btn('map','Карта уровней','alt'):'')+btn('brick-overview','Открыть 3D-обзор','alt')+btn('home','В меню','alt'),'')},1050)}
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
watchDensity();watchViewport((state,turned)=>{if(turned)cancelDrag();scheduleResize()});
function burst(el,c){if(!data.effects)return;let r=el.getBoundingClientRect();for(let k=0;k<8;k++)particles.push({x:r.x+r.width/2,y:r.y+r.height/2,vx:Math.random()*9-4.5,vy:Math.random()*8-6,color:colors[c][rand(2)],life:1});if(!frame)frame=requestAnimationFrame(animate)}
function animate(){ctx.clearRect(0,0,innerWidth,innerHeight);particles=particles.filter(p=>p.life>0);for(let p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.27;ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,7*p.life,7*p.life);p.life-=.034}frame=particles.length?requestAnimationFrame(animate):0}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&g&&!overlay.children.length)pause()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(overlay.children.length)overlay.querySelector('.round')?.click();else pause()}});
document.addEventListener('change',e=>{let k=e.target.id;if(['sound','effects','vibrate'].includes(k)){data[k]=e.target.checked;document.body.classList.toggle('noFX',!data.effects);save();if(!g)document.querySelectorAll('.top button').forEach(b=>b.classList.toggle('off',data[b.dataset.a]===false));if(k==='sound')sound('pick');if(k==='vibrate')buzz(20)}});
document.addEventListener('click',e=>{
let b=e.target.closest('[data-a]');if(!b)return;
let [a,v]=b.dataset.a.split(':');
switch(a){
case 'download':exportProject(notify);break;
case 'privacy':location.href='./privacy.html';break;
case 'eula':location.href='./eula.html';break;
case 'language':{const selected=b.dataset.lang;if(selected&&selected!==getLanguage())toggleLanguage();document.querySelectorAll('[data-a="language"]').forEach(button=>{const active=button.dataset.lang===getLanguage();button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});break}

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
case 'custom':custom({data,pendingSize,modal,num,select,check,events,rules,best,$,apply(c){pendingSize=false;data.custom=c;save();start(2)}});break;
case 'figure-editor':openFigureEditor();break;
case 'figure-viewer':figureViewer();break;
case 'edit-slot':openFigureEditor(+v);break;
case 'map':map(mapChapter);break;
case 'chapter':map(Math.max(0,Math.min(Math.ceil((levels?.length||300)/25)-1,Number(v))));break;
case 'level':levelInfo(+v);break;
case 'play':start(1,+v);break;
case 'retry':start(g.mode,g.index,g.classicDifficulty||data.classicDifficulty);break;
case 'pause':pause();break;
case 'home':if(brickMode.isActive())brickMode.showHome();else menu();break;
case 'brick-home':brickMode.showHome();break;
case 'brick-new':brickMode.launch();break;
case 'brick-review':overlay.innerHTML='';brickMode.openSaved();break;
case 'last-overview':overlay.innerHTML='';brickMode.openLast(replayStore.getLast()?.game);break;
case 'brick-overview':overlay.innerHTML='';if(brickMode.isActive())brickMode.showOverview();else brickMode.showOverview(brickSnapshot(g?.over?(g.mode===1&&g.gemTargets.every((needed,type)=>g.gemCounts[type]>=needed)?'win':'game-over'):'playing'),{canReturn:Boolean(g)});break;
case 'brick-game':brickMode.returnToGame();break;
case 'brick-reset':brickMode.resetCamera();break;
case 'brick-left':brickMode.moveLeft();break;
case 'brick-right':brickMode.moveRight();break;
case 'brick-rotate':brickMode.rotate();break;
case 'brick-drop':brickMode.softDrop();break;
case 'brick-hard-drop':brickMode.drop();break;
case 'brick-restart':brickMode.restart();break;
case 'brick-exit':brickMode.exit();break;
case 'close':overlay.innerHTML='';if(g?.over)menu();else fit();break}});
initLanguage();resize();menu();
