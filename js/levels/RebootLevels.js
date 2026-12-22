import {gameState} from '../core/state.js';
import {audio} from '../systems/AudioManager.js';
import {getLevelMetadata} from '../core/levelMetadata.js';
import {createPRNG} from './mazeGenerator.js';
import {shuffle,freshSeed} from './arcadePuzzles.js';

export function buildMaze(seed){const rng=createPRNG(seed),w=11,h=9,grid=Array.from({length:h},()=>Array(w).fill(1));const stack=[[1,1]];grid[1][1]=0;while(stack.length){const [x,y]=stack.at(-1);const choices=shuffle([[2,0],[-2,0],[0,2],[0,-2]],rng).filter(([dx,dy])=>x+dx>0&&x+dx<w-1&&y+dy>0&&y+dy<h-1&&grid[y+dy][x+dx]);if(!choices.length){stack.pop();continue;}const [dx,dy]=choices[0];grid[y+dy/2][x+dx/2]=0;grid[y+dy][x+dx]=0;stack.push([x+dx,y+dy]);}return grid;}
export function anomalyRound(rng,n){const shapes=['circle','diamond','square','triangle'];const shape=shapes[Math.floor(rng()*4)],turn=Math.floor(rng()*4),odd=Math.floor(rng()*n);return {shape,turn,odd,other:shapes[(shapes.indexOf(shape)+1+Math.floor(rng()*3))%4]};}
class Stage{
 constructor(container,callbacks={},options={}){this.container=container;this.callbacks=callbacks;this.seed=Number(options.scenario?.seed??options.seed??freshSeed())>>>0;this.scenario={seed:this.seed};this.rng=createPRNG(this.seed);this.paused=true;this.done=false;this.points=0;this.frame=0;this.last=0;this.clock=0;this.keys=new Set();this.abort=new AbortController();}
 init(){if(this.container)this.mount();}
 start(){this.paused=false;this.last=0;this.draw?.();if(this.tick)this.frame=requestAnimationFrame(t=>this.loop(t));}
 pause(){this.paused=true;this.keys.clear();this.draw?.();}
 resume(){this.paused=false;this.last=0;this.draw?.();}
 loop(t){if(this.done)return;const dt=this.last?Math.min(.05,(t-this.last)/1000):0;this.last=t;if(!this.paused){this.clock+=dt;this.tick(dt);}if(!this.done)this.frame=requestAnimationFrame(v=>this.loop(v));}
 cleanup(){this.done=true;cancelAnimationFrame(this.frame);this.abort.abort();if(this.container)this.container.innerHTML='';}
 win(){if(this.done)return;this.done=true;audio.playSuccess();const m=getLevelMetadata(this.level);this.callbacks.onComplete?.(Math.max(0,m.baseScore+this.points+gameState.state.levelTimeRemaining*m.timeBonusMultiplier));}
 lose(){if(this.done)return;this.done=true;audio.playError();this.callbacks.onLoseLife?.();}
 shell(title,subtitle,content){this.container.innerHTML='<section class="reboot-stage sector-'+this.level+'"><div class="reboot-heading"><span>SECTOR 0'+this.level+'</span><h2>'+title+'</h2><p>'+subtitle+'</p></div><div class="reboot-play">'+content+'</div><div class="reboot-status" role="status"></div></section>';}
 status(s){const el=this.container?.querySelector('.reboot-status');if(el)el.textContent=s;}
 bind(el,ev,fn){el?.addEventListener(ev,fn,{signal:this.abort.signal});}
}
export class Ignition extends Stage{
 constructor(...a){super(...a);this.level=1;this.route=shuffle([0,1,2,3,4,5],this.rng).slice(0,4);this.step=0;}
 mount(){this.shell('IGNITION','Tap the glowing energy nodes in order.', '<div class="ignition-grid">'+Array.from({length:6},(_,i)=>'<button class="ignition-node" data-node="'+i+'" aria-label="Energy node '+(i+1)+'"><span>0'+(i+1)+'</span><i></i></button>').join('')+'</div>');this.container.querySelectorAll('[data-node]').forEach(b=>this.bind(b,'click',()=>{if(this.paused||this.done)return;if(Number(b.dataset.node)!==this.route[this.step]){audio.playError();this.status('Follow the pulsing node.');return;}this.step++;this.points+=50;audio.playClick();if(this.step===4)this.win();else this.draw();}));this.draw();}
 draw(){this.container?.querySelectorAll('[data-node]').forEach(b=>{const n=Number(b.dataset.node);b.classList.toggle('target',n===this.route[this.step]);b.classList.toggle('charged',this.route.slice(0,this.step).includes(n));b.disabled=this.paused||this.route.slice(0,this.step).includes(n);});this.status('ENERGY RESTORED '+this.step+' / 4');}
}
class CanvasStage extends Stage{
 canvas(title,desc,action=''){this.shell(title,desc,'<canvas class="reboot-canvas" width="440" height="360" aria-label="'+title+' playfield"></canvas><div class="reboot-controls"><div class="reboot-pad"><button data-dir="up" aria-label="Move up">▲</button><button data-dir="left" aria-label="Move left">◀</button><button data-dir="down" aria-label="Move down">▼</button><button data-dir="right" aria-label="Move right">▶</button></div>'+action+'</div>');this.cv=this.container.querySelector('canvas');this.ctx=this.cv.getContext('2d');const map={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};this.bind(window,'keydown',e=>{const d=map[e.key]||map[e.key.toLowerCase()];if(d&&!this.paused){e.preventDefault();this.keys.add(d);this.keyMove?.(d);}});this.bind(window,'keyup',e=>{const d=map[e.key]||map[e.key.toLowerCase()];if(d)this.keys.delete(d);});this.bind(window,'blur',()=>this.keys.clear());this.container.querySelectorAll('[data-dir]').forEach(b=>{this.bind(b,'pointerdown',e=>{e.preventDefault();if(this.paused)return;b.setPointerCapture?.(e.pointerId);this.keys.add(b.dataset.dir);this.keyMove?.(b.dataset.dir);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])this.bind(b,ev,()=>this.keys.delete(b.dataset.dir));});this.draw();}
 clear(){const c=this.ctx;if(!c)return;c.fillStyle='#080d16';c.fillRect(0,0,440,360);c.strokeStyle='#142333';c.lineWidth=1;for(let x=0;x<440;x+=20){c.beginPath();c.moveTo(x,0);c.lineTo(x,360);c.stroke();}for(let y=0;y<360;y+=20){c.beginPath();c.moveTo(0,y);c.lineTo(440,y);c.stroke();}}
 dot(x,y,r,color){const c=this.ctx;c.save();c.shadowBlur=12;c.shadowColor=color;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore();}
}
export class Labyrinth extends CanvasStage{
 constructor(...a){super(...a);this.level=2;this.grid=buildMaze(this.seed);this.x=1;this.y=1;this.cool=0;const cells=[];this.grid.forEach((row,y)=>row.forEach((v,x)=>{if(!v&&(x!==1||y!==1)&&(x!==9||y!==7))cells.push([x,y]);}));this.gems=shuffle(cells,this.rng).slice(0,4);}
 mount(){this.canvas('LABYRINTH','Find the green exit. Collect optional energy shards for points.');}
 keyMove(d){if(this.paused||this.cool>0)return;const [dx,dy]=({up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]})[d];const x=this.x+dx,y=this.y+dy;if(this.grid[y]?.[x]!==0)return;this.x=x;this.y=y;this.cool=.13;const i=this.gems.findIndex(([a,b])=>a===x&&b===y);if(i>=0){this.gems.splice(i,1);this.points+=150;audio.playSelect();}if(x===9&&y===7)this.win();else this.draw();}
 tick(dt){this.cool=Math.max(0,this.cool-dt);const d=this.keys.values().next().value;if(d)this.keyMove(d);}
 draw(){if(!this.ctx)return;this.clear();const c=this.ctx;this.grid.forEach((row,y)=>row.forEach((v,x)=>{if(v){c.fillStyle='#182b3b';c.fillRect(x*40+1,y*40+1,38,38);c.strokeStyle='#28516a';c.strokeRect(x*40+3,y*40+3,34,34);}}));this.gems.forEach(([x,y])=>this.dot(x*40+20,y*40+20,5,'#ffb703'));this.dot(380,300,12,'#00e599');this.dot(this.x*40+20,this.y*40+20,10,'#00d2ff');this.status('SHARDS '+(4-this.gems.length)+' / 4 · EXIT ↘');}
}
export class Anomaly extends Stage{
 constructor(...a){super(...a);this.level=3;this.round=0;this.rounds=[6,9,12,12].map(n=>({n,...anomalyRound(this.rng,n)}));}
 mount(){this.shell('ANOMALY','Tap the symbol that does not match. Four rounds.','<div class="anomaly-grid"></div>');this.draw();}
 draw(){if(!this.container||this.done)return;const r=this.rounds[this.round];const g=this.container.querySelector('.anomaly-grid');g.innerHTML=Array.from({length:r.n},(_,i)=>'<button data-anomaly="'+i+'" aria-label="Symbol '+(i+1)+': '+(i===r.odd?r.other:r.shape)+'"><i class="shape '+(i===r.odd?r.other:r.shape)+'" style="transform:rotate('+r.turn*90+'deg)"></i></button>').join('');g.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(this.paused||this.done)return;if(Number(b.dataset.anomaly)!==r.odd){b.classList.add('wrong');this.points-=100;audio.playError();return;}this.points+=100;this.round++;audio.playSelect();if(this.round===4)this.win();else this.draw();});this.status('ROUND '+(this.round+1)+' / 4');}
}
export class Overdrive extends CanvasStage{
 constructor(...a){super(...a);this.level=4;this.x=220;this.y=320;this.hazards=[];this.spawn=0;this.duration=24;this.shield=0;this.used=false;}
 mount(){this.canvas('OVERDRIVE','Survive 24 seconds. Move away from incoming red packets.','<button class="reboot-action" data-shield>SHIELD ×1</button>');this.bind(this.container.querySelector('[data-shield]'),'click',()=>{if(this.paused||this.used)return;this.used=true;this.shield=3;audio.playSelect();this.container.querySelector('[data-shield]').disabled=true;});}
 tick(dt){const dx=Number(this.keys.has('right'))-Number(this.keys.has('left')),dy=Number(this.keys.has('down'))-Number(this.keys.has('up'));const norm=Math.hypot(dx,dy)||1;this.x=Math.max(12,Math.min(428,this.x+dx/norm*185*dt));this.y=Math.max(12,Math.min(348,this.y+dy/norm*185*dt));this.shield=Math.max(0,this.shield-dt);this.spawn-=dt;if(this.spawn<=0){this.spawn=Math.max(.22,.62-this.clock*.013);this.hazards.push({x:12+this.rng()*416,y:-15,v:90+this.rng()*75+this.clock*2});}for(const h of this.hazards){h.y+=h.v*dt;if(!this.shield&&Math.hypot(h.x-this.x,h.y-this.y)<17){this.lose();return;}}this.hazards=this.hazards.filter(h=>h.y<380);if(this.clock>=this.duration){this.win();return;}this.draw();}
 draw(){if(!this.ctx)return;this.clear();this.hazards.forEach(h=>this.dot(h.x,h.y,9,'#ff3366'));this.dot(this.x,this.y,this.shield?16:10,this.shield?'#00e599':'#00d2ff');this.status('SURVIVE '+Math.max(0,Math.ceil(this.duration-this.clock))+'s'+(this.shield?' · SHIELD ACTIVE':''));}
}
export class Singularity extends CanvasStage{
 constructor(...a){super(...a);this.level=5;this.phase=0;this.hits=0;this.angle=this.rng()*Math.PI*2;this.target=this.rng()*Math.PI*2;this.flash=0;}
 mount(){this.canvas('SINGULARITY','Strike when the rotating pulse crosses the bright target. Three phases.','<button class="reboot-action" data-strike>STRIKE</button>');this.container.querySelector('.reboot-pad').hidden=true;this.bind(this.container.querySelector('[data-strike]'),'click',()=>this.strike());this.bind(window,'keydown',e=>{if(e.code==='Space'&&!e.repeat&&!this.paused&&e.target.tagName!=='BUTTON'){e.preventDefault();this.strike();}});}
 strike(){if(this.paused||this.done)return;const diff=Math.abs(Math.atan2(Math.sin(this.angle-this.target),Math.cos(this.angle-this.target)));if(diff<.4-this.phase*.075){this.hits++;this.points+=200;audio.playStageAdvance();this.target=this.rng()*Math.PI*2;if(this.hits===3){this.hits=0;this.phase++;if(this.phase===3){this.win();return;}}}else{this.points-=100;this.flash=.25;audio.playError();}this.draw();}
 tick(dt){this.angle=(this.angle+dt*(1.6+this.phase*.75))%(Math.PI*2);this.flash=Math.max(0,this.flash-dt);this.draw();}
 draw(){if(!this.ctx)return;this.clear();const c=this.ctx;for(let r=42;r<=112;r+=23){c.strokeStyle=this.flash?'#ff3366':'#294d64';c.lineWidth=2;c.beginPath();c.arc(220,180,r,0,Math.PI*2);c.stroke();}c.strokeStyle='#00e599';c.lineWidth=12;c.beginPath();c.arc(220,180,112,this.target-(.4-this.phase*.075),this.target+(.4-this.phase*.075));c.stroke();this.dot(220+112*Math.cos(this.angle),180+112*Math.sin(this.angle),10,'#00d2ff');this.dot(220,180,30,'#ff3366');this.status('PHASE '+(this.phase+1)+' / 3 · CORE HITS '+this.hits+' / 3');}
}
