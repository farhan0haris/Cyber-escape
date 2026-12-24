import {seeded,distance} from './world.js';
export function createZero(seed){
 const rng=seeded(seed),positions=[[160,150],[560,115],[960,150],[160,530],[560,570],[960,530]];
 const infected=new Set([Math.floor(rng()*3),3+Math.floor(rng()*3)]);
 const terminals=positions.map(([x,y],i)=>({x,y,label:String.fromCharCode(65+i),infected:infected.has(i),isolated:false,done:false}));
 return {walls:[{x:300,y:275,w:100,h:45},{x:720,y:275,w:100,h:45}],terminals,guards:[],spawn:{x:560,y:450},exit:{x:560,y:665},boss:{x:560,y:325,hp:100,maxHp:100,dead:false,phase:1,fire:5,flash:0},links:[[0,1],[1,2],[0,3],[2,5],[3,4],[4,5],[1,4]],spreadTimer:12,warnings:[],supplies:[{x:85,y:350,used:false},{x:1035,y:350,used:false}]};
}
export function bossPhase(w){return w.boss.dead?4:w.terminals.some(t=>t.infected&&!t.isolated)?1:w.terminals.some(t=>!t.done)?2:3;}
export function zeroReady(w){return w.boss.dead&&w.terminals.every(t=>t.done);}
export function serviceNode(w,t){
 if(t.done)return 'NODE ALREADY SECURE';
 if(t.infected&&!t.isolated){t.isolated=true;return 'LINK CUT — PRESS E AGAIN TO RESTORE';}
 if(t.infected){t.infected=false;t.isolated=false;t.done=true;return 'CLEAN BACKUP RESTORED — NODE SECURE';}
 t.done=true;return 'HEALTHY NODE PROTECTED';
}
export function hitBoss(w,damage){const b=w.boss;if(b.dead||bossPhase(w)!==3)return false;b.hp=Math.max(0,b.hp-damage);b.flash=.12;if(b.hp===0)b.dead=true;return true;}
export function updateZero(w,p,dt){
 const b=w.boss,events=[];b.flash=Math.max(0,b.flash-dt);
 if(b.dead){w.warnings=[];return events;}
 w.spreadTimer-=dt;if(w.spreadTimer<=0){w.spreadTimer=10;const targets=new Set();for(const [i,j] of w.links){const a=w.terminals[i],z=w.terminals[j];if(a.isolated||z.isolated)continue;if(a.infected&&!z.infected&&!z.done)targets.add(z);if(z.infected&&!a.infected&&!a.done)targets.add(a);}for(const t of targets)t.infected=true;}
 b.phase=bossPhase(w);b.fire-=dt;
 if(b.fire<=0){b.fire=b.phase===3?2.1:3.8;w.warnings.push({angle:Math.atan2(p.y-b.y,p.x-b.x),time:1.2,count:b.phase===3?5:3});}
 for(const a of w.warnings){a.time-=dt;if(a.time>0)continue;for(let i=0;i<a.count;i++){const angle=a.angle+(i-(a.count-1)/2)*.23;events.push({x:b.x+Math.cos(angle)*55,y:b.y+Math.sin(angle)*55,vx:Math.cos(angle)*180,vy:Math.sin(angle)*180,life:4,enemy:true,damage:7});}}
 w.warnings=w.warnings.filter(a=>a.time>0);
 for(const s of w.supplies)if(!s.used&&distance(p,s)<28){s.used=true;p.hp=Math.min(100,p.hp+35);}
 return events;
}
export function drawZero(c,w,clock){
 const b=w.boss;c.save();
 for(const [i,j] of w.links){const a=w.terminals[i],z=w.terminals[j],cut=a.isolated||z.isolated,bad=a.infected||z.infected;c.strokeStyle=cut?'#65716b':bad?'#ff765f':'#75e6b5';c.globalAlpha=cut?.22:.55;c.lineWidth=3;c.setLineDash(cut?[4,12]:bad?[12,8]:[]);c.lineDashOffset=-clock*25;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(z.x,z.y);c.stroke();}c.setLineDash([]);c.globalAlpha=1;
 for(const t of w.terminals){const color=t.done?'#75e6b5':t.isolated?'#ffc16f':t.infected?'#ff765f':'#a7c7bb';c.strokeStyle=color;c.fillStyle='#172822';c.lineWidth=3;c.beginPath();c.roundRect(t.x-40,t.y-34,80,68,8);c.fill();c.stroke();c.fillStyle=color;for(let i=0;i<3;i++){c.fillRect(t.x-26,t.y-20+i*13,52,8);c.fillStyle='#172822';c.fillRect(t.x+17,t.y-18+i*13,5,4);c.fillStyle=color;}c.font='bold 13px monospace';c.textAlign='center';c.fillText('NODE '+t.label,t.x,t.y-44);c.fillText(t.done?'SECURE':t.isolated?'E / RESTORE':t.infected?'E / ISOLATE':'E / PROTECT',t.x,t.y+51);}
 for(const s of w.supplies){if(s.used)continue;c.fillStyle='#75e6b5';c.fillRect(s.x-12,s.y-12,24,24);c.fillStyle='#163629';c.fillRect(s.x-3,s.y-8,6,16);c.fillRect(s.x-8,s.y-3,16,6);}
 for(const a of w.warnings){c.strokeStyle='#ffc16f';c.lineWidth=2;c.setLineDash([9,7]);c.beginPath();for(let i=0;i<a.count;i++){const angle=a.angle+(i-(a.count-1)/2)*.23;c.moveTo(b.x,b.y);c.lineTo(b.x+Math.cos(angle)*1300,b.y+Math.sin(angle)*1300);}c.stroke();c.setLineDash([]);}
 c.translate(b.x,b.y);if(b.dead)c.globalAlpha=.3;const shield=bossPhase(w)!==3;c.strokeStyle=shield?'#ffc16f':'#ff765f';c.lineWidth=4;c.beginPath();c.arc(0,0,67,0,Math.PI*2);c.stroke();c.rotate(clock*.22);for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillStyle='#34433c';c.strokeStyle='#789187';c.beginPath();c.roundRect(30,-10,28,20,4);c.fill();c.stroke();}c.fillStyle=b.flash>0?'#fff8df':'#2f3c35';c.beginPath();c.arc(0,0,36,0,Math.PI*2);c.fill();c.stroke();c.fillStyle=shield?'#ffc16f':'#ff765f';c.shadowColor=c.fillStyle;c.shadowBlur=18;c.beginPath();c.arc(0,0,17+Math.sin(clock*4)*3,0,Math.PI*2);c.fill();c.restore();
 c.fillStyle='#e0e9d9';c.font='bold 13px monospace';c.textAlign='center';c.fillText(b.dead?'CORE NEUTRALIZED':shield?'ZERO / SHIELDED':'ZERO / EXPOSED',b.x,b.y-83);c.textAlign='start';
}
