const c=document.getElementById('c'),x=c.getContext('2d'),N=18,S=20;let sn,d,nd,f,sc,run,t;
function reset(){sn=[{x:9,y:9},{x:8,y:9},{x:7,y:9}];d=nd='right';sc=0;place();run=true;clearInterval(t);t=setInterval(step,120);draw()}
function place(){do{f={x:Math.random()*N|0,y:Math.random()*N|0}}while(sn.some(p=>p.x==f.x&&p.y==f.y))}
const O={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},OP={left:'right',right:'left',up:'down',down:'up'};
function turn(k){if(!run){if(canAgain())reset();return}if(k!=OP[d])nd=k}
function step(){d=nd;const h={x:sn[0].x+O[d][0],y:sn[0].y+O[d][1]};
if(h.x<0||h.y<0||h.x>=N||h.y>=N||sn.some(p=>p.x==h.x&&p.y==h.y)){run=false;clearInterval(t);best('snake',sc);draw();return}
sn.unshift(h);if(h.x==f.x&&h.y==f.y){sc++;place()}else sn.pop();draw()}
function draw(){x.fillStyle='#0a0d1a';x.fillRect(0,0,360,360);x.fillStyle='#ff5c7c';x.fillRect(f.x*S+2,f.y*S+2,S-4,S-4);
sn.forEach((p,i)=>{x.fillStyle=i?'#4ade80':'#86efac';x.fillRect(p.x*S+1,p.y*S+1,S-2,S-2)});
s.textContent=sc;b.textContent=best('snake');if(!run){x.fillStyle='#000a';x.fillRect(0,0,360,360);x.fillStyle='#fff';x.font='24px system-ui';x.textAlign='center';x.fillText('Fin · toca para jugar',180,180)}}
keys(turn);let a=null;document.body.addEventListener('pointerdown',e=>{a={x:e.clientX,y:e.clientY}});
document.body.addEventListener('pointermove',e=>{if(!a)return;const dx=e.clientX-a.x,dy=e.clientY-a.y;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
turn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));a={x:e.clientX,y:e.clientY}});
['pointerup','pointercancel'].forEach(t=>document.body.addEventListener(t,()=>a=null));document.body.addEventListener('click',()=>{if(!run&&canAgain())reset()});reset();
