import {seeded} from './world.js';
export const LANES=5, LINE=245, END=135;
export function createStream(seed){return {rng:seeded(seed),lane:2,health:100,score:0,combo:0,phase:0,elapsed:0,spawnIn:1.4,packets:[],nextId:0,blocked:0,delivered:0,missed:0,phaseBlocked:0,phaseDelivered:0,transition:0,cooldown:0,flash:0,status:'running',notice:'Move between lanes. Block red packets at the gate.'};}
export function shiftLane(s,delta){if(s.status==='running')s.lane=Math.max(0,Math.min(LANES-1,s.lane+delta));}
export function block(s){
 if(s.status!=='running'||s.transition>0||s.cooldown>0)return false;
 s.cooldown=.28;s.flash=.18;
 const p=s.packets.filter(p=>p.lane===s.lane&&Math.abs(p.x-LINE)<=58).sort((a,b)=>Math.abs(a.x-LINE)-Math.abs(b.x-LINE))[0];
 if(!p){s.notice='Too early — wait for a packet inside the gate.';return false;}
 s.packets=s.packets.filter(a=>a!==p);
 if(p.bad){s.blocked++;s.phaseBlocked++;s.combo++;s.score+=100+Math.min(s.combo,10)*10;s.notice='THREAT BLOCKED';return true;}
 s.health-=12;s.combo=0;s.notice='Safe traffic blocked — leave blue packets alone.';if(s.health<=0)s.status='lost';return false;
}
export const phases=[{name:'01 / FIREWALL',needBad:6,needGood:4,speed:158,interval:1.15},{name:'02 / INTRUSION',needBad:9,needGood:6,speed:194,interval:.94},{name:'03 / ZERO DAY',needBad:12,needGood:8,speed:225,interval:.78}];
export function updateStream(s,dt){
 if(s.status!=='running')return;
 s.cooldown=Math.max(0,s.cooldown-dt);s.flash=Math.max(0,s.flash-dt);s.elapsed+=dt;
 if(s.transition>0){s.transition=Math.max(0,s.transition-dt);return;}
 const phase=phases[s.phase];s.spawnIn-=dt;
 if(s.spawnIn<=0){s.spawnIn+=phase.interval;const bad=s.nextId%3!==2;const lane=Math.floor(s.rng()*LANES);s.packets.push({id:s.nextId++,bad,lane,x:1050});}
 for(const p of s.packets)p.x-=phase.speed*dt;
 for(const p of s.packets.filter(p=>p.x<END)){if(p.bad){s.health-=14;s.missed++;s.combo=0;s.notice='BREACH — malicious packet reached the server';}else{s.delivered++;s.phaseDelivered++;s.score+=30;}}
 s.packets=s.packets.filter(p=>p.x>=END);
 if(s.health<=0){s.health=0;s.status='lost';return;}
 if(s.phaseBlocked>=phase.needBad&&s.phaseDelivered>=phase.needGood){s.phase++;s.packets=[];s.phaseBlocked=0;s.phaseDelivered=0;s.health=Math.min(100,s.health+18);s.spawnIn=1.4;if(s.phase===phases.length){s.status='won';s.notice='ZERO DAY CONTAINED';}else{s.transition=2.5;s.notice='SYSTEM UPGRADED — NEXT WAVE';}}
}
