const opening=[
 [4, 3, 35, 10, 0],
 [4, 3, 35, 10, 0],
 [4, 3, 35, 10, 0],
 [4, 3, 34, 10, 0],
 [4, 3, 34, 10, 0],
 [4, 3, 34, 10, 0],
 [4, 4, 34, 10, 0],
 [4, 4, 33, 10, 0],
 [4, 4, 33, 11, 0],
 [4, 4, 33, 11, 0],
 [4, 4, 33, 11, 0],
 [4, 4, 32, 11, 0],
 [4, 5, 32, 11, 0],
 [4, 5, 32, 11, 0],
 [4, 5, 32, 11, 0],
];

// 300 уровней: цели и заполненность растут по главам, лимит ходов снижается каждые четыре уровня.
const totalLevels=300;
const generated=Array.from({length:totalLevels-opening.length},(_,offset)=>{
 const index=opening.length+offset;
 const chapter=Math.floor(index/25);
 const position=index%25;
 const target=3+chapter+Math.floor(position/6);
 const turns=Math.max(12,35-chapter-Math.floor((position+1)/4)-(position===24?1:0));
 const fill=Math.min(38,10+chapter*2+Math.floor(position/8));
 const event=[0, 4, 1, 2, 3, 5, 4, 2, 1, 3, 5, 4][chapter];
 return [4,target,turns,fill,event];
});

export default [...opening,...generated];
