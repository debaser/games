// Tetris estilo NES: 10x20, niveles, gravedad por fotogramas, puntuación x(nivel+1), A-Type y B-Type
const c=document.getElementById('c'),x=c.getContext('2d'),W=10,H=20,S=24;
const SH=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]]],CL=['#e53935','#2f5fe0','#2eb84a','#c030d0','#f2d21a','#20c8d8','#f09a1a'];
// Reglas de la recreativa Sega (1988): gravedad en fotogramas por fila (dificultad normal), nivel 0-15
const GR=[48,24,18,15,12,10,8,6,4,2,10,8,6,4,2,1],gframes=l=>GR[Math.min(l,15)];
const LT=l=>l==0?3480:l<=8?2320:l<=10?3480:l<=14?1740:3480,LMAX=15;
let lt=0,lc=0;
// como la recreativa de Atari: los niveles 4-6 y 13-15 empiezan con bloques ya puestos
const HC=l=>0;
function garbage(n){bd.splice(0,n);for(let k=0;k<n;k++){let r;do{r=Array.from({length:W},()=>Math.random()<.6?1+(Math.random()*7|0):0)}while(r.every(v=>v)||r.every(v=>!v));bd.push(r)}}
const PTS=[0,40,100,300,1200],HROWS=[0,3,5,7,9,11],GOAL=25;
let cfg={m:'A',l:0,h:0};try{Object.assign(cfg,JSON.parse(localStorage.getItem('games.tetris.cfg')||'{}'))}catch(e){}cfg.m='A';
let bd,p,sc,over,win,t,nxi,lvl,lines,next,fr,menuOpen=true,run=false;
const $=id=>document.getElementById(id);
function rnd(prev){let i=Math.random()*7|0;if(i==prev)i=Math.random()*7|0;return i}
function newp(){if(typeof g0!=='undefined'&&g0)g0.dead=true;const i=nxi!==undefined?nxi:rnd(-1);nxi=rnd(i);p={m:SH[i],c:i+1,x:3,y:0};fr=0;if(hit(p.m,p.x,p.y))end(false)}
function end(w){over=true;win=w;run=false;clearInterval(t);if(cfg.m=='A')best('tetris',sc);draw()}
function hit(m,px,py){return m.some((r,j)=>r.some((v,i)=>v&&(px+i<0||px+i>=W||py+j>=H||bd[py+j]?.[px+i])))}
function rot(m){return m[0].map((_,i)=>m.map(r=>r[i]).reverse())}
function start(){paused=false;$('pz').textContent='Pausa';bd=Array.from({length:H},()=>Array(W).fill(0));sc=0;over=false;win=false;lvl=cfg.l;lines=0;nxi=undefined;
 next=4;lt=0;lc=0;
 if(cfg.m=='B'){for(let j=H-HROWS[cfg.h];j<H;j++){let r;do{r=Array.from({length:W},()=>Math.random()<.5?1+(Math.random()*7|0):0)}while(r.every(v=>v)||r.every(v=>!v));bd[j]=r}}
 if(cfg.m=='A'&&HC(lvl))garbage(HC(lvl));
 busy=false;fxStop();menuOpen=false;$('menu').hidden=true;newp();run=true;clearInterval(t);t=setInterval(tick,1000/60);draw()}
function tick(){if(!run||over||busy||paused)return;lt++;if(++fr>=gframes(lvl)){fr=0;mv(0,1)}}
let busy=false,fx=null,fxi=null,paused=false;
function pause(on){if(over||!run||menuOpen||busy)return;paused=on===undefined?!paused:on;$('pz').textContent=paused?'Seguir':'Pausa';draw()}
function fxStart(f){fx=f;fx.t0=performance.now();clearInterval(fxi);fxi=setInterval(draw,30)}
function fxStop(){fx=null;clearInterval(fxi)}
function levelUp(cb){if(lvl<LMAX)lvl++;lt=0;lc=0;busy=true;fxStart({k:'lvl'});setTimeout(()=>{bd=Array.from({length:H},()=>Array(W).fill(0));fxStop();busy=false;cb()},1500)}
function lock(){p.m.forEach((r,j)=>r.forEach((v,i)=>v&&(bd[p.y+j][p.x+i]=p.c)));p=null;
 const full=[];bd.forEach((r,j)=>{if(r.every(v=>v))full.push(j)});
 if(!full.length){if(lt>=LT(lvl)&&lvl<LMAX)levelUp(newp);else newp();return}
 busy=true;fxStart({k:'flash',rows:full});
 setTimeout(()=>{const n=full.length,surv=[];bd.forEach((r,j)=>{if(!full.includes(j))surv.push([r,j])});
  bd=surv.map(s=>s[0]);while(bd.length<H)bd.unshift(Array(W).fill(0));const pad=H-surv.length,below=new Array(H).fill(0);surv.forEach((s,k)=>{below[pad+k]=full.filter(f=>f>s[1]).length});
  sc+=[0,100,400,900,2000][n]*(Math.min(4,lvl>>1)+1);lines+=n;lc+=n;
  fxStart({k:'slide',below});
  setTimeout(()=>{fxStop();busy=false;if(lc>=4){if(lvl<LMAX)levelUp(newp);else{lc=0;newp()}}else newp();draw()},150)},320)}
function mv(dx,dy,soft){if(over||!run||busy||paused)return;if(!hit(p.m,p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;if(soft)sc+=Math.min(4,lvl>>1)+1}else if(dy)lock();draw()}
function turn(){if(over||!run||busy||paused)return;const m=rot(p.m);for(const d of [0,-1,1,-2,2,-3,3]){if(!hit(m,p.x+d,p.y)){p.m=m;p.x+=d;break}}draw()}
function drop(){if(over||!run||busy||paused)return;let n=0;while(!hit(p.m,p.x,p.y+1)){p.y++;n++}sc+=n;lock();draw()}
function preview(){const q=$('nx').getContext('2d'),m=SH[nxi]||[[]],k=14;q.clearRect(0,0,64,48);if(nxi===undefined)return;q.fillStyle=CL[nxi];const ox=(64-m[0].length*k)/2,oy=(48-m.length*k)/2;m.forEach((r,j)=>r.forEach((v,i)=>v&&q.fillRect(ox+i*k+1,oy+j*k+1,k-2,k-2)))}
function draw(){const L=lvl||0;x.fillStyle='#000';x.fillRect(0,0,240,480);
 const cell=(i,j,v,dy=0)=>{const X=i*S,Y=j*S+dy;x.fillStyle='#000';x.fillRect(X,Y,S,S);x.fillStyle=CL[v-1];x.fillRect(X+1,Y+1,S-2,S-2);x.fillStyle='#ffffff99';x.fillRect(X+1,Y+1,S-2,2);x.fillRect(X+1,Y+1,2,S-2);x.fillStyle='#00000055';x.fillRect(X+1,Y+S-3,S-2,2);x.fillRect(X+S-3,Y+1,2,S-2);x.fillStyle='#00000040';x.fillRect(X+6,Y+6,S-12,S-12);x.fillStyle='#fff';x.fillRect(X+8,Y+8,3,3)};
 if(bd){const pr=fx&&fx.k=='slide'?Math.min(1,(performance.now()-fx.t0)/150):1;bd.forEach((r,j)=>r.forEach((v,i)=>v&&cell(i,j,v,fx&&fx.k=='slide'?-fx.below[j]*S*(1-pr):0)));
 if(fx&&fx.k=='flash'&&Math.floor((performance.now()-fx.t0)/65)%2==0){x.fillStyle='#ffffffee';fx.rows.forEach(r=>x.fillRect(0,r*S,240,S))}if(!over&&p)p.m.forEach((r,j)=>r.forEach((v,i)=>v&&cell(p.x+i,p.y+j,p.c)))}
 $('s').textContent=sc|0;$('b').textContent=best('tetris');$('lv').textContent=L;
 {const rem=Math.max(0,4-(lc|0));$('ln').textContent=String(rem).padStart(2,'0');$('ln').parentNode.classList.toggle('low',rem<=1&&!!bd)}preview();
 if(paused&&!over){x.fillStyle='#000c';x.fillRect(0,0,240,480);x.fillStyle='#fff';x.textAlign='center';x.font='bold 30px Courier New,monospace';x.fillText('PAUSA',120,230);x.font='15px system-ui';x.fillStyle='#c9cdea';x.fillText('Pulsa «Seguir» para continuar',120,262)}
 if(fx&&fx.k=='lvl'){x.fillStyle='#000a';x.fillRect(0,170,240,140);x.textAlign='center';x.fillStyle='#facc15';x.font='bold 22px system-ui';x.fillText('¡NIVEL COMPLETADO!',120,215);x.fillStyle='#fff';x.font='bold 34px system-ui';x.fillText('NIVEL '+L,120,262);x.fillStyle='#c9cdea';x.font='15px system-ui';x.fillText('Prepárate…',120,292)}
 if(over){x.fillStyle='#000b';x.fillRect(0,0,240,480);x.fillStyle='#fff';x.textAlign='center';x.font='bold 26px system-ui';x.fillText(win?'¡Completado!':'Fin',120,225);x.font='16px system-ui';x.fillStyle='#c9cdea';x.fillText(sc+' puntos',120,255);x.fillText('Toca para volver al menú',120,285)}}
addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
addEventListener('keydown',e=>{if(menuOpen)return;if(e.key=='p'||e.key=='P'){pause();return}const m={ArrowLeft:()=>mv(-1,0),ArrowRight:()=>mv(1,0),ArrowDown:()=>mv(0,1,1),ArrowUp:turn,' ':drop}[e.key];if(m){e.preventDefault();m()}});
// menú
function menu(){paused=false;run=false;busy=false;fxStop();menuOpen=true;$('menu').hidden=false;
  $('lvls').innerHTML='';for(let i=0;i<=LMAX;i++){const b=document.createElement('button');b.textContent=i;b.className=(i==cfg.l?'on':'')+(HC(i)?' hc':'');b.onclick=()=>{cfg.l=i;save();menu()};$('lvls').appendChild(b)}
$('mdesc').textContent=cfg.m=='A'?'Cada 4 líneas subes de nivel (o por tiempo, si no limpias).':'Limpia '+GOAL+' líneas con el tablero ya con bloques.';
 $('rec').textContent='Récord: '+best('tetris')}
function save(){localStorage.setItem('games.tetris.cfg',JSON.stringify(cfg))}

$('play').onclick=start;$('pz').onclick=()=>pause();$('r').onclick=()=>{over=false;menu();draw()};
// gestos
let g0=null;const cw=()=>c.getBoundingClientRect().width/W;
document.body.addEventListener('pointerdown',e=>{if(menuOpen||busy||paused||!p||e.target.closest('a,button'))return;g0={x:e.clientX,y:e.clientY,px:p.x,py:p.y,drag:false,t:Date.now()}});
document.body.addEventListener('pointermove',e=>{if(!g0||g0.dead||over||!run||busy||paused)return;const dx=e.clientX-g0.x,dy=e.clientY-g0.y;
 if(!g0.ax&&Math.hypot(dx,dy)>14){g0.drag=true;g0.ax=Math.abs(dy)>Math.abs(dx)*.8?'v':'h'}
 if(g0.ax=='h'){const target=g0.px+Math.round(dx/cw());let n=40;while(p.x!=target&&n--){const s=Math.sign(target-p.x);if(hit(p.m,p.x+s,p.y))break;p.x+=s}draw()}
 else if(g0.ax=='v'){let n=40;const ty=g0.py+Math.max(0,Math.round(dy/cw()));while(p.y<ty&&n--){if(hit(p.m,p.x,p.y+1))break;p.y++;sc+=Math.min(4,lvl>>1)+1;fr=0}draw()}});
document.body.addEventListener('pointerup',e=>{if(!g0)return;const g=g0;g0=null;if(g.dead)return;
 if(over){if(canAgain())menu();return}
 if(!g.drag)turn()});
document.body.addEventListener('pointercancel',()=>g0=null);
over=true;draw();menu();
