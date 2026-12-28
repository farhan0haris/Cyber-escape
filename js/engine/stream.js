import {seeded} from './world.js';
export const LANES=5, LINE=245, END=135;
export const phases=[
 {name:'01 / FIREWALL',needBad:6,needGood:4,speed:150,interval:1.25,window:72,brief:'Learn the gate. Stop hostile triangles; pass trusted circles.'},
 {name:'02 / INTRUSION',needBad:9,needGood:6,speed:185,interval:1.02,window:64,brief:'Intrusion detected. Armored packets need two separate pulses.'},
 {name:'03 / ZERO DAY',needBad:12,needGood:8,speed:215,interval:.9,window:58,brief:'Final assault. Prioritize threats, use Q to purge a hostile lane.'}
];
export function createStream(seed){return {seed,rng:seeded(seed),lane:2,health:100,score:0,combo:0,phase:0,elapsed:0,spawnIn:.9,packets:[],nextId:0,blocked:0,delivered:0,missed:0,phaseBlocked:0,phaseDelivered:0,transition:0,cooldown:0,flash:0,charge:0,events:[],status:'running',notice:'Select a lane. Space blocks a threat inside the gate.'};}
export function shiftLane(s,delta){if(s.status==='running')s.lane=Math.max(0,Math.min(LANES-1,s.lane+delta));}
function emit(s,type,p){s.events.push({type,lane:p?.lane??s.lane,x:p?.x??LINE});}
function destroy(s,p){s.packets=s.packets.filter(a=>a!==p);s.blocked++;s.phaseBlocked++;s.combo++;s.score+=100+Math.min(s.combo,10)*10;s.charge=Math.min(100,s.charge+12);s.notice='THREAT NEUTRALIZED · COMBO '+s.combo;emit(s,'block',p);}
export function block(s){
 if(s.status!=='running'||s.transition>0||s.cooldown>0)return false;
 const p=s.packets.filter(p=>p.lane===s.lane&&Math.abs(p.x-LINE)<=phases[s.phase].window).sort((a,b)=>a.x-b.x)[0];
 if(!p){s.notice='Wait until a packet enters the marked gate.';s.cooldown=.10;return false;}
 s.cooldown=.18;s.flash=.16;
 if(p.bad){if((p.armor||1)>1){p.armor--;s.notice='ARMOR CRACKED — PULSE AGAIN';emit(s,'crack',p);return true;}destroy(s,p);return true;}
 s.packets=s.packets.filter(a=>a!==p);s.health=Math.max(0,s.health-12);s.combo=0;s.notice='TRUSTED PACKET LOST — let circles pass';emit(s,'damage',p);if(s.health===0)s.status='lost';return false;
}
export function purge(s){if(s.status!=='running'||s.transition>0||s.charge<100)return false;const targets=s.packets.filter(p=>p.bad&&p.lane===s.lane);if(!targets.length){s.notice='Select a lane with incoming threats first.';return false;}for(const p of targets)destroy(s,p);s.charge=0;s.notice='LANE PURGED — trusted packets preserved';emit(s,'purge');return true;}
export function updateStream(s,dt){
 if(s.status!=='running')return;
 s.cooldown=Math.max(0,s.cooldown-dt);s.flash=Math.max(0,s.flash-dt);s.elapsed+=dt;
 if(s.transition>0){s.transition=Math.max(0,s.transition-dt);return;}
 const phase=phases[s.phase];s.spawnIn-=dt;
 if(s.spawnIn<=0){s.spawnIn+=phase.interval;const id=s.nextId++,bad=id%3!==2;const lane=s.phase===0&&id===0?2:Math.floor(s.rng()*LANES);const armor=bad&&s.phase>0&&id%5===0?2:1;s.packets.push({id,bad,lane,x:s.phase===0&&id===0?LINE+phase.window+35:1050,armor,training:s.phase===0&&id===0});}
 for(const p of s.packets)p.x-=phase.speed*dt;
 for(const p of s.packets.filter(p=>p.x<END)){if(p.bad){if(!p.training){s.health=Math.max(0,s.health-14);s.missed++;s.combo=0;emit(s,'damage',p);}s.notice=p.training?'Practice packet missed — no penalty. Watch the next threat.':'BREACH — threat reached the server';}else{s.delivered++;s.phaseDelivered++;s.score+=30;emit(s,'pass',p);}}
 s.packets=s.packets.filter(p=>p.x>=END);
 if(s.health<=0){s.status='lost';return;}
 if(s.phaseBlocked>=phase.needBad&&s.phaseDelivered>=phase.needGood){s.phase++;s.packets=[];s.phaseBlocked=0;s.phaseDelivered=0;s.health=Math.min(100,s.health+18);s.spawnIn=1.4;if(s.phase===phases.length){s.status='won';s.notice='ZERO DAY CONTAINED';}else{s.transition=3.5;s.notice='SYSTEM UPGRADED — NEXT WAVE';emit(s,'upgrade');}}
}
