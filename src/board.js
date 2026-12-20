function boardRules(g){
function legal(p,x,y){return x>=0&&y>=0&&x+p.w<=g.w&&y+p.h<=g.h&&p.coords.every(([a,b])=>!g.board[(y+b)*g.w+x+a])}
function fits(p){if(!p)return false;for(let y=0;y<=g.h-p.h;y++)for(let x=0;x<=g.w-p.w;x++)if(legal(p,x,y))return true;return false}
function lines(extra=new Set()){let rows=0,cols=0,ids=new Set(),full=i=>g.board[i]||extra.has(i);for(let y=0;y<g.h;y++){let r=Array.from({length:g.w},(_,x)=>y*g.w+x);if(r.every(full)){rows++;r.forEach(i=>ids.add(i))}}for(let x=0;x<g.w;x++){let c=Array.from({length:g.h},(_,y)=>y*g.w+x);if(c.every(full)){cols++;c.forEach(i=>ids.add(i))}}return {ids,rows,cols}}

return {legal,fits,lines};
}

export { boardRules };
