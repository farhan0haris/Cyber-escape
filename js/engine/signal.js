import {seeded,distance,lineClear} from './world.js';
export function createSignal(seed){
 const random=seeded(seed),offset=Math.floor(random()*3)*28;
 const walls=[{x:275,y:175,w:100,h:45},{x:745,y:175,w:100,h:45},{x:275,y:500,w:100,h:45},{x:745,y:500,w:100,h:45},{x:535,y:290,w:50,h:140}];
 const terminals=[{x:180+offset,y:155},{x:940-offset,y:155},{x:560,y:590}].map((p,i)=>({...p,label:['A','B','C'][i],done:false,charge:0,hp:100}));
 const gates=[{x:35,y:110},{x:1085,y:110},{x:35,y:610},{x:1085,y:610},{x:560,y:35}];
 return {walls,terminals,guards:[],exit:{x:560,y:665},spawn:{x:560,y:235},gates,random,wave:0,spawnLeft:0,spawnTimer:0,active:null,power:100,repairCooldown:0,completed:0,enemyId:0};
}
export function beginCapture(w,t){if(w.active||t.done||w.power<20)return false;w.power-=20;w.active=t;t.charge=0;t.hp=100;w.wave=w.completed+1;w.spawnLeft=3+w.wave*2;w.spawnTimer=.8;return true;}
export function nextAttacker(w){const t=w.active;const gate=w.gates[Math.floor(w.random()*w.gates.length)];return {...gate,path:[gate,t],next:1,angle:Math.atan2(t.y-gate.y,t.x-gate.x),speed:65+w.wave*9+w.random()*12,alert:3,id:w.enemyId++,hp:2,target:t,fire:1};}
export function updateCapture(w,dt,p){w.power=Math.min(100,w.power+dt*2.2);w.repairCooldown=Math.max(0,w.repairCooldown-dt);const t=w.active;if(!t)return '';w.spawnTimer-=dt;if(w.spawnLeft>0&&w.spawnTimer<=0){w.guards.push(nextAttacker(w));w.spawnLeft--;w.spawnTimer=1.5-w.wave*.15;}if(distance(p,t)<145&&lineClear(p,t,w.walls))t.charge=Math.min(100,t.charge+dt*7);if(t.hp<=0){t.hp=100;t.charge=0;w.active=null;w.spawnLeft=0;for(const g of w.guards)g.dead=true;return 'STATION LOST — RECAPTURE REQUIRED';}if(t.charge>=100&&w.spawnLeft===0&&w.guards.every(g=>g.dead)){t.done=true;w.active=null;w.completed++;return 'STATION '+t.label+' SECURED';}return '';}
export function repairStation(w){if(!w.active||w.power<15||w.repairCooldown>0||w.active.hp>=100)return false;w.power-=15;w.active.hp=Math.min(100,w.active.hp+35);w.repairCooldown=4;return true;}
