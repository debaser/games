const c=document.getElementById('c'),x=c.getContext('2d'),TX=180,TY=250,R=100,N=6,GY=430;
let left,sc,wind,mode,hold,t0,fly,over,marks,msg,spin,streaks=[];
for(let i=0;i<14;i++)streaks.push({x:Math.random()*360,y:60+Math.random()*340,l:20+Math.random()*30});
function reset(){left=N;sc=0;over=false;marks=[];fly=null;hold=false;msg='';mode='wind';wind=0;ui()}
function ui(){s.textContent=sc;l.textContent=left;b.textContent=best('arco')}
const swayAt=t=>Math.sin(t*.0032);
const ang=()=>{const k=((Date.now()-t0)*.0007)%2;return k<1?k:2-k};
function down(){if(over){if(canAgain())reset();return}
if(mode=='wind'){mode='aim';msg='Viento '+(wind>0?'→':wind<0?'←':'')+' '+Math.abs(wind);setTimeout(()=>msg='',1100);return}
if(fly||hold)return;hold=true;t0=Date.now()}
function up(){if(!hold)return;hold=false;const a=ang(),sx=swayAt(Date.now());
const lx=TX+sx*110+wind*13,ly=TY-(a-.5)*320,d=Math.hypot(lx-TX,ly-TY),pts=Math.max(0,10-Math.floor(d/(R/10)));
fly={x:lx,y:ly,t:Date.now(),pts};left--;ui()}
function arrow(x1,y1,x2,y2,sz){ // cola (x1,y1) -> punta (x2,y2)
const a=Math.atan2(y2-y1,x2-x1);x.save();x.translate(x1,y1);x.rotate(a);const L=Math.hypot(x2-x1,y2-y1);
x.strokeStyle='#d6b98c';x.lineWidth=2.5*sz;x.beginPath();x.moveTo(0,0);x.lineTo(L,0);x.stroke();
x.fillStyle='#cbd5e1';x.beginPath();x.moveTo(L+9*sz,0);x.lineTo(L-3*sz,-4*sz);x.lineTo(L-3*sz,4*sz);x.fill();
x.fillStyle='#ef4444';for(const sg of[-1,1]){x.beginPath();x.moveTo(0,0);x.lineTo(-7*sz,sg*6*sz);x.lineTo(9*sz,0);x.lineTo(9*sz,0);x.fill();x.beginPath();x.moveTo(8*sz,0);x.lineTo(1*sz,sg*6*sz);x.lineTo(-5*sz,sg*6*sz);x.lineTo(2*sz,0);x.fill()}
x.restore()}
function bg(now){const g=x.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#1e3a8a');g.addColorStop(1,'#7dd3fc');x.fillStyle=g;x.fillRect(0,0,360,GY);
x.fillStyle='#fde68a';x.beginPath();x.arc(60,90,22,0,7);x.fill();
x.strokeStyle='#ffffff55';x.lineWidth=2;streaks.forEach(k=>{k.x+=wind*.9+(wind?0:.1);if(k.x>400)k.x=-40;if(k.x<-40)k.x=400;x.beginPath();x.moveTo(k.x,k.y);x.lineTo(k.x+k.l*(wind>=0?1:-1),k.y);x.stroke()});
const gr=x.createLinearGradient(0,GY,0,640);gr.addColorStop(0,'#22863a');gr.addColorStop(1,'#14532d');x.fillStyle=gr;x.fillRect(0,GY,360,210);
x.fillStyle='#ffffff10';for(let i=0;i<5;i++)x.fillRect(0,GY+20+i*42,360,16)}
function windBox(now){x.fillStyle='#0008';x.beginPath();x.roundRect(110,8,140,50,12);x.fill();x.textAlign='center';x.textBaseline='middle';
x.fillStyle='#bae6fd';x.font='11px system-ui';x.fillText('VIENTO',180,20);x.fillStyle='#fff';x.font='bold 26px ui-monospace,Consolas,monospace';
x.fillText(Math.abs(wind),180,42);x.fillStyle=wind?'#7dd3fc':'#ffffff22';const tri=(cx,d)=>{x.beginPath();x.moveTo(cx+d*12,42);x.lineTo(cx-d*8,31);x.lineTo(cx-d*8,53);x.fill()};
x.fillStyle=wind<0?'#7dd3fc':'#ffffff22';tri(138,-1);x.fillStyle=wind>0?'#7dd3fc':'#ffffff22';tri(222,1)}
function draw(){const now=Date.now();
if(mode=='wind'&&(!spin||now-spin>55)){wind=Math.round(Math.random()*10-5);spin=now}
bg(now);
// soporte y diana
x.strokeStyle='#78350f';x.lineWidth=7;x.beginPath();x.moveTo(TX-35,TY+R*.7);x.lineTo(TX-60,GY+6);x.moveTo(TX+35,TY+R*.7);x.lineTo(TX+60,GY+6);x.stroke();
x.fillStyle='#00000030';x.beginPath();x.ellipse(TX,GY+8,80,8,0,0,7);x.fill();
x.fillStyle='#fef3c7';x.beginPath();x.arc(TX,TY,R+6,0,7);x.fill();
for(let i=0;i<10;i++){x.fillStyle=['#f8fafc','#f8fafc','#1f2937','#1f2937','#2563eb','#2563eb','#dc2626','#dc2626','#facc15','#facc15'][i];x.beginPath();x.arc(TX,TY,R*(1-i/10),0,7);x.fill()}
marks.forEach(m=>arrow(m.x+16,m.y+46,m.x,m.y,.8));
windBox(now);
// mira de lado
if(mode=='aim'&&!fly&&!over){const sx=TX+swayAt(now)*110;x.strokeStyle='#4ade80';x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.moveTo(sx,TY-135);x.lineTo(sx,TY+135);x.stroke();x.setLineDash([]);x.fillStyle='#4ade80';x.beginPath();x.moveTo(sx,TY-135);x.lineTo(sx-7,TY-148);x.lineTo(sx+7,TY-148);x.fill()}
// medidor
x.fillStyle='#0007';x.beginPath();x.roundRect(322,376,28,248,8);x.fill();x.fillStyle='#4ade80';x.fillRect(322,376+124-3,28,6);
if(hold){const a=ang();const g=x.createLinearGradient(0,620,0,380);g.addColorStop(0,'#a78bfa');g.addColorStop(1,'#f472b6');x.fillStyle=g;x.fillRect(326,620-a*240,20,a*240)}
x.fillStyle='#fff';x.font='11px system-ui';x.textAlign='center';x.fillText('ángulo',336,366);
// arco
const pull=hold?ang()*18:0;x.strokeStyle='#7c2d12';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(135,545);x.quadraticCurveTo(180,640-pull*.5,225,545);x.stroke();
x.strokeStyle='#e5e7eb';x.lineWidth=1.5;x.beginPath();x.moveTo(135,545);x.lineTo(180,590+pull);x.lineTo(225,545);x.stroke();x.lineCap='butt';
if(!fly&&mode=='aim'&&left>0)arrow(180,640+pull*.2-8+pull*0,180,545+pull*0-40,1.1);
// flecha en vuelo
if(fly){const k=Math.min(1,(now-fly.t)/500),px=180+(fly.x-180)*k,py=590+(fly.y-590)*k,sz=1.2-.5*k,dx=fly.x-180,dy=fly.y-590,n=Math.hypot(dx,dy),L=46*sz;
arrow(px-dx/n*L,py-dy/n*L,px,py,sz);
if(k>=1){marks.push({x:fly.x,y:fly.y});sc+=fly.pts;msg=fly.pts?'+'+fly.pts:'Fallo';best('arco',sc);fly=null;ui();if(left<=0)over=true;setTimeout(()=>msg='',900)}}
if(mode=='wind'&&!over){x.fillStyle='#000a';x.fillRect(0,300,360,70);x.fillStyle='#fff';x.font='bold 18px system-ui';x.textAlign='center';x.fillText('Toca para fijar el viento',180,335)}
if(msg){x.fillStyle='#fde047';x.strokeStyle='#000';x.lineWidth=4;x.font='bold 34px system-ui';x.textAlign='center';x.strokeText(msg,180,480);x.fillText(msg,180,480)}
if(over){x.fillStyle='#000b';x.fillRect(0,0,360,640);x.fillStyle='#fff';x.font='28px system-ui';x.textAlign='center';x.fillText(sc+' / 60 puntos',180,300);x.font='18px system-ui';x.fillText('Toca para jugar',180,340)}
requestAnimationFrame(draw)}
document.body.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))down()});
document.body.addEventListener('pointerup',up);document.body.addEventListener('pointercancel',()=>{hold=false});
addEventListener('keydown',e=>{if(e.key==' '&&!e.repeat)down()});addEventListener('keyup',e=>{if(e.key==' ')up()});
reset();draw();
