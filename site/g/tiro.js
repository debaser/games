const c=document.getElementById('c'),x=c.getContext('2d'),GAP=[170,146,124,104,88,74,62,50],WY=300,WH=26;
let st,sc,lives,run,bu,tt,fx,over;
function reset(){st=0;sc=0;lives=3;over=false;bu=null;tt=0;fx=null;ui()}
function gw(){return GAP[Math.min(st,7)]}
function gx(){const w=gw();return 180+(180-w/2-8)*Math.sin(tt*(.022+st*.003))}
function cx(){return 180+150*Math.sin(tt*(.03+Math.min(st,7)*.002))}
function ui(){s.textContent=sc;l.textContent=lives;b.textContent=best('tiro')}
function fire(){if(over){if(canAgain())reset();return}if(!bu)bu={x:cx(),y:590}}
function loop(){tt++;
if(bu){bu.y-=15;if(bu.y<=WY+WH&&bu.y>WY-12&&!bu.inw){bu.inw=1;const g=gx(),w=gw();if(Math.abs(bu.x-g)>w/2-5){bu=null;lives--;fx={t:'miss',n:20};if(lives<=0){over=true;best('tiro',sc)}ui()}}
else if(bu&&bu.y<70){sc+=st+1;st++;fx={t:'hit',n:25};bu=null;ui();best('tiro',sc)}}
draw();requestAnimationFrame(loop)}
function draw(){x.fillStyle='#0a0d1a';x.fillRect(0,0,360,640);
const g=gx(),w=gw();x.fillStyle='#7c5cff';x.fillRect(0,WY,g-w/2,WH);x.fillRect(g+w/2,WY,360-g-w/2,WH);
x.font='44px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(st%2?'🐦':'🎯',180+60*Math.sin(tt*.05),60);
x.fillStyle='#e8eaf6';x.font='14px system-ui';x.fillText('Hueco '+(Math.min(st,7)+1)+'/8',180,WY+WH+22);
x.font='40px system-ui';x.fillText('🔫',cx(),600);
if(bu){x.fillStyle='#facc15';x.beginPath();x.arc(bu.x,bu.y,6,0,7);x.fill()}
if(fx&&fx.n-->0){x.font='bold 30px system-ui';x.fillStyle=fx.t=='hit'?'#4ade80':'#f87171';x.fillText(fx.t=='hit'?'¡Diana!':'Fallo',180,200)}
if(over){x.fillStyle='#000a';x.fillRect(0,0,360,640);x.fillStyle='#fff';x.font='28px system-ui';x.fillText('Fin · '+sc+' pts',180,300);x.font='18px system-ui';x.fillText('Toca para jugar',180,340)}}
document.body.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))fire()});
addEventListener('keydown',e=>{if(e.key==' ')fire()});reset();loop();
