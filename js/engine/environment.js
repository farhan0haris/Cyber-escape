// Static, seeded environmental art; no geometry or collision changes.
import {seeded} from './world.js';
const styles=[
 {floor:'#474945',shade:'#41443f',edge:'#a09b87',wall:'#686c61',side:'#383d37',accent:'#b6a37d',name:'SECURITY INTAKE',type:'concrete'},
 {floor:'#333c40',shade:'#2c3538',edge:'#89979a',wall:'#59676b',side:'#303a3e',accent:'#b4b9a6',name:'ARCHIVE / B2',type:'archive'},
 {floor:'#49443b',shade:'#403b34',edge:'#b8a78c',wall:'#726b5c',side:'#3f3c34',accent:'#c0a16d',name:'RELAY WORKSHOP',type:'workshop'},
 {floor:'#383b3c',shade:'#303435',edge:'#9c9d91',wall:'#656967',side:'#333739',accent:'#b5795d',name:'SERVICE TUNNEL',type:'tunnel'},
 {floor:'#363936',shade:'#30332f',edge:'#a09d89',wall:'#65695e',side:'#353a33',accent:'#c1a479',name:'BLACKSITE / CONTAINMENT',type:'core'}
];
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function line(c,x,y,x2,y2,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
export function makeEnvironment(sector,seed=1){
 const a=styles[sector-1],canvas=document.createElement('canvas');canvas.width=1120;canvas.height=720;const c=canvas.getContext('2d'),r=seeded(seed^0x452ca);rect(c,0,0,1120,720,a.floor);
 // Broad slab joints, subtle aggregate, worn paint: static texture, not a luminous grid.
 for(let y=0;y<720;y+=180){for(let x=-110+(y/180%2)*110;x<1120;x+=220){rect(c,x+1,y+1,218,178,r()<.5?a.floor:a.shade);line(c,x,y,x+220,y,'#171b192a',2);line(c,x,y,x,y+180,'#171b192a',2);}}
 for(let i=0;i<10500;i++){const x=r()*1120,y=r()*720;rect(c,x,y,1+r()*2,1,r()<.5?'#e6ddbd0a':'#0a0f1010');}
 if(sector===2){for(let y=35;y<720;y+=80)for(let x=34;x<1120;x+=160){rect(c,x,y,34,7,'#20282b');for(let j=0;j<6;j++)rect(c,x+3+j*5,y+2,2,3,'#60696a');}}
 else{const lanes=sector===4?[105,615]:sector===3?[350]:sector===5?[160,550]:[78,650];for(const y of lanes){rect(c,45,y-8,1030,16,'#22262266');for(let x=50;x<1070;x+=35){rect(c,x,y-4,18,2,a.accent+'55');}line(c,45,y+8,1075,y+8,'#16191755');}}
 for(let i=0;i<38;i++){let x=r()*1120,y=r()*720;c.save();c.translate(x,y);c.rotate(r()*6.28);rect(c,-8,-1,16+r()*25,1,'#b4ac951c');c.restore();}
 for(let x=12;x<1120;x+=110){rect(c,x,6,80,11,a.side);rect(c,x+4,9,72,2,a.edge+'77');rect(c,x,703,80,11,a.side);}
 for(let y=28;y<700;y+=100){rect(c,7,y,12,66,a.side);rect(c,1101,y,12,66,a.side);}
 c.font='bold 18px system-ui';c.textAlign='left';c.fillStyle=a.accent+'65';c.fillText(a.name,32,42);
 return canvas;
}
export function drawWall(c,w,sector){const a=styles[sector-1],{x,y,w:ww,h}=w;c.save();rect(c,x+4,y+6,ww,h,'#11161455');rect(c,x,y,ww,h,a.wall);rect(c,x+2,y+2,Math.max(0,ww-4),Math.max(0,h-6),a.side);rect(c,x+2,y+2,Math.max(0,ww-4),Math.min(h-2,3),a.edge);
 const vertical=h>ww,span=vertical?h:ww;for(let k=14;k<span-8;k+=36){if(vertical){rect(c,x+4,y+k,Math.max(0,ww-8),2,a.wall);rect(c,x+5,y+k+5,3,3,a.edge);}else{rect(c,x+k,y+4,2,Math.max(0,h-8),a.wall);rect(c,x+k+5,y+5,3,3,a.edge);}}c.restore();}
export function drawConsole(c,t,label){c.save();c.translate(t.x,t.y);rect(c,-17,-17,38,39,'#141a185e');rect(c,-16,-18,32,36,'#9b9b88');rect(c,-13,-15,26,30,'#454b46');rect(c,-10,-12,20,13,t.done?'#819d85':'#c9aa70');for(let i=0;i<4;i++)rect(c,-10+i*5,5,3,4,'#a7a797');rect(c,-10,12,20,2,'#252a26');c.font='11px system-ui';c.textAlign='center';c.fillStyle='#e4ddc8';c.fillText(label,0,31);c.restore();}
export function drawCoreMachine(c,s,reduced){const {x,y}={x:560,y:315};c.save();c.translate(x,y);const open=s.mode==='exposed',dead=s.mode==='complete';function path(points,fill,stroke){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
 // Four bolted articulated actuator housings within the collision footprint.
 c.fillStyle='#12171488';c.beginPath();c.ellipse(7,10,82,78,0,0,7);c.fill();
 for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2+Math.PI/4);const travel=dead?0:open?7:Math.sin(s.clock*1.8+i)*(reduced?0:2);rect(c,29,-9,39+travel,18,'#2a302c');rect(c,37,-5,27+travel,10,'#a9a696');path([[48,-15],[65+travel,-15],[77+travel,-7],[77+travel,7],[65+travel,15],[48,15]],'#777b6e','#242b26');rect(c,56,-9,12,4,'#bdb7a0');c.restore();}
 path([[-39,-51],[36,-51],[55,-28],[55,28],[36,51],[-39,51],[-55,28],[-55,-28]],'#75796c','#202621');
 path([[-32,-40],[30,-40],[43,-22],[43,22],[30,40],[-32,40],[-43,22],[-43,-22]],'#373e36','#a39e88');
 for(let i=0;i<3;i++){const col=i<s.phase?'#312e28':'#bca779';rect(c,-31+i*23,-34,17,5,col);}
 rect(c,-26,-17,52,34,dead?'#526b58':open?'#c3ad78':'#824e3f');for(let k=-21;k<25;k+=7)rect(c,k,-13,3,26,'#24292366');
 if(!open&&!dead){path([[-33,-22],[-4,-22],[-4,22],[-33,22],[-42,11],[-42,-11]],'#777d71','#292f29');path([[4,-22],[33,-22],[42,-11],[42,11],[33,22],[4,22]],'#777d71','#292f29');}
 if(s.phase>0){line(c,-46,-29,-22,-9,'#222923',3);line(c,-22,-9,-30,11,'#222923',3);}if(s.phase>1){line(c,43,30,21,12,'#222923',3);line(c,21,12,30,-5,'#222923',3);}c.restore();}
