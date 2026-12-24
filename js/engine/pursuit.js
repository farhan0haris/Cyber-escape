import {seeded,W,H,distance,move,lineClear} from './world.js';
export function createPursuit(seed){
 const rng=seeded(seed),walls=[],gates=[],beacons=[];
 for(let i=0;i<4;i++){const x=225+i*205,opening=180+Math.floor(rng()*5)*80;walls.push({x,y:0,w:22,h:opening-85},{x,y:opening+85,w:22,h:H-opening-85});gates.push({x:x+11,y:opening,phase:rng()*5});if(i<3)beacons.push({x:x+90,y:opening,label:String(i+1),done:false});}
 const hunter={x:24,y:360,angle:0,alert:3,speed:106,stun:0};
 return {walls,gates,terminals:beacons,guards:[],exit:{x:1070,y:360},spawn:{x:110,y:360},hunter,collapse:-90,charge:100,hitCooldown:0,flash:0,trail:[],lastTrail:0,route:[],routeIndex:0,routeTimer:0};
}
export function gatePhase(clock,phase){const t=(clock+phase)%5;return t<3?'safe':t<4?'warning':'active';}
export function updatePursuit(w,p,dt,clock){
 w.collapse=Math.min(1000,w.collapse+dt*12);w.hitCooldown=Math.max(0,w.hitCooldown-dt);w.flash=Math.max(0,w.flash-dt);w.charge=Math.min(100,w.charge+dt*8);
 const h=w.hunter;h.stun=Math.max(0,h.stun-dt);
 if(h.stun===0){
  const target={x:p.x,y:p.y};let waypoint=target;
  if(!lineClear(h,target,w.walls)){const between=w.gates.filter(g=>(g.x-h.x)*(g.x-target.x)<0).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x));const gate=between[0];if(gate)waypoint={x:gate.x+(target.x>h.x?36:-36),y:gate.y};}
  h.angle=Math.atan2(waypoint.y-h.y,waypoint.x-h.x);const speed=106+Math.min(55,clock*.9);move(h,Math.cos(h.angle)*speed*dt,Math.sin(h.angle)*speed*dt,w.walls,16);
 }
 if(w.hitCooldown===0){let damage=0,reason='';if(p.x<w.collapse+14){damage=25;reason='COLLAPSE — KEEP MOVING';}else if(distance(h,p)<35){damage=22;reason='HUNTER CONTACT';}else if(w.gates.some(g=>Math.abs(p.x-g.x)<12&&Math.abs(p.y-g.y)<85&&gatePhase(clock,g.phase)==='active')){damage=16;reason='LASER GATE — WAIT FOR SAFE PHASE';}if(damage){p.hp-=damage;w.hitCooldown=.85;w.flash=.22;return reason;}}
 return '';
}
export function pulseHunter(w,p){if(w.charge<50||distance(w.hunter,p)>220)return false;w.charge-=50;w.hunter.stun=3;return true;}
