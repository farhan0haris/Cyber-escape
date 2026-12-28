// Side-view industrial finale. All coordinates are in world units.
import {seeded} from './world.js';
export const WIDTH=3360,FLOOR=478,VIEW=1120;
export const platforms=[{x:0,y:FLOOR,w:650},{x:740,y:FLOOR,w:690},{x:1520,y:FLOOR,w:640},{x:2250,y:FLOOR,w:1110},{x:1020,y:355,w:150},{x:1760,y:350,w:150}];
export function createFoundry(seed){const rng=seeded(seed);return {seed,x:90,y:FLOOR,vx:0,vy:0,ground:true,face:1,hp:100,clock:0,invuln:0,checkpoint:90,stage:0,relays:[{x:480,done:false},{x:1320,done:false},{x:2050,done:false}],hazards:[{x:900,phase:rng()*4},{x:1640,phase:rng()*4}],boss:{hp:5,max:5,mode:'sleep',timer:1.2,aim:0,hits:0},status:'running',notice:'Reach the first isolation lever.',events:[],deaths:0};}
export function jump(s){if(s.ground&&s.status==='running'){s.vy=-470;s.ground=false;return true;}return false;}
export function interactFoundry(s){if(s.status!=='running')return false;const r=s.relays[s.stage];if(r&&Math.abs(s.x-r.x)<65&&Math.abs(s.y-FLOOR)<50){r.done=true;s.stage++;s.checkpoint=r.x;s.hp=Math.min(100,s.hp+22);s.notice=['','Power isolated. Cross the service trench.','Backup verified. Reach the final disconnect.','Core isolated. Reach the maintenance chamber.'][s.stage];s.events.push('lever');return true;}return false;}
export function attackFoundry(s){const b=s.boss;if(s.status==='running'&&b.mode==='open'&&s.x>2640&&s.x<3035&&s.y>FLOOR-110&&b.hits===0){b.hits=1;b.hp--;s.events.push('hit');s.notice='Clean recovery payload installed.';if(!b.hp){b.mode='dead';s.notice='Core recovered. Reach the extraction lift.';}else{b.mode='rest';b.timer=1.0;}return true;}return false;}
function hurt(s,n){if(s.invuln>0)return;s.hp=Math.max(0,s.hp-n);s.invuln=1.25;s.events.push('hurt');if(!s.hp)s.status='lost';}
export function hazardActive(s,h){return ((s.clock+h.phase)%4.4)>3.1;}
export function stepFoundry(s,input,dt){if(s.status!=='running')return;s.clock+=dt;s.invuln=Math.max(0,s.invuln-dt);
 const axis=Number(!!input.right)-Number(!!input.left);if(axis)s.face=axis;s.vx+=(axis*255-s.vx)*Math.min(1,dt*14);
 const gate=[650,1430,2160][s.stage]??WIDTH-30;s.x=Math.max(28,Math.min(gate-15,s.x+s.vx*dt));s.vy+=1150*dt;const prev=s.y;s.y+=s.vy*dt;s.ground=false;
 for(const p of platforms){if(s.vy>=0&&prev<=p.y+.1&&s.y>=p.y&&s.x>p.x+5&&s.x<p.x+p.w-5){s.y=p.y;s.vy=0;s.ground=true;break;}}
 if(s.y>620){s.deaths++;s.x=s.checkpoint;s.y=FLOOR;s.vy=s.vx=0;s.ground=true;hurt(s,20);s.notice='Recovered at the last isolation point.';}
 for(const h of s.hazards)if(hazardActive(s,h)&&Math.abs(s.x-h.x)<40&&s.y>FLOOR-85)hurt(s,15);
 const b=s.boss;if(s.stage===3&&s.x>2480&&b.mode==='sleep'){b.mode='rest';b.timer=1.1;s.notice='Watch the core. Jump over the sweep, then press E near its open socket.';}
 if(!['sleep','dead'].includes(b.mode)){b.timer-=dt;if(b.timer<=0){if(b.mode==='rest'){b.mode='warning';b.timer=1.1;b.hits=0;}else if(b.mode==='warning'){b.mode='sweep';b.timer=.42;}else if(b.mode==='sweep'){b.mode='open';b.timer=2.4;}else{b.mode='rest';b.timer=.85;}}if(b.mode==='sweep'&&s.x>2490&&s.y>FLOOR-85)hurt(s,18);}
 if(b.mode==='dead'&&s.x>3240)s.status='won';}
