import {seeded,distance,lineClear,W,H} from './world.js';
export function createZero(seed){
 const rng=seeded(seed),boss={x:560,y:300,hp:120,maxHp:120,phase:1,angle:0,fire:3,shock:7,flash:0,dead:false};
 const terminals=[{x:170,y:150,label:'ISOLATE'},{x:950,y:150,label:'PATCH'},{x:560,y:590,label:'REVOKE'}].map(t=>({...t,done:false}));
 return {walls:[{x:280,y:310,w:110,h:48},{x:730,y:310,w:110,h:48},{x:455,y:100,w:210,h:28}],terminals,guards:[],spawn:{x:560,y:480},exit:{x:560,y:665},boss,rng,warnings:[],rings:[],supplies:[{x:140,y:550,used:false},{x:980,y:550,used:false}],hitCooldown:0};
}
export function bossPhase(w){return w.boss.dead?4:!w.terminals.every(t=>t.done)?1:w.boss.hp>60?2:3;}
export function hitBoss(w,damage){const b=w.boss;if(b.dead||bossPhase(w)===1)return false;b.hp=Math.max(0,b.hp-damage);b.flash=.12;if(b.hp===0)b.dead=true;return true;}
export function zeroReady(w){return w.boss.dead&&w.terminals.every(t=>t.done);}
export function updateZero(w,p,dt){
 const b=w.boss,events=[];w.hitCooldown=Math.max(0,w.hitCooldown-dt);b.flash=Math.max(0,b.flash-dt);b.phase=bossPhase(w);if(b.dead){w.warnings=[];w.rings=[];return events;}
 b.angle=Math.atan2(p.y-b.y,p.x-b.x);b.fire-=dt;b.shock-=dt;
 if(b.fire<=0){b.fire=b.phase===1?2.6:b.phase===2?1.9:1.45;w.warnings.push({kind:'fan',time:.85,angle:b.angle,count:b.phase===3?7:5});}
 if(b.shock<=0){b.shock=b.phase===3?5:7.5;w.warnings.push({kind:'ring',time:1.25});}
 for(const a of w.warnings){a.time-=dt;if(a.time>0)continue;if(a.kind==='fan'){for(let i=0;i<a.count;i++){const angle=a.angle+(i-(a.count-1)/2)*.20;events.push({x:b.x+Math.cos(angle)*52,y:b.y+Math.sin(angle)*52,vx:Math.cos(angle)*215,vy:Math.sin(angle)*215,life:4,enemy:true,damage:9});}}else w.rings.push({r:48,prev:48});}
 w.warnings=w.warnings.filter(a=>a.time>0);
 for(const r of w.rings){r.prev=r.r;r.r+=dt*150;const d=distance(p,b);if(d>=r.prev-15&&d<=r.r+15&&w.hitCooldown===0&&lineClear(b,p,w.walls)){p.hp-=14;w.hitCooldown=1;}}
 w.rings=w.rings.filter(r=>r.r<1250);
 for(const s of w.supplies)if(!s.used&&distance(p,s)<26){s.used=true;p.hp=Math.min(100,p.hp+30);}
 return events;
}
export function drawZero(c,w,clock){
 const b=w.boss;
 for(const s of w.supplies){if(s.used)continue;c.fillStyle='#75e6b5';c.fillRect(s.x-12,s.y-12,24,24);c.fillStyle='#163629';c.fillRect(s.x-3,s.y-8,6,16);c.fillRect(s.x-8,s.y-3,16,6);}
 for(const t of w.terminals){c.strokeStyle=t.done?'#75e6b5':'#ffc16f';c.lineWidth=2;c.beginPath();c.moveTo(t.x,t.y);c.lineTo(b.x,b.y);c.globalAlpha=.2;c.stroke();c.globalAlpha=1;}
 for(const a of w.warnings){c.strokeStyle='#ffc16f';c.lineWidth=2;c.setLineDash([9,7]);c.beginPath();if(a.kind==='ring')c.arc(b.x,b.y,70+Math.sin(clock*15)*9,0,Math.PI*2);else{for(let i=0;i<a.count;i++){const angle=a.angle+(i-(a.count-1)/2)*.2;c.moveTo(b.x,b.y);c.lineTo(b.x+Math.cos(angle)*1300,b.y+Math.sin(angle)*1300);}}c.stroke();c.setLineDash([]);}
 for(const r of w.rings){c.strokeStyle='#ff765f';c.lineWidth=6;c.beginPath();c.arc(b.x,b.y,r.r,0,Math.PI*2);c.stroke();}
 c.save();c.translate(b.x,b.y);if(b.dead)c.globalAlpha=.3;const shield=bossPhase(w)===1;
 c.strokeStyle=shield?'#8ce4c6':'#ff765f';c.lineWidth=4;c.beginPath();c.arc(0,0,65,clock*.3,clock*.3+Math.PI*2);c.stroke();
 c.rotate(clock*.15);for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.fillStyle='#35483e';c.strokeStyle='#869f8e';c.beginPath();c.roundRect(27,-13,27,26,5);c.fill();c.stroke();c.fillStyle=shield?'#75e6b5':'#ff765f';c.fillRect(43,-6,6,12);}
 c.fillStyle=b.flash>0?'#f4ffdd':'#263a32';c.beginPath();c.arc(0,0,36,0,Math.PI*2);c.fill();c.strokeStyle='#b4c8b9';c.stroke();c.fillStyle=shield?'#75e6b5':'#ff765f';c.shadowColor=c.fillStyle;c.shadowBlur=15;c.beginPath();c.arc(0,0,15+Math.sin(clock*4)*3,0,Math.PI*2);c.fill();c.restore();
 c.fillStyle='#e0e9d9';c.font='bold 13px monospace';c.textAlign='center';c.fillText(b.dead?'CORE CONTAINED':shield?'ZERO / SHIELDED':'ZERO / EXPOSED',b.x,b.y-81);c.textAlign='start';
}
