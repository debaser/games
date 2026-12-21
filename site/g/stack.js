const c=document.getElementById('c'),x=c.getContext('2d'),H=30;
let bl,cur,dir,sc,over,cam;
function reset(){bl=[{x:80,w:200}];sc=0;over=false;cam=0;nxt();ui()}
function ui(){s.textContent=sc;b.textContent=best('stack')}
function nxt(){const t=bl[bl.length-1];cur={x:0,w:t.w};dir=1}
function drop(){if(over){if(canAgain())reset();return}const t=bl[bl.length-1];let l=Math.max(cur.x,t.x),r=Math.min(cur.x+cur.w,t.x+t.w);
if(r-l<=0){over=true;best('stack',sc);return}
if(Math.abs(cur.x-t.x)<5){l=t.x;r=t.x+t.w}
bl.push({x:l,w:r-l});sc++;best('stack',sc);ui();nxt()}
function draw(){const sp=2.5+Math.min(sc,40)*.12;if(!over){cur.x+=dir*sp;if(cur.x<0){cur.x=0;dir=1}if(cur.x+cur.w>360){cur.x=360-cur.w;dir=-1}}
const target=Math.max(0,(bl.length-8)*H);cam+=(target-cam)*.1;
x.fillStyle='#0a0d1a';x.fillRect(0,0,360,640);
const Y=i=>560-(i+1)*H+cam;
bl.forEach((k,i)=>{x.fillStyle=`hsl(${(i*22)%360} 70% 55%)`;x.fillRect(k.x,Y(i),k.w,H-2)});
if(!over){x.fillStyle=`hsl(${(bl.length*22)%360} 70% 55%)`;x.fillRect(cur.x,Y(bl.length),cur.w,H-2)}
if(over){x.fillStyle='#000a';x.fillRect(0,0,360,640);x.fillStyle='#fff';x.font='28px system-ui';x.textAlign='center';x.fillText(sc+' pisos',180,300);x.font='18px system-ui';x.fillText('Toca para jugar',180,340)}
requestAnimationFrame(draw)}
document.body.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))drop()});
addEventListener('keydown',e=>{if(e.key==' ')drop()});reset();draw();
