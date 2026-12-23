import {seeded} from './world.js';
const COLS=14,ROWS=9,CELL=80,THICK=14;
export function createLabyrinth(seed){
 const random=seeded(seed),shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const cells=Array.from({length:COLS*ROWS},()=>({links:[]}));
 const stack=[0],visited=new Set(stack);
 const neighbors=i=>[[i%COLS>0,i-1],[i%COLS<COLS-1,i+1],[i>=COLS,i-COLS],[i<COLS*(ROWS-1),i+COLS]].filter(([ok])=>ok).map(([,v])=>v);
 while(stack.length){const i=stack.at(-1),n=shuffle(neighbors(i)).find(j=>!visited.has(j));if(n===undefined){stack.pop();continue;}cells[i].links.push(n);cells[n].links.push(i);visited.add(n);stack.push(n);}
 const edges=shuffle(cells.flatMap((cell,i)=>neighbors(i).filter(j=>j>i&&!cell.links.includes(j)).map(j=>[i,j])));
 for(const [i,j] of edges.slice(0,26)){cells[i].links.push(j);cells[j].links.push(i);}
 const center=i=>({x:(i%COLS+.5)*CELL,y:(Math.floor(i/COLS)+.5)*CELL});
 const walls=[];
 for(let i=0;i<cells.length;i++){const x=i%COLS*CELL,y=Math.floor(i/COLS)*CELL;
 if(i%COLS!==COLS-1&&!cells[i].links.includes(i+1))walls.push({x:x+CELL-THICK/2,y,w:THICK,h:CELL});
 if(i<COLS*(ROWS-1)&&!cells[i].links.includes(i+COLS))walls.push({x,y:y+CELL-THICK/2,w:CELL,h:THICK});}
 const distances=Array(cells.length).fill(Infinity);distances[0]=0;const q=[0];for(let i=0;i<q.length;i++)for(const n of cells[q[i]].links)if(distances[n]===Infinity){distances[n]=distances[q[i]]+1;q.push(n);}
 const exitCell=q.at(-1),pool=shuffle(q.filter(i=>i!==0&&i!==exitCell&&distances[i]>=5));
 const terminals=pool.splice(0,3).map((i,j)=>({...center(i),cell:i,done:false,label:['A','B','C'][j]}));
 const guards=pool.splice(0,5).map((i,j)=>{const n=shuffle(cells[i].links)[0];const a=center(i),b=center(n);return {...a,path:[a,b],next:1,angle:Math.atan2(b.y-a.y,b.x-a.x),speed:48+random()*14,alert:0,id:j};});
 const supplies=pool.splice(0,3).map(i=>({...center(i),used:false}));
 const traps=pool.splice(0,6).map((i,j)=>({...center(i),phase:random()*5,id:j}));
 return {walls,cells,terminals,guards,supplies,traps,exit:{...center(exitCell),cell:exitCell},spawn:center(0),explored:new Set(),cols:COLS,rows:ROWS,cellSize:CELL};
}
export function trapState(clock,phase){const t=(clock+phase)%5;return t<2.5?'safe':t<3.5?'warning':'active';}
export function revealCells(world,p,radius){for(let i=0;i<world.cells.length;i++){const x=(i%world.cols+.5)*world.cellSize,y=(Math.floor(i/world.cols)+.5)*world.cellSize;if(Math.hypot(x-p.x,y-p.y)<=radius)world.explored.add(i);}}
