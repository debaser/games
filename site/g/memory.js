const c=document.getElementById('c'),x=c.getContext('2d'),E='🐶🐱🦊🐼🐸🦁🐙🦄'.match(/./gu);let cards,open,mv,lock;
function bestv(v){const o=+localStorage.getItem('games.memory')||0;if(v&&(!o||v<o))localStorage.setItem('games.memory',v);return +localStorage.getItem('games.memory')||0}
function reset(){cards=[...E,...E].sort(()=>Math.random()-.5).map(e=>({e,up:false,done:false}));open=[];mv=0;lock=false;draw()}
function draw(){x.clearRect(0,0,360,360);cards.forEach((k,i)=>{const px=i%4*90,py=(i/4|0)*90;x.fillStyle=k.done?'#143d2a':k.up?'#3b4270':'#7c5cff';x.beginPath();x.roundRect(px+4,py+4,82,82,10);x.fill();
if(k.up||k.done){x.font='42px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(k.e,px+45,py+47)}});
s.textContent=mv;const bb=bestv();b.textContent=bb||'—'}
c.addEventListener('click',ev=>{if(lock)return;const q=c.getBoundingClientRect(),i=((ev.clientY-q.top)/q.height*4|0)*4+((ev.clientX-q.left)/q.width*4|0),k=cards[i];if(!k||k.up||k.done)return;
k.up=true;open.push(k);draw();if(open.length==2){mv++;lock=true;const[a,bk]=open;setTimeout(()=>{if(a.e==bk.e)a.done=bk.done=true;a.up=bk.up=false;open=[];lock=false;if(cards.every(k=>k.done))bestv(mv);draw()},650)}});
r.onclick=reset;reset();
