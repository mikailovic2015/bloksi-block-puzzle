function custom({data,pendingSize,modal,num,select,check,events,rules,best,$,apply}){
 const c={...data.custom};
 if(pendingSize)[c.w,c.h]=data.size.split('×').map(Number);
 modal('Кастом',`<form id="options">${num('w','Ширина · 6–12',c.w,6,12)+num('h','Высота · 6–12',c.h,6,12)+select('fill','Заполнение',['0%','10%','20%','30%'],c.fill/10)+check('crystals','Кристаллы · +50 очков',c.crystals)+check('combo','Комбо-множитель',c.combo)+num('limit','Ходы · 0 = без лимита',c.limit,0,999)+select('pool','Фигуры',['Базовые','Маленькие','Крупные','Все'],c.pool)+select('event','Событие',events,c.event)}<p id="rule"></p><small id="customBest"></small><button type="button" class="alt" data-a="figure-viewer">Просмотр фигур</button><button type="button" class="alt" data-a="figure-editor">Редактор фигур · 3×3</button><button class="primary">Начать игру</button></form>`);
 const form=$('#options');
 form.oninput=event=>{
  const selectedEvent=+$('#event').value;
  if(selectedEvent===3)$('#combo').checked=true;
  $('#combo').disabled=selectedEvent===3;
  if(!+$('#fill').value&&$('#crystals').checked){if(event?.target.id==='crystals')$('#fill').value='1';else $('#crystals').checked=false}
  $('#rule').textContent=rules[selectedEvent];
  $('#customBest').textContent='Рекорд: '+best(2,$('#w').value+'×'+$('#h').value);
 };
 form.oninput();
 form.onsubmit=event=>{
  event.preventDefault();
  for(const key of Object.keys(c)){
   const input=$('#'+key);
   c[key]=input.type==='checkbox'?input.checked:+input.value*(key==='fill'?10:1);
  }
  apply(c);
 };
}

function editorShape(coords,color){
 const bounded=coords.filter(([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<3&&y>=0&&y<3);
 const unique=[...new Map(bounded.map(([x,y])=>[y*3+x,[x,y]])).values()];
 if(!unique.length)throw new Error('Фигура должна содержать хотя бы одну клетку сетки 3×3');
 const xs=unique.map(([x])=>x),ys=unique.map(([,y])=>y),minX=Math.min(...xs),minY=Math.min(...ys),maxX=Math.max(...xs),maxY=Math.max(...ys);
 return {coords:unique.map(([x,y])=>[x-minX,y-minY]),w:maxX-minX+1,h:maxY-minY+1,c:color,custom:true};
}

function shapeKey(coords){
 const variants=[];
 for(let turn=0;turn<8;turn++){
  const transformed=coords.map(([x,y])=>[
   turn===0?x:turn===1?-x:turn===2?x:turn===3?-x:turn===4?y:turn===5?-y:turn===6?y:-y,
   turn===0?y:turn===1?y:turn===2?-y:turn===3?-y:turn===4?x:turn===5?x:turn===6?-x:-x
  ]);
  const minX=Math.min(...transformed.map(([x])=>x)),minY=Math.min(...transformed.map(([,y])=>y));
  variants.push(transformed.map(([x,y])=>`${x-minX},${y-minY}`).sort().join(';'));
 }
 return variants.sort()[0];
}

function createFigureEditor({data,modal,overlay,notify,save,btn,shape,colors,existingShapes=[]}){
 let editor={slot:0,color:0,cells:Array(9).fill(false),pointer:null,last:-1};

 function openFigureEditor(slot=0){
  while(data.figurePool.length<=slot)data.figurePool.push(null);
  editor={slot:Math.max(0,slot),color:editor.color||0,cells:Array(9).fill(false),pointer:null,last:-1};
  const saved=data.figurePool[editor.slot];
  if(saved){
   editor.color=Number.isInteger(saved.c)&&colors[saved.c]?saved.c:0;
   for(const [x,y] of saved.coords||[])if(x>=0&&x<3&&y>=0&&y<3)editor.cells[y*3+x]=true;
  }
  renderFigureEditor();
 }

 function renderFigureEditor(){
  const palette=colors.map((color,index)=>`<button type="button" class="swatch ${index===editor.color?'active':''}" style="--swatch:${color[1]}" data-color="${index}" aria-label="Цвет ${index+1}"></button>`).join('');
  const grid=editor.cells.map((active,index)=>`<button type="button" class="editorCell ${active?'on':''}" style="${active?'--cell-color:'+colors[editor.color][1]:''}" data-cell="${index}" aria-label="Клетка ${index+1}"></button>`).join('');
  const slots=data.figurePool.map((figure,index)=>`<button type="button" class="shapeSlot" data-a="edit-slot:${index}" aria-label="Слот ${index+1}">${figure?shape(editorShape(figure.coords,figure.c),18):`<span class="muted">Слот ${index+1}</span>`}</button>`).join('');
  modal('Редактор фигур · слот '+(editor.slot+1),`<p>Форма ограничена сеткой 3×3. Нажмите или проведите по клеткам, чтобы включить или выключить их.</p><div class="swatches">${palette}</div><div class="editorGrid">${grid}</div><div class="editorTools">${btn('editor-clear','Очистить','alt')}${btn('editor-save','Сохранить фигуру','primary')}</div><h3>Пул фигур · ${data.figurePool.length}</h3><div class="shapeSlots">${slots}</div><button type="button" class="alt" data-a="editor-add-slot">＋ Добавить слот</button><p>Сохранённые фигуры будут появляться в кастомной игре.</p>`,'custom');
 }

 function toggleCell(index){
  if(index<0||index>8||editor.last===index)return;
  editor.last=index;editor.cells[index]=!editor.cells[index];
  const cell=overlay.querySelector(`[data-cell="${index}"]`);
  if(cell){cell.classList.toggle('on',editor.cells[index]);cell.style.setProperty('--cell-color',colors[editor.color][1]);}
 }

 overlay.addEventListener('pointerdown',event=>{
  const cell=event.target.closest('[data-cell]');
  if(!cell)return;
  event.preventDefault();cell.setPointerCapture(event.pointerId);editor.pointer=event.pointerId;editor.last=-1;toggleCell(+cell.dataset.cell);
 });
 overlay.addEventListener('pointermove',event=>{
  if(editor.pointer!==event.pointerId)return;
  const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-cell]');
  if(cell)toggleCell(+cell.dataset.cell);
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])overlay.addEventListener(name,event=>{
  if(editor.pointer===event.pointerId){editor.pointer=null;editor.last=-1;}
 });
 overlay.addEventListener('click',event=>{
  const swatch=event.target.closest('[data-color]');
  if(swatch){editor.color=+swatch.dataset.color;renderFigureEditor();return;}
  if(event.target.closest('[data-a="editor-add-slot"]')){data.figurePool.push(null);save();openFigureEditor(data.figurePool.length-1);return;}
  if(event.target.closest('[data-a="editor-clear"]')){editor.cells.fill(false);renderFigureEditor();return;}
  if(event.target.closest('[data-a="editor-save"]')){
   const cells=editor.cells.flatMap((active,index)=>active?[[index%3,Math.floor(index/3)]]:[]);
   if(!cells.length){notify('Включите хотя бы одну клетку');return;}
   const candidate=editorShape(cells,editor.color),candidateKey=shapeKey(candidate.coords);
   if(existingShapes.some(coords=>shapeKey(coords)===candidateKey)){
    notify('Такая форма уже есть среди стандартных фигур');return;
   }
   const duplicateSlot=data.figurePool.findIndex((figure,index)=>index!==editor.slot&&figure&&shapeKey(figure.coords)===candidateKey);
   if(duplicateSlot!==-1){notify(`Такая форма уже сохранена в слоте ${duplicateSlot+1}`);return;}
   data.figurePool[editor.slot]=candidate;save();renderFigureEditor();notify('Фигура сохранена в пуле');
  }
 });
 return {openFigureEditor};
}

export { custom,createFigureEditor,editorShape };
