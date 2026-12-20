const patterns=['1','11','111','1/1','1/1/1','11/11','10/11','01/11','11/10','11/01','1111','1/1/1/1','111/010','010/111','10/11/10','01/11/01','110/011','011/110','10/10/11','01/01/11','111/111','11/11/11','111/111/111','100/100/111','001/001/111','11111','1/1/1/1/1','010/111/010','101/111','10/01','100/010/001','111/101/111'];
function cells(s){return s.split('/').flatMap((r,y)=>[...r].flatMap((v,x)=>v==='1'?[[x,y]]:[]))}
const rand=n=>Math.floor(Math.random()*n),shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function poolIds(pool,rare){
 return patterns.map((_,i)=>i).filter(i=>{
  if(pool===1)return cells(patterns[i]).length<=3&&(rare?i>=29:i<29);
  if(pool===2)return rare?(i>=23&&i<=28)||i===31:i>=20&&i<=28;
  return rare?i>=23:pool===3||i<23;
 });
}

export { patterns,cells,rand,shuffle,poolIds };
