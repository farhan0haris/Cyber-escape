// Original procedural top-down operative artwork. No external assets.
function ellipse(c,x,y,rx,ry,fill,stroke){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.9;c.stroke();}}
function plate(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.8;c.stroke();}}
export function drawOperative(c,p,clock,moving,fast,firing,dashing){
 const stride=moving?Math.sin(clock*(fast?19:12))*5:0;
 c.save();c.translate(p.x,p.y);
 if(dashing){c.save();c.globalAlpha=.17;c.rotate(p.angle);ellipse(c,-15,0,26,12,'#a4f5c9');c.restore();}
 ellipse(c,2,4,18,14,'#05090899');
 c.rotate(p.angle);
 // Animated armored boots and legs, behind the torso.
 for(const side of [-1,1]){
  const swing=stride*side;
  plate(c,-13+swing,side*5-3,11,6,2,'#303c35','#647369');
  plate(c,-18+swing,side*6-3.5,8,7,2,'#151e1b','#52635a');
  plate(c,-8+swing,side*5-2,5,4,1,'#899589');
 }
 // Fabric bodysuit, armor vest and backpack.
 ellipse(c,-1,0,12,13,'#1d2925','#819184');
 plate(c,-13,-7,7,14,3,'#344b40','#85988a');
 plate(c,-13,-2,5,4,1,'#83d9ae');
 plate(c,-5,-9,10,18,3,'#647b6c','#a5b6a2');
 plate(c,-6,-6,7,12,2,'#394e43','#748f7d');
 for(const side of [-1,1]){
  ellipse(c,0,side*11,6,4.5,'#879789','#c0cab6');
  plate(c,2,side*10-3,9,6,2,'#4c5e53','#8b9e8f');
  ellipse(c,11,side*7,4,3.2,'#28362e','#697d6e');
 }
 // Helmet and reflective visor.
 const helmet=c.createLinearGradient(-6,-8,8,8);helmet.addColorStop(0,'#b1bdb1');helmet.addColorStop(.45,'#71877b');helmet.addColorStop(1,'#34473f');
 ellipse(c,1,0,8,8.5,helmet,'#c9d7c4');
 plate(c,4,-6,4.5,12,2,'#102c29','#8ce4c6');
 c.save();c.shadowColor='#72e4b8';c.shadowBlur=5;plate(c,6,-4,1.5,8,1,'#b9ffe0');c.restore();
 // Compact fictional energy carbine.
 const recoil=firing?Math.max(0,Math.sin(clock*46))*2:0;
 plate(c,9-recoil,3,13,5,1.5,'#263832','#a0b6a6');
 plate(c,18-recoil,4,8,3,1,'#546f5d','#98b3a2');
 plate(c,12-recoil,3,4,2,1,'#9adab8');
 if(firing){c.save();c.shadowColor='#ffc987';c.shadowBlur=10;ellipse(c,28,5,3,2,'#ffe5a1');c.restore();}
 c.restore();
}
export function drawSentry(c,g,clock){
 c.save();c.translate(g.x,g.y);ellipse(c,2,5,16,14,'#030706aa');c.rotate(g.angle);
 for(const side of [-1,1]){plate(c,-10,side*12-4,20,8,3,'#2a3532','#7f9388');plate(c,-7,side*12-2,14,4,1,'#52635d');for(let x=-6;x<8;x+=4)plate(c,x,side*12-3,1.5,6,0,'#192723');}
 plate(c,-11,-10,23,20,5,'#747e72','#b2b8a5');plate(c,-8,-7,14,14,3,'#3c4b43','#96a58e');
 ellipse(c,2,0,6,6,'#182c25','#b8c1a7');plate(c,8,-3,9,6,1,'#34483c','#a0aa92');
 const color=g.alert>1?'#ff6755':'#f7bd68';c.save();c.shadowColor=color;c.shadowBlur=8;ellipse(c,5,0,3,3,color);c.restore();
 c.restore();
}
