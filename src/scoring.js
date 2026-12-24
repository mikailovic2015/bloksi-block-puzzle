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
 let gain=count*5+bonus+Math.round(n*50*mult)+cross*(state.event===1?300:150)+(state.mode===2?50*gems:0);
 if([0,5].includes((state.points+gain)%10))gain+=1+Math.floor(Math.random()*4);
 state.points+=gain;
 if(state.type>=0)state.value=state.type===3?state.chain:state.value+[gain,n,cross,0,gems,l.cols][state.type];
 return {n,cross,old,gain,ice,gems,gemsByType};
}

export { resolveMove };
