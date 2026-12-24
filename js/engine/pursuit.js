import {seeded,W,H,distance,move,lineClear} from './world.js';
export function createPursuit(seed){
 const rng=seeded(seed),walls=[],gates=[],terminals=[],doors=[],hides=[];
 for(let i=0;i<4;i++){
  const x=225+i*205,upper=130+Math.floor(rng()*3)*35,lower=495+Math.floor(rng()*3)*35;
  const safeUpper=rng()<.5;
  walls.push({x,y:0,w:22,h:upper-64},{x,y:upper+64,w:22,h:lower-upper-128},{x,y:lower+64,w:22,h:H-lower-64});
  gates.push({x:x+11,y:safeUpper?lower:upper,half:64,phase:rng()*5});
  const y=safeUpper?upper:lower;const barrier={x,y:y-64,w:22,h:128};
  walls.push(barrier);doors.push({x:x-32,y,barrier,open:false});
  if(i<3){terminals.push({x:x+100,y:300+Math.floor(rng()*3)*60,label:String(i+1),done:false});hides.push({x:x+120,y:rng()<.5?75:645,r:34,used:false});}
 }
 const hunter={x:45,y:rng()<.5?65:655,angle:0,alert:3,stun:0,lastSeen:null,waypoint:null,routeTimer:0,active:false,releaseTime:12};
 return {walls,gates,doors,hides,terminals,guards:[],exit:{x:1070,y:360},spawn:{x:110,y:360},hunter,collapse:-90,charge:100,hitCooldown:0,flash:0,hidden:0,escapeTime:null,failed:false};
}
export function gatePhase(clock,phase){const t=(clock+phase)%5;return t<3?'safe':t<4?'warning':'active';}
export function openDoor(w,p){const d=w.doors.find(d=>!d.open&&distance(d,p)<45);if(!d)return false;d.open=true;w.walls=w.walls.filter(v=>v!==d.barrier);return true;}
export function hidePlayer(w,p){const z=w.hides.find(z=>!z.used&&distance(z,p)<z.r);if(!z)return false;z.used=true;w.hidden=4;w.hunter.lastSeen={x:p.x,y:p.y};return true;}
export function linkCheckpoint(w,t){if(t.done)return false;t.done=true;if(w.terminals.every(t=>t.done))w.escapeTime=35;return true;}
function nextWaypoint(w,a,b){const size=20,cols=56,rows=36;const cell=p=>Math.max(0,Math.min(rows-1,Math.floor(p.y/size)))*cols+Math.max(0,Math.min(cols-1,Math.floor(p.x/size)));const point=i=>({x:(i%cols+.5)*size,y:(Math.floor(i/cols)+.5)*size});const start=cell(a),goal=cell(b),q=[start],prev=new Map([[start,-1]]);for(let k=0;k<q.length;k++){const i=q[k];if(i===goal)break;const x=i%cols,y=Math.floor(i/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){if(x+dx<1||x+dx>=cols-1||y+dy<1||y+dy>=rows-1)continue;const n=(y+dy)*cols+x+dx,p=point(n);if(prev.has(n)||w.walls.some(v=>p.x>v.x-18&&p.x<v.x+v.w+18&&p.y>v.y-18&&p.y<v.y+v.h+18))continue;prev.set(n,i);q.push(n);}}if(!prev.has(goal))return b;let i=goal;while(prev.get(i)!==start&&prev.get(i)!==-1)i=prev.get(i);return point(i);}
export function updatePursuit(w,p,dt,clock){
 w.collapse=Math.min(1000,w.collapse+dt*(clock>=12?7:0));w.hitCooldown=Math.max(0,w.hitCooldown-dt);w.flash=Math.max(0,w.flash-dt);w.charge=Math.min(100,w.charge+dt*10);w.hidden=Math.max(0,w.hidden-dt);
 if(w.escapeTime!==null){w.escapeTime=Math.max(0,w.escapeTime-dt);if(w.escapeTime===0){w.failed=true;return 'EXTRACTION WINDOW EXPIRED';}}
 const h=w.hunter;if(clock>=h.releaseTime)h.active=true;h.stun=Math.max(0,h.stun-dt);
 if(h.active&&h.stun===0){
  if(w.hidden===0)h.lastSeen={x:p.x,y:p.y};const target=h.lastSeen||p;
  h.routeTimer-=dt;if(h.routeTimer<=0||!h.waypoint||distance(h,h.waypoint)<9){h.routeTimer=.22;h.waypoint=lineClear(h,target,w.walls)?target:nextWaypoint(w,h,target);}
  h.angle=Math.atan2(h.waypoint.y-h.y,h.waypoint.x-h.x);const speed=62+Math.min(24,Math.max(0,clock-h.releaseTime)*.35);
  if(distance(h,target)>18)move(h,Math.cos(h.angle)*speed*dt,Math.sin(h.angle)*speed*dt,w.walls,16);
 }
 if(w.hitCooldown===0){let damage=0,reason='';if(p.x<w.collapse+14){damage=25;reason='COLLAPSE — KEEP MOVING';}else if(h.active&&h.stun===0&&w.hidden===0&&distance(h,p)<35){damage=12;reason='HUNTER CONTACT';}else if(w.gates.some(g=>Math.abs(p.x-g.x)<12&&Math.abs(p.y-g.y)<g.half&&gatePhase(clock,g.phase)==='active')){damage=9;reason='LASER GATE — WAIT FOR SAFE PHASE';}if(damage){p.hp-=damage;w.hitCooldown=.85;w.flash=.22;return reason;}}
 return '';
}
export function pulseHunter(w,p){if(!w.hunter.active||w.charge<50||distance(w.hunter,p)>220)return false;w.charge-=50;w.hunter.stun=5;return true;}
