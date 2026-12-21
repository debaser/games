const c=document.getElementById('c'),x=c.getContext('2d'),W=360,H=640,TAU=Math.PI*2;
let ship,bul,eb,en,fx,rings,pu,sc,lives,bombs,over,started,inv,fireT,wave,spawnQ,nextWave,last,lvl,pw,flash,warn,oy=0,time=0,keyd={};
const PU={R:['#22d3ee','R'],D:['#f97316','D'],S:['#a3e635','S'],H:['#60a5fa','H'],B:['#f43f5e','B'],L:['#f472b6','♥']};
const YMIN=300,YMAX=600;const HP=[1,1,3,8,2,2,4],R0=[16,15,19,23,16,15,20],PTS=[10,15,25,50,20,20,35];
// fondo: nebulosa en canvas aparte + 3 capas de estrellas + planeta
const T=[
{n:'Nebulosa violeta',bg:'#04061a',neb:['#6d28d9','#1d4ed8','#be185d','#0e7490','#4c1d95'],pl:['#f59e0b','#38bdf8','#a78bfa','#fb7185','#34d399'],star:'#ffffff'},
{n:'Cinturón de asteroides',bg:'#0b0a0f',neb:['#78350f','#44403c','#7c2d12','#374151','#57534e'],pl:['#a8a29e','#d6a86a','#9a6b3b'],star:'#fde7c8',ex:'ast'},
{n:'Mundo helado',bg:'#031525',neb:['#0e7490','#38bdf8','#0369a1','#67e8f9','#1e40af'],pl:['#e0f2fe','#7dd3fc','#bae6fd'],star:'#e0f7ff',ex:'snow'},
{n:'Sol rojo',bg:'#150404',neb:['#b91c1c','#ea580c','#7f1d1d','#f59e0b','#9a3412'],pl:['#fb923c','#ef4444','#7c2d12'],star:'#ffe4cc',ex:'sun'},
{n:'Jungla de esporas',bg:'#03140a',neb:['#15803d','#65a30d','#047857','#16a34a','#4d7c0f'],pl:['#4ade80','#a3e635','#2dd4bf'],star:'#dcfce7',ex:'spores'},
{n:'Hiperespacio',bg:'#02020f',neb:['#2563eb','#7c3aed','#db2777','#06b6d4','#facc15'],pl:['#6366f1','#ec4899'],star:'#c7d2fe',ex:'warp'},
{n:'Agujero negro',bg:'#050007',neb:['#86198f','#4a044e','#be123c','#581c87','#312e81'],pl:['#a21caf','#7e22ce'],star:'#f5d0fe',ex:'hole'}];
let neb,nebPrev=null,nebFade=0,th=T[0],ex=[],zone=1,banner=null,saved=null,won7=false;
function makeNeb(t){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const n=cv.getContext('2d');n.fillStyle=t.bg;n.fillRect(0,0,W,H);
for(let i=0;i<10;i++){const px=Math.random()*W,py=Math.random()*H,r=70+Math.random()*90,col=t.neb[i%5];
for(const dy of[-H,0,H]){const g=n.createRadialGradient(px,py+dy,0,px,py+dy,r);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');n.fillStyle=g;n.fillRect(px-r,py+dy-r,r*2,r*2)}}return cv}
function mkEx(k,init){const o={x:Math.random()*W,y:init?Math.random()*H:-40,a:Math.random()*6};
if(k=='ast'){o.r=10+Math.random()*22;o.v=25+Math.random()*50;o.rot=(Math.random()-.5)*1.5;o.pts=Array.from({length:9},()=>.7+Math.random()*.5)}
else if(k=='snow'){o.r=1+Math.random()*2;o.v=30+Math.random()*50}
else if(k=='sun'){o.r=1+Math.random()*2;o.v=40+Math.random()*60}
else if(k=='spores'){o.r=3+Math.random()*7;o.v=12+Math.random()*20}return o}
function setTheme(i){th=T[i];nebPrev=neb;neb=makeNeb(th);nebFade=nebPrev?1:0;const n={ast:9,snow:70,sun:30,spores:22}[th.ex]||0;ex=Array.from({length:n},()=>mkEx(th.ex,true));newPlanet()}
function loadSave(){try{return JSON.parse(localStorage.getItem('games.nave.save'))}catch(e){return null}}
function saveGame(){localStorage.setItem('games.nave.save',JSON.stringify({s:zone,sc}))}
const stars=[0,1,2].flatMap(l=>Array.from({length:[40,26,14][l]},()=>({x:Math.random()*W,y:Math.random()*H,l,tw:Math.random()*6})));
const planet={x:260,y:-80,r:60,col:'#f59e0b',ring:true};
function newPlanet(){planet.x=40+Math.random()*280;planet.y=-120;planet.r=40+Math.random()*50;planet.col=th.pl[Math.random()*th.pl.length|0];planet.ring=Math.random()<.5}
function ui(){s.textContent=sc;l.textContent=lives;bm.textContent=bombs;b.textContent=best('nave')}
function reset(S=1,keep=0){ship={x:180,y:560};bul=[];eb=[];en=[];fx=[];rings=[];pu=[];sc=keep;lives=3;bombs=3;over=false;inv=0;fireT=0;wave=(S-1)*5;zone=S;spawnQ=[];nextWave=1;lvl=1;pw={R:0,D:0,S:0,H:0};flash=0;warn=0;banner=null;setTheme((S-1)%7);saved=loadSave();ui()}
function mkEnemy(o){const t=o.type||0;return Object.assign({x:180,y:-30,vx:0,vy:60,type:t,hp:HP[t]+(lvl>=5&&t>1?1:0),t:0,sh:1+Math.random()*2.5,r:R0[t],fl:0,ph:Math.random()*6},o)}
function pickType(){const p=lvl==1?[0,0,0,1,1,4]:lvl==2?[0,0,1,2,2,4,5]:[0,1,2,2,3,4,5,6];return p[Math.random()*p.length|0]}
function spawnWave(){wave++;lvl=Math.min(12,1+Math.floor((wave-1)/2));if(wave%5==1){zone=Math.floor((wave-1)/5)+1;if(T[(zone-1)%7]!==th)setTheme((zone-1)%7);banner={t:2.6,txt:'ZONA '+zone,sub:T[(zone-1)%7].n};saveGame()}
if(wave%5==0){const bk=(wave/5-1)%3,hp=90+wave*7;en.push({boss:1,bk,type:9,x:180,y:-70,vx:0,vy:0,hp,max:hp,r:bk==1?52:46,t:0,sh:1.2,rg:3.5,fl:0,ph:0});warn=2.2;return}
const k=wave%5,sp=55+Math.min(lvl,12)*6;
if(k==1){const t=pickType();for(let i=0;i<5;i++)spawnQ.push({d:0,e:{x:50+i*65,vy:sp,sway:1,t:i,type:t}})}
else if(k==2){const t=Math.random()<.5?0:1;for(let i=0;i<6+Math.min(lvl,4);i++)spawnQ.push({d:i*.42,e:{x:180,vy:sp+15,sine:1,type:t}})}
else if(k==3){const L=Math.random()<.5,t=lvl>1?2:1;for(let i=0;i<6;i++)spawnQ.push({d:i*.4,e:{x:L?-20:W+20,y:60+i*5,vx:(L?1:-1)*95,vy:45+lvl*5,type:t}})}
else{for(let i=0;i<7;i++){const row=Math.abs(i-3);spawnQ.push({d:0,e:{x:180+(i-3)*48,y:-30-row*34,vy:sp+10,type:i==3&&lvl>1?3:(Math.random()<.5?0:1)}})}}}
function boom(px,py,col,n=10,sp=120){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=30+Math.random()*sp;fx.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.4+Math.random()*.4,col})}}
function drop(e){if(e.boss){pu.push({x:e.x-20,y:e.y,k:lives<3?'L':'H'});if(bombs<2)pu.push({x:e.x+20,y:e.y,k:'B'});return}
if(Math.random()<[.05,.04,.08,.3,.1,.05,.1][e.type]){const bag='RRRDDSSHHBL';let k=bag[Math.random()*bag.length|0];if(k=='B'&&bombs>=3)k='R';if(k=='L'&&lives>=3)k='H';pu.push({x:e.x,y:e.y,k})}}
function kill(e){if(e.dead)return;e.dead=1;if(e.boss){nextWave=3.5;if(zone==7&&!won7){won7=true;banner={t:3.5,txt:'¡COMPLETADO!',sub:'Sigue jugando, ya no hay fin'}}sc+=300;boom(e.x,e.y,'#fb923c',70,260);boom(e.x,e.y,'#fde047',40,200);rings.push({x:e.x,y:e.y,r:10,max:200,life:.6});flash=.4}
else{sc+=PTS[e.type];boom(e.x,e.y,['#f43f5e','#facc15','#a5f3fc','#fb923c'][e.type]);boom(e.x,e.y,'#fff',4,60);rings.push({x:e.x,y:e.y,r:4,max:e.r*2,life:.3})}
drop(e);ui();best('nave',sc)}
function bomb(){if(bombs<=0||over||!started)return;bombs--;flash=.5;rings.push({x:ship.x,y:ship.y,r:10,max:560,life:.8});eb=[];
en.forEach(e=>{if(e.y>-20){e.hp-=e.boss?15:6;e.fl=.2;if(e.hp<=0)kill(e)}});en=en.filter(e=>!e.dead);ui()}
function hurt(){if(pw.H>0){pw.H=0;inv=.8;rings.push({x:ship.x,y:ship.y,r:12,max:60,life:.3});return}
lives--;inv=1.8;boom(ship.x,ship.y,'#7dd3fc',20);ui();if(lives<=0){over=true;best('nave',sc);saveGame();saved=loadSave();boom(ship.x,ship.y,'#fff',40,240)}}
function bossAI(e,dt){if(e.y<110){e.y+=60*dt;return}
const rage=e.hp<e.max*.5,k=rage?.65:1;e.x=180+(e.bk==2?120:105)*Math.sin(e.t*(rage?1:.7));e.y=110+12*Math.sin(e.t*1.3);
if(e.bk==0){e.sh-=dt;if(e.sh<=0){e.sh=1.3*k;const a=aimed(e);for(const o of(rage?[-.3,-.15,0,.15,.3]:[-.25,0,.25]))shoot(e,a+o,200)}
e.rg-=dt;if(e.rg<=0){e.rg=3.6*k;for(let i=0;i<14;i++)shoot(e,i/14*TAU+e.t,125,1)}}
else if(e.bk==1){e.sp=(e.sp||0)-dt;if(e.sp<=0){e.sp=.1*k;e.ang=(e.ang||0)+.55;shoot(e,e.ang,150,1);shoot(e,e.ang+Math.PI,150,1);if(rage){shoot(e,e.ang+1.57,150,1);shoot(e,e.ang-1.57,150,1)}}
e.sh-=dt;if(e.sh<=0){e.sh=2.4*k;const a=aimed(e);for(const o of[-.2,0,.2])shoot(e,a+o,210)}}
else{e.sh-=dt;if(e.sh<=0){e.sh=2*k;e.bq=6;e.bt=0}
if(e.bq>0){e.bt-=dt;if(e.bt<=0){e.bt=.09;e.bq--;shoot(e,aimed(e)+(Math.random()-.5)*.2,230)}}
e.rg-=dt;if(e.rg<=0){e.rg=5.5*k;for(let i=0;i<2;i++)spawnQ.push({d:i*.3,e:{x:e.x+(i?30:-30),y:e.y+20,vy:90,type:5}})}}}
function shoot(e,ang,v,spd){eb.push({x:e.x,y:e.y+e.r*.6,vx:Math.sin(ang)*v,vy:Math.cos(ang)*v,big:spd})}
function aimed(e){return Math.atan2(ship.x-e.x,ship.y-e.y)}
function update(dt){time+=dt;oy=(oy+14*dt)%H;nebFade=Math.max(0,nebFade-dt/1.5);if(banner){banner.t-=dt;if(banner.t<=0)banner=null}
ex.forEach(o=>{o.y+=o.v*dt;o.a+=dt;if(th.ex=='ast')o.rt=(o.rt||0)+o.rot*dt;if(th.ex=='snow'||th.ex=='spores')o.x+=Math.sin(o.a*1.5)*14*dt;if(o.y>H+40){Object.assign(o,mkEx(th.ex,false))}});
stars.forEach(s=>{s.y+=[18,40,80][s.l]*(th.ex=='warp'?5:1)*dt;if(s.y>H){s.y=0;s.x=Math.random()*W}});
planet.y+=18*dt;if(planet.y>H+planet.r*2)newPlanet();
flash=Math.max(0,flash-dt);warn=Math.max(0,warn-dt);
fx.forEach(f=>{f.x+=f.vx*dt;f.y+=f.vy*dt;f.life-=dt});fx=fx.filter(f=>f.life>0);
rings.forEach(r=>{r.life-=dt;r.r+=(r.max-r.r)*Math.min(1,dt*7)});rings=rings.filter(r=>r.life>0);
if(!started||over)return;
if(keyd.l)ship.x-=260*dt;if(keyd.r)ship.x+=260*dt;ship.x=Math.max(20,Math.min(W-20,ship.x));if(keyd.u)ship.y-=260*dt;if(keyd.d)ship.y+=260*dt;ship.y=Math.max(YMIN,Math.min(YMAX,ship.y));
inv=Math.max(0,inv-dt);for(const k in pw)pw[k]=Math.max(0,pw[k]-dt);
fireT-=dt;if(fireT<=0){fireT=pw.R>0?.075:.15;const d=pw.D>0?2:1;
if(pw.S>0){bul.push({x:ship.x,y:ship.y-20,vx:0,d},{x:ship.x-8,y:ship.y-14,vx:-110,d},{x:ship.x+8,y:ship.y-14,vx:110,d})}
else bul.push({x:ship.x-9,y:ship.y-18,vx:0,d},{x:ship.x+9,y:ship.y-18,vx:0,d})}
bul.forEach(q=>{q.y-=540*dt;q.x+=q.vx*dt});bul=bul.filter(q=>q.y>-14&&q.x>-10&&q.x<W+10);
if(!en.length&&!spawnQ.length){nextWave-=dt;if(nextWave<=0){spawnWave();nextWave=.8}}
spawnQ.forEach(q=>q.d-=dt);spawnQ=spawnQ.filter(q=>{if(q.d<=0){en.push(mkEnemy(q.e));return false}return true});
en.forEach(e=>{e.t+=dt;e.fl=Math.max(0,e.fl-dt);
if(e.boss){bossAI(e,dt);return}
if(e.sway)e.x+=Math.sin(e.t*2+e.ph)*30*dt;if(e.sine)e.x=180+110*Math.sin(e.t*2.2);
e.x+=e.vx*dt;e.y+=e.vy*dt;
if(e.type==5){if(!e.dive&&e.t>1&&e.y>30){e.dive=1;const a=aimed(e);e.vx=Math.sin(a)*290;e.vy=Math.cos(a)*290}}
else if(e.type!=1){const v=150+lvl*10;
if(e.bq>0){e.bt-=dt;if(e.bt<=0){e.bt=.09;e.bq--;shoot(e,aimed(e)+(Math.random()-.5)*.14,v+40)}}
e.sh-=dt;if(e.sh<=0&&e.y>0&&e.y<ship.y-130){e.sh=Math.max(.9,2.1-lvl*.12)+Math.random()*1.5;const a=aimed(e);
if(e.type==3)for(const o of[-.3,0,.3])shoot(e,a+o,v);
else if(e.type==2){shoot(e,a-.07,v);shoot(e,a+.07,v)}
else if(e.type==4){e.bq=4;e.bt=0}
else if(e.type==6){e.rot=(e.rot||0)+.4;for(let i=0;i<6;i++)shoot(e,i/6*TAU+e.rot,v-40,1)}
else shoot(e,a,v)}}
});
en=en.filter(e=>e.boss||(e.y<H+40&&e.x>-60&&e.x<W+60));
eb.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt});eb=eb.filter(q=>q.y<H+10&&q.y>-10&&q.x>-10&&q.x<W+10);
bul.forEach(q=>en.forEach(e=>{if(!q.dead&&Math.abs(q.x-e.x)<e.r&&Math.abs(q.y-e.y)<e.r*.9){q.dead=1;e.hp-=q.d;e.fl=.08;if(e.hp<=0)kill(e);else boom(q.x,q.y,'#fff',2,50)}}));
bul=bul.filter(q=>!q.dead);en=en.filter(e=>!e.dead);
pu.forEach(p=>{p.y+=70*dt;p.x+=Math.sin(time*3+p.y*.05)*14*dt;if(Math.hypot(p.x-ship.x,p.y-ship.y)<26){p.got=1;
if(p.k=='B')bombs=Math.min(5,bombs+1);else if(p.k=='L')lives=Math.min(5,lives+1);else pw[p.k]=8;boom(p.x,p.y,PU[p.k][0],12,90);ui()}});
pu=pu.filter(p=>!p.got&&p.y<H+20);
if(inv<=0){const hb=eb.findIndex(q=>Math.hypot(q.x-ship.x,q.y-ship.y)<(q.big?10:9)),he=en.findIndex(e=>Math.hypot(e.x-ship.x,e.y-ship.y)<e.r*.8+8);
if(hb>=0||he>=0){if(hb>=0)eb.splice(hb,1);else if(!en[he].boss){kill(en[he]);en=en.filter(e=>!e.dead)}hurt()}}}
// ---- dibujo
function glow(col,b){x.shadowColor=col;x.shadowBlur=b}
function drawShip(px,py){const f=8+Math.random()*9;x.save();x.translate(px,py);
let g=x.createLinearGradient(0,14,0,14+f+8);g.addColorStop(0,'#fde047');g.addColorStop(1,'#f9731600');x.fillStyle=g;for(const o of[-6,6]){x.beginPath();x.moveTo(o-4,14);x.lineTo(o,14+f+6);x.lineTo(o+4,14);x.fill()}
g=x.createLinearGradient(-22,0,22,0);g.addColorStop(0,'#0369a1');g.addColorStop(.5,'#7dd3fc');g.addColorStop(1,'#0369a1');x.fillStyle=g;
x.beginPath();x.moveTo(0,-24);x.lineTo(8,-4);x.lineTo(22,12);x.lineTo(22,18);x.lineTo(9,12);x.lineTo(6,16);x.lineTo(-6,16);x.lineTo(-9,12);x.lineTo(-22,18);x.lineTo(-22,12);x.lineTo(-8,-4);x.closePath();x.fill();
x.fillStyle='#0c4a6e';x.fillRect(-22,12,3,6);x.fillRect(19,12,3,6);x.fillStyle='#ef4444';x.fillRect(-20,3,2,9);x.fillRect(18,3,2,9);
g=x.createLinearGradient(0,-14,0,4);g.addColorStop(0,'#f0f9ff');g.addColorStop(1,'#0ea5e9');x.fillStyle=g;x.beginPath();x.ellipse(0,-4,4.5,10,0,0,TAU);x.fill();
x.restore();
if(pw.H>0){x.strokeStyle=`rgba(96,165,250,${.5+.3*Math.sin(time*8)})`;x.lineWidth=2.5;glow('#60a5fa',12);x.beginPath();x.arc(px,py,30,0,TAU);x.stroke();x.shadowBlur=0}}
function drawEn(e){x.save();x.translate(e.x,e.y);const w=Math.sin(time*8+e.ph);let g;
if(e.boss){const rage=e.hp<e.max*.5;if(rage)x.translate(Math.sin(time*40)*1.2,0);const p=1+Math.sin(time*3)*.03;x.scale(p,p);
if(e.bk==0){for(const o of[-1,1]){g=x.createLinearGradient(0,-10,0,-44);g.addColorStop(0,'#fb923cdd');g.addColorStop(1,'#0000');x.fillStyle=g;x.beginPath();x.moveTo(o*26-7,-34);x.lineTo(o*26,-56-Math.abs(w)*10);x.lineTo(o*26+7,-34);x.fill()}
g=x.createLinearGradient(0,-46,0,48);g.addColorStop(0,'#9ca3af');g.addColorStop(.5,'#4b5563');g.addColorStop(1,'#1f2937');x.fillStyle=g;
x.beginPath();x.moveTo(0,50);x.lineTo(22,34);x.lineTo(40,40);x.lineTo(62,18);x.lineTo(56,-14);x.lineTo(36,-34);x.lineTo(16,-42);x.lineTo(-16,-42);x.lineTo(-36,-34);x.lineTo(-56,-14);x.lineTo(-62,18);x.lineTo(-40,40);x.lineTo(-22,34);x.closePath();x.fill();x.strokeStyle='#111827';x.lineWidth=3;x.stroke();
x.fillStyle='#b91c1c';x.fillRect(-60,-2,24,8);x.fillRect(36,-2,24,8);x.fillRect(-4,-40,8,24);
x.strokeStyle='#37415188';x.lineWidth=1.5;x.beginPath();x.moveTo(-30,-30);x.lineTo(-30,36);x.moveTo(30,-30);x.lineTo(30,36);x.moveTo(-50,10);x.lineTo(50,10);x.stroke();
x.fillStyle='#6b7280';for(const o of[-46,46])for(const y of[-6,14]){x.beginPath();x.arc(o,y,3,0,TAU);x.fill()}
for(const o of[-1,1]){x.fillStyle='#111827';x.fillRect(o*34-6,14,12,30);x.fillStyle='#f87171';x.fillRect(o*34-3,40,6,6)}
x.strokeStyle='#fb923c';x.lineWidth=3;glow('#f97316',10);x.beginPath();x.arc(0,0,19+w,0,TAU);x.stroke();x.shadowBlur=0;
g=x.createRadialGradient(0,0,2,0,0,16);g.addColorStop(0,'#fff7ed');g.addColorStop(.5,'#fb923c');g.addColorStop(1,'#7f1d1d');x.fillStyle=g;glow('#f97316',14+w*5);x.beginPath();x.arc(0,0,14,0,TAU);x.fill();x.shadowBlur=0}
else if(e.bk==1){x.save();x.rotate(time*.8);x.strokeStyle='#a78bfa';x.lineWidth=3;x.setLineDash([10,8]);x.beginPath();x.arc(0,0,56,0,TAU);x.stroke();x.setLineDash([]);x.restore();
g=x.createLinearGradient(0,-10,0,24);g.addColorStop(0,'#6366f1');g.addColorStop(1,'#1e1b4b');x.fillStyle=g;x.beginPath();x.ellipse(0,6,54,22,0,0,TAU);x.fill();x.strokeStyle='#312e81';x.lineWidth=3;x.stroke();
for(let i=0;i<12;i++){const a=time*2+i*TAU/12,px=Math.cos(a)*44;x.fillStyle=Math.sin(a)>0?(i%2?'#fde047':'#67e8f9'):'#312e81';x.beginPath();x.arc(px,6+Math.sin(a)*10,3.2,0,TAU);x.fill()}
g=x.createRadialGradient(0,-12,2,0,-8,30);g.addColorStop(0,'#f5f3ffcc');g.addColorStop(.6,'#7c3aed88');g.addColorStop(1,'#4c1d95aa');x.fillStyle=g;x.beginPath();x.arc(0,-4,28,Math.PI,0);x.fill();x.strokeStyle='#c4b5fd';x.lineWidth=2;x.stroke();
x.fillStyle='#4ade80';glow('#4ade80',12);x.beginPath();x.ellipse(0,-12,8,11,0,0,TAU);x.fill();x.shadowBlur=0;x.fillStyle='#052e16';x.beginPath();x.ellipse(-3,-14,1.8,2.6,0,0,TAU);x.ellipse(3,-14,1.8,2.6,0,0,TAU);x.fill();
for(const o of[-30,-15,0,15,30]){x.fillStyle='#ddd6fe';glow('#a78bfa',8);x.beginPath();x.arc(o,26+Math.abs(w)*2,3,0,TAU);x.fill()}x.shadowBlur=0}
else{x.fillStyle='#16653455';for(const o of[-1,1]){x.beginPath();x.moveTo(o*14,-20);x.quadraticCurveTo(o*70,-40+w*10,o*64,10);x.quadraticCurveTo(o*40,0,o*14,0);x.fill();x.strokeStyle='#4ade80aa';x.lineWidth=1.5;x.stroke()}
g=x.createLinearGradient(0,-40,0,46);g.addColorStop(0,'#4d7c0f');g.addColorStop(1,'#14532d');x.fillStyle=g;x.beginPath();x.ellipse(0,-18,26,20,0,0,TAU);x.fill();x.beginPath();x.ellipse(0,12,22,22,0,0,TAU);x.fill();x.beginPath();x.ellipse(0,38,13,13,0,0,TAU);x.fill();
x.strokeStyle='#365314';x.lineWidth=2;for(const y of[-2,26])for(const o of[-1,1]){x.beginPath();x.moveTo(o*8,y);x.lineTo(o*(28+w*4),y+8);x.stroke()}
x.fillStyle='#fde047';glow('#facc15',10);for(const[ex,ey,er] of[[-12,-22,6],[12,-22,6],[-5,-32,3.5],[5,-32,3.5]]){x.beginPath();x.arc(ex,ey,er,0,TAU);x.fill()}x.shadowBlur=0;x.fillStyle='#1a2e05';for(const o of[-12,12]){x.beginPath();x.ellipse(o,-21,2,4,0,0,TAU);x.fill()}
x.strokeStyle='#d9f99d';x.lineWidth=4;x.lineCap='round';for(const o of[-1,1]){x.beginPath();x.moveTo(o*10,-2);x.quadraticCurveTo(o*(26+w*4),12,o*(10-w*3),26);x.stroke()}x.lineCap='butt'}
if(rage){x.fillStyle='rgba(239,68,68,'+(.18+.12*Math.sin(time*10))+')';x.beginPath();x.arc(0,0,e.r+10,0,TAU);x.fill()}}
else if(e.type==0){x.strokeStyle='#be185d';x.lineWidth=3;for(const o of[-1,1]){x.beginPath();x.moveTo(o*10,6);x.lineTo(o*(18+w*3),14);x.lineTo(o*(20+w*3),20);x.stroke();x.beginPath();x.moveTo(o*6,-10);x.lineTo(o*10,-20);x.stroke();x.fillStyle='#fda4af';x.beginPath();x.arc(o*10,-21,2.5,0,TAU);x.fill()}
g=x.createRadialGradient(-4,-6,2,0,0,18);g.addColorStop(0,'#fb7185');g.addColorStop(1,'#9d174d');x.fillStyle=g;x.beginPath();x.ellipse(0,0,17,14,0,0,TAU);x.fill();
x.fillStyle='#fef08a';glow('#fde047',6);for(const o of[-1,1]){x.beginPath();x.ellipse(o*6,-2,4,5.5,0,0,TAU);x.fill()}x.shadowBlur=0;x.fillStyle='#111';for(const o of[-1,1]){x.beginPath();x.arc(o*6,-1,2,0,TAU);x.fill()}
x.strokeStyle='#4c0519';x.lineWidth=2;x.beginPath();x.arc(0,7,5,.2,Math.PI-.2);x.stroke()}
else if(e.type==1){g=x.createLinearGradient(0,-16,0,16);g.addColorStop(0,'#fbbf24');g.addColorStop(1,'#b45309');x.fillStyle=g;x.beginPath();x.moveTo(0,17);x.lineTo(15,-8);x.lineTo(7,-12);x.lineTo(0,-4);x.lineTo(-7,-12);x.lineTo(-15,-8);x.closePath();x.fill();
x.fillStyle='#92400e';x.fillRect(-15,-12,4,10);x.fillRect(11,-12,4,10);
x.fillStyle='#fffbeb';glow('#f59e0b',10);x.beginPath();x.arc(0,0,4+w,0,TAU);x.fill();x.shadowBlur=0;
g=x.createLinearGradient(0,-12,0,-26);g.addColorStop(0,'#fbbf24aa');g.addColorStop(1,'#fbbf2400');x.fillStyle=g;x.beginPath();x.moveTo(-5,-12);x.lineTo(0,-26-Math.abs(w)*6);x.lineTo(5,-12);x.fill()}
else if(e.type==4){g=x.createLinearGradient(0,-16,0,16);g.addColorStop(0,'#67e8f9');g.addColorStop(1,'#0e7490');x.fillStyle=g;x.beginPath();x.moveTo(-18,-12);x.lineTo(18,-12);x.lineTo(12,8);x.lineTo(-12,8);x.closePath();x.fill();x.fillStyle='#164e63';for(const o of[-9,0,9])x.fillRect(o-2.5,6,5,12);x.fillStyle='#ecfeff';glow('#22d3ee',10);x.beginPath();x.arc(0,-3,5+w*.8,0,TAU);x.fill();x.shadowBlur=0;x.strokeStyle='#083344';x.lineWidth=2;x.strokeRect(-18,-12,36,20)}
else if(e.type==5){x.rotate(e.dive?Math.atan2(-e.vx,e.vy):0);g=x.createLinearGradient(0,-14,0,18);g.addColorStop(0,'#c084fc');g.addColorStop(1,'#581c87');x.fillStyle=g;x.beginPath();x.moveTo(0,19);x.lineTo(9,-2);x.lineTo(13,-12);x.lineTo(3,-8);x.lineTo(-3,-8);x.lineTo(-13,-12);x.lineTo(-9,-2);x.closePath();x.fill();
x.fillStyle='#ef4444';glow('#ef4444',8);x.beginPath();x.arc(0,3,3.5,0,TAU);x.fill();x.shadowBlur=0;g=x.createLinearGradient(0,-8,0,-30);g.addColorStop(0,e.dive?'#f97316cc':'#c084fc66');g.addColorStop(1,'#0000');x.fillStyle=g;x.beginPath();x.moveTo(-4,-8);x.lineTo(0,-30-Math.abs(w)*8);x.lineTo(4,-8);x.fill()}
else if(e.type==6){x.rotate(time*1.5);g=x.createRadialGradient(0,0,2,0,0,20);g.addColorStop(0,'#fed7aa');g.addColorStop(1,'#c2410c');x.fillStyle=g;x.beginPath();x.arc(0,0,14,0,TAU);x.fill();for(let i=0;i<6;i++){const a=i*TAU/6;x.fillStyle='#fbbf24';x.beginPath();x.arc(Math.cos(a)*19,Math.sin(a)*19,4,0,TAU);x.fill();x.strokeStyle='#9a3412';x.lineWidth=2;x.beginPath();x.moveTo(Math.cos(a)*14,Math.sin(a)*14);x.lineTo(Math.cos(a)*17,Math.sin(a)*17);x.stroke()}x.fillStyle='#450a0a';x.beginPath();x.arc(0,0,6,0,TAU);x.fill();x.fillStyle='#fef08a';x.beginPath();x.arc(0,0,2.5,0,TAU);x.fill()}
else if(e.type==2){g=x.createRadialGradient(0,-8,1,0,-6,12);g.addColorStop(0,'#ecfeff');g.addColorStop(1,'#0891b244');x.fillStyle=g;x.beginPath();x.arc(0,-3,10,Math.PI,0);x.fill();
g=x.createLinearGradient(0,0,0,12);g.addColorStop(0,'#94a3b8');g.addColorStop(1,'#334155');x.fillStyle=g;x.beginPath();x.ellipse(0,3,21,8,0,0,TAU);x.fill();
for(let i=0;i<5;i++){const a=time*4+i*1.26,px=Math.cos(a)*16;x.fillStyle=Math.sin(a)>0?'#fde047':'#a16207';x.beginPath();x.arc(px,4+Math.sin(a)*2,2.2,0,TAU);x.fill()}
x.fillStyle='#4ade80';x.beginPath();x.arc(0,-4,3.5,0,TAU);x.fill()}
else{g=x.createLinearGradient(0,-24,0,24);g.addColorStop(0,'#9ca3af');g.addColorStop(1,'#374151');x.fillStyle=g;x.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+TAU/12;x.lineTo(Math.cos(a)*24,Math.sin(a)*21)}x.closePath();x.fill();
x.strokeStyle='#111827';x.lineWidth=3;x.stroke();x.fillStyle='#1f2937';for(const o of[-1,1])x.fillRect(o*20-4,-2,8,22);x.fillStyle='#6b7280';for(const o of[-1,1])x.fillRect(o*20-2,18,4,5);
g=x.createRadialGradient(0,0,1,0,0,11);g.addColorStop(0,'#fff');g.addColorStop(.4,'#ef4444');g.addColorStop(1,'#7f1d1d');x.fillStyle=g;glow('#ef4444',10+w*4);x.beginPath();x.arc(0,0,9,0,TAU);x.fill();x.shadowBlur=0}
if(e.fl>0){x.fillStyle='#ffffff99';x.beginPath();x.arc(0,0,e.r,0,TAU);x.fill()}
x.restore();
if(!e.boss&&e.type>=2&&e.hp<(HP[e.type]+(lvl>=5?1:0))){const m=HP[e.type]+(lvl>=5?1:0);x.fillStyle='#0008';x.fillRect(e.x-14,e.y-e.r-8,28,4);x.fillStyle='#4ade80';x.fillRect(e.x-14,e.y-e.r-8,28*e.hp/m,4)}}
function drawEx0(){
if(th.ex=='sun'){const g=x.createRadialGradient(180,-40,10,180,-40,380);g.addColorStop(0,'#fff7ed');g.addColorStop(.12,'#fdba74');g.addColorStop(.4,'#ea580c66');g.addColorStop(1,'#0000');x.fillStyle=g;x.globalAlpha=.75+.1*Math.sin(time*1.5);x.fillRect(0,0,W,H);x.globalAlpha=1}
if(th.ex=='hole'){const cx=250,cy=170;let g=x.createRadialGradient(cx,cy,10,cx,cy,120);g.addColorStop(0,'#000');g.addColorStop(.35,'#a21caf99');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(cx-120,cy-120,240,240);
x.save();x.translate(cx,cy);x.rotate(-.35);for(let i=0;i<4;i++){x.strokeStyle=['#f0abfc','#fb923c','#c026d3','#fde68a'][i]+'88';x.lineWidth=3-i*.4;x.beginPath();x.ellipse(0,0,46+i*14,12+i*4,0,time*(.5+i*.2),time*(.5+i*.2)+4.6);x.stroke()}x.restore();
x.fillStyle='#000';x.beginPath();x.arc(cx,cy,30,0,TAU);x.fill()}}
function drawEx1(){
if(th.ex=='ast')ex.forEach(o=>{x.save();x.translate(o.x,o.y);x.rotate(o.rt||0);x.globalAlpha=.55;const g=x.createLinearGradient(-o.r,-o.r,o.r,o.r);g.addColorStop(0,'#a8a29e');g.addColorStop(1,'#44403c');x.fillStyle=g;x.beginPath();o.pts.forEach((p,i)=>{const a=i/o.pts.length*TAU;x.lineTo(Math.cos(a)*o.r*p,Math.sin(a)*o.r*p)});x.closePath();x.fill();x.restore()});
else if(th.ex=='snow'){x.fillStyle='#fff';x.globalAlpha=.55;ex.forEach(o=>{x.beginPath();x.arc(o.x,o.y,o.r,0,TAU);x.fill()})}
else if(th.ex=='sun'){x.fillStyle='#fdba74';x.globalAlpha=.7;ex.forEach(o=>{x.fillRect(o.x,o.y,o.r,o.r*3)})}
else if(th.ex=='spores'){ex.forEach(o=>{const g=x.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r*2.5);g.addColorStop(0,'#bef264aa');g.addColorStop(1,'#bef26400');x.fillStyle=g;x.beginPath();x.arc(o.x,o.y,o.r*2.5,0,TAU);x.fill()})}
x.globalAlpha=1}
function draw(){x.shadowBlur=0;if(nebFade>0&&nebPrev){x.drawImage(nebPrev,0,oy-H);x.drawImage(nebPrev,0,oy);x.globalAlpha=1-nebFade}x.drawImage(neb,0,oy-H);x.drawImage(neb,0,oy);x.globalAlpha=1;drawEx0();
// planeta
{const p=planet,g=x.createRadialGradient(p.x-p.r*.4,p.y-p.r*.4,p.r*.1,p.x,p.y,p.r);g.addColorStop(0,p.col);g.addColorStop(1,'#020617');x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.r,0,TAU);x.fill();
if(p.ring){x.strokeStyle=p.col+'88';x.lineWidth=4;x.beginPath();x.ellipse(p.x,p.y,p.r*1.6,p.r*.35,-.35,0,TAU);x.stroke()}}
stars.forEach(s=>{x.globalAlpha=Math.min(1,(.35+.25*Math.sin(time*2+s.tw))*(s.l==2?1.4:1));x.fillStyle=th.star;const z=[1,1.4,2][s.l],w=th.ex=='warp'?z*[4,7,14][s.l]:(s.l==2?z*3:z);x.fillRect(s.x,s.y,z,w)});x.globalAlpha=1;drawEx1();
pu.forEach(p=>{const[col,ch]=PU[p.k];glow(col,14);x.fillStyle=col;x.beginPath();x.arc(p.x,p.y,12,0,TAU);x.fill();x.shadowBlur=0;x.strokeStyle='#fff';x.lineWidth=2;x.stroke();x.fillStyle='#fff';x.font='bold 14px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,p.x,p.y+1)});
x.globalCompositeOperation='lighter';
bul.forEach(q=>{const big=q.d>1;glow(big?'#f97316':'#fde047',8);x.fillStyle=big?'#fb923c':'#fde047';x.fillRect(q.x-(big?3:1.5),q.y-9,big?6:3,15)});x.shadowBlur=0;
eb.forEach(q=>{glow('#f472b6',10);x.fillStyle='#fb7185';x.beginPath();x.arc(q.x,q.y,q.big?4:5,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(q.x,q.y,2,0,TAU);x.fill()});x.shadowBlur=0;
x.globalCompositeOperation='source-over';
en.forEach(drawEn);
if(!over&&(inv<=0||Math.floor(inv*12)%2))drawShip(ship.x,ship.y);
x.globalCompositeOperation='lighter';
fx.forEach(f=>{x.globalAlpha=Math.max(0,Math.min(1,f.life*2));x.fillStyle=f.col;x.fillRect(f.x-2,f.y-2,4,4)});x.globalAlpha=1;
rings.forEach(r=>{x.globalAlpha=Math.max(0,r.life*1.6);x.strokeStyle='#bae6fd';x.lineWidth=4;x.beginPath();x.arc(r.x,r.y,r.r,0,TAU);x.stroke()});x.globalAlpha=1;
x.globalCompositeOperation='source-over';
if(flash>0){x.fillStyle=`rgba(255,255,255,${flash})`;x.fillRect(0,0,W,H)}
// HUD en el canvas
x.textAlign='left';x.textBaseline='middle';let hy=620;for(const k in pw){if(pw[k]>0){const col=PU[k][0];x.fillStyle='#0008';x.fillRect(8,hy-9,66,18);x.fillStyle=col;x.fillRect(10,hy-7,62*pw[k]/8,14);x.fillStyle='#fff';x.font='bold 11px system-ui';x.fillText(PU[k][1],14,hy+1);hy-=22}}
const bs=en.find(e=>e.boss);if(bs){x.fillStyle='#0009';x.fillRect(60,8,240,10);x.fillStyle='#ef4444';x.fillRect(61,9,238*Math.max(0,bs.hp)/bs.max,8)}
x.textAlign='center';
if(warn>0&&Math.floor(warn*4)%2){x.fillStyle='#ef4444';x.font='bold 34px system-ui';x.fillText('¡JEFE!',180,260)}
if(banner){const a=Math.min(1,banner.t,(banner.t0=banner.t0||banner.t)-banner.t<.4?(banner.t0-banner.t)*2.5:1);x.globalAlpha=Math.max(0,Math.min(1,a));x.fillStyle='#fff';x.font='bold 38px system-ui';x.fillText(banner.txt,180,210);x.font='18px system-ui';x.fillStyle='#bae6fd';x.fillText(banner.sub,180,244);x.globalAlpha=1}
if(started&&!over){x.textAlign='left';x.fillStyle='#ffffffaa';x.font='bold 12px system-ui';x.fillText('ZONA '+zone,8,14);x.textAlign='center'}
const btn=(t,y,p)=>{x.fillStyle=p?'#7c5cff':'#334155';x.beginPath();x.roundRect(40,y,280,46,12);x.fill();x.fillStyle='#fff';x.font='bold 17px system-ui';x.fillText(t,180,y+24)};
if(!started){x.fillStyle='#000c';x.fillRect(0,200,W,260);x.fillStyle='#fff';x.font='bold 22px system-ui';x.fillText('NAVE',180,235);
if(saved){btn('Continuar · Zona '+saved.s+' · '+saved.sc+' pts',270,true);btn('Nueva partida',330,false);x.font='13px system-ui';x.fillStyle='#bae6fd';x.fillText('Doble toque rápido = bomba 💣',180,410)}
else{x.font='bold 18px system-ui';x.fillText('Toca y arrastra para jugar',180,285);x.font='15px system-ui';x.fillStyle='#bae6fd';x.fillText('Doble toque rápido = bomba 💣',180,325);x.fillText('Recoge cápsulas: R D S H B ♥',180,351);x.fillText('7 zonas, 7 jefes',180,377)}}
if(over){x.fillStyle='#000b';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='28px system-ui';x.fillText(sc+' puntos',180,270);x.font='16px system-ui';x.fillStyle='#bae6fd';x.fillText('Zona '+zone+' · oleada '+wave,180,302);
if(canAgain()){btn('Continuar · Zona '+zone,340,true);btn('Nueva partida',400,false)}}}
function frame(t){const dt=Math.min(.05,((t-last)||16)/1000);last=t;update(dt);draw();requestAnimationFrame(frame)}
let ref=null,dn=null,lastTap=0;
function menuTap(e){if(over&&!canAgain())return;const q=c.getBoundingClientRect(),cx=(e.clientX-q.left)/q.width*W,cy=(e.clientY-q.top)/q.height*H;
const hit=y=>cx>40&&cx<320&&cy>y&&cy<y+46;let go=null;
if(over){if(hit(340))go=[zone,sc];else if(hit(400))go=[1,0]}
else if(saved){if(hit(270))go=[saved.s,saved.sc];else if(hit(330))go=[1,0]}
else go=[1,0];
if(go){reset(go[0],go[1]);started=true;ref={px:e.clientX,sx:ship.x,py:e.clientY,sy:ship.y};dn={t:performance.now(),x:e.clientX,y:e.clientY,m:true}}}
document.body.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;if(!started||over){menuTap(e);return}
const now=performance.now();if(now-lastTap<300){bomb();lastTap=0}dn={t:now,x:e.clientX,y:e.clientY,m:false};ref={px:e.clientX,sx:ship.x,py:e.clientY,sy:ship.y}});
document.body.addEventListener('pointermove',e=>{if(!ref||over)return;if(dn&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)>12)dn.m=true;const k=W/c.getBoundingClientRect().width;ship.x=Math.max(20,Math.min(W-20,ref.sx+(e.clientX-ref.px)*k));ship.y=Math.max(YMIN,Math.min(YMAX,ref.sy+(e.clientY-ref.py)*k*1.3))});
document.body.addEventListener('pointerup',()=>{const now=performance.now();lastTap=dn&&!dn.m&&now-dn.t<220?now:0;ref=null;dn=null});
document.body.addEventListener('pointercancel',()=>{ref=null;dn=null});
addEventListener('keydown',e=>{if(e.key=='ArrowLeft')keyd.l=1;if(e.key=='ArrowRight')keyd.r=1;if(e.key=='ArrowUp')keyd.u=1;if(e.key=='ArrowDown')keyd.d=1;if(e.key==' ')bomb();if(!started&&!saved){reset();started=true}});addEventListener('keyup',e=>{if(e.key=='ArrowLeft')keyd.l=0;if(e.key=='ArrowRight')keyd.r=0;if(e.key=='ArrowUp')keyd.u=0;if(e.key=='ArrowDown')keyd.d=0});
reset();saved=loadSave();requestAnimationFrame(frame);
