const c=document.getElementById('c'),x=c.getContext('2d');
let rd,sc,ph,px,py,tx,ty,R,t,over,fx;
function newRound(){R=[110,92,78,66,56,46,38,30][rd];tx=R+20+Math.random()*(320-2*R);ty=R+80+Math.random()*(480-2*R);ph=0;t=0}
function reset(){rd=0;sc=0;over=false;fx=null;newRound();ui()}
function ui(){s.textContent=sc;l.textContent=rd+1>8?8:rd+1;b.textContent=best('diana')}
function sp(){return .035+rd*.007}
function pos(){return Math.sin(t*sp())}
function tap(){if(over){if(canAgain())reset();return}
if(ph==0){px=180+pos()*165;ph=1;t=0}
else if(ph==1){py=320+pos()*300;const d=Math.hypot(px-tx,py-ty),p=Math.max(0,Math.round(10*(1-d/R)));sc+=p;fx={p,n:40,x:px,y:py};best('diana',sc);rd++;ph=2;ui();
setTimeout(()=>{if(rd>=8){over=true}else newRound();ui()},900)}}
function draw(){t++;x.fillStyle='#0a0d1a';x.fillRect(0,0,360,640);
for(let i=0;i<4;i++){x.fillStyle=['#7f1d1d','#e8eaf6','#ef4444','#facc15'][i];x.beginPath();x.arc(tx,ty,R*(1-i*.25),0,7);x.fill()}
x.strokeStyle='#4ade80';x.lineWidth=2;
if(ph==0){x.beginPath();x.moveTo(180+pos()*165,0);x.lineTo(180+pos()*165,640);x.stroke()}
else if(ph==1){x.beginPath();x.moveTo(px,0);x.lineTo(px,640);x.moveTo(0,320+pos()*300);x.lineTo(360,320+pos()*300);x.stroke()}
else{x.fillStyle='#fff';x.beginPath();x.arc(px,py,6,0,7);x.fill()}
if(fx&&fx.n-->0){x.fillStyle='#facc15';x.font='bold 34px system-ui';x.textAlign='center';x.fillText('+'+fx.p,fx.x,fx.y-20-(40-fx.n))}
if(over){x.fillStyle='#000a';x.fillRect(0,0,360,640);x.fillStyle='#fff';x.font='28px system-ui';x.textAlign='center';x.fillText(sc+' / 80 puntos',180,300);x.font='18px system-ui';x.fillText('Toca para jugar',180,340)}
requestAnimationFrame(draw)}
document.body.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))tap()});
addEventListener('keydown',e=>{if(e.key==' ')tap()});reset();draw();
