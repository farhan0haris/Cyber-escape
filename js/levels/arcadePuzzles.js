import {createPRNG} from './mazeGenerator.js';
const directions=[[0,-1],[1,0],[0,1],[-1,0]];
export function shuffle(list,rng){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function freshSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]||1;}
export function rotateMask(mask){return ((mask<<1)|(mask>>3))&15;}
export function makeCircuit(seed){
 const rng=createPRNG(seed),cols=6,rows=5;
 const start=cols*2,end=cols*2+cols-1;
 const path=[start],visited=new Set(path);
 function search(at){if(at===end)return path.length>=8;const x=at%cols,y=Math.floor(at/cols);for(const d of shuffle([0,1,2,3],rng)){const nx=x+directions[d][0],ny=y+directions[d][1];if(nx<0||nx>=cols||ny<0||ny>=rows)continue;const next=ny*cols+nx;if(visited.has(next))continue;visited.add(next);path.push(next);if(search(next))return true;path.pop();visited.delete(next);}return false;}
 // Guaranteed fallback if a long path cannot be found.
 if(!search(start))path.splice(0,path.length,12,6,7,8,9,10,11,17);
 const solution=Array.from({length:cols*rows},()=>rng()<.5?5:3);
 for(let i=0;i<path.length;i++){const at=path[i];let mask=0;for(const other of [path[i-1],path[i+1]]){if(other===undefined)continue;const dx=other%cols-at%cols,dy=Math.floor(other/cols)-Math.floor(at/cols);const d=directions.findIndex(([x,y])=>x===dx&&y===dy);mask|=1<<d;}if(i===0)mask|=8;if(i===path.length-1)mask|=2;solution[at]=mask;}
 const tiles=solution.map(m=>{for(let j=Math.floor(rng()*4);j>0;j--)m=rotateMask(m);return m;});
 if(circuitPower({cols,rows,start,end,tiles}).solved)tiles[start]=rotateMask(tiles[start]);
 return {seed,cols,rows,start,end,tiles,solution,path};
}
export function circuitPower({cols,rows,start,end,tiles}){
 const powered=new Set();if(!(tiles[start]&8))return {powered,solved:false};const queue=[start];powered.add(start);
 for(let i=0;i<queue.length;i++){const at=queue[i],x=at%cols,y=Math.floor(at/cols);for(let d=0;d<4;d++){if(!(tiles[at]&(1<<d)))continue;const nx=x+directions[d][0],ny=y+directions[d][1];if(nx<0||nx>=cols||ny<0||ny>=rows)continue;const next=ny*cols+nx;if(powered.has(next)||!(tiles[next]&(1<<((d+2)%4))))continue;powered.add(next);queue.push(next);}}
 return {powered,solved:powered.has(end)&&!!(tiles[end]&2)};
}
export function makeSignals(seed){const rng=createPRNG(seed);return [4,6,8].map((count,round)=>{const size=7+round*2;const target=Array.from({length:size},()=>Math.floor(rng()*7)-3);const candidates=[target];const seen=new Set([target.join(',')]);while(candidates.length<count){const v=[...target];const p=Math.floor(rng()*size);v[p]=(v[p]+4)%7-3;if(v[p]===target[p])v[p]=target[p]===3?-3:target[p]+1;if(round===0){const q=(p+2)%size;v[q]=v[q]===3?-3:v[q]+1;}const k=v.join(',');if(!seen.has(k)){seen.add(k);candidates.push(v);}}const cards=shuffle(candidates,rng);return {target,cards,answer:cards.indexOf(target)};});}
