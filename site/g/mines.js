const c=document.getElementById('c'),x=c.getContext('2d'),N=9,M=10,S=40;let g,first,over,won,flags,t0,tm;
function bestv(v){const o=+localStorage.getItem('games.mines')||0;if(v&&(!o||v<o))localStorage.setItem('games.mines',v);return +localStorage.getItem('games.mines')||0}
function reset(){g=Array.from({length:N*N},()=>({m:false,o:false,f:false,n:0}));first=true;over=won=false;flags=0;clearInterval(tm);document.getElementById('t').textContent=0;draw()}
const nb=i=>{const a=[],r=i/N|0,q=i%N;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=q+dc;if((dr||dc)&&rr>=0&&cc>=0&&rr<N&&cc<N)a.push(rr*N+cc)}return a};
function seed(s){let k=0;while(k<M){const i=Math.random()*N*N|0;if(i!=s&&!g[i].m&&!nb(s).includes(i)){g[i].m=true;k++}}g.forEach((v,i)=>v.n=nb(i).filter(j=>g[j].m).length);t0=Date.now();tm=setInterval(()=>document.getElementById('t').textContent=(Date.now()-t0)/1000|0,500)}
function open(i){const v=g[i];if(v.o||v.f)return;v.o=true;if(v.m){over=true;clearInterval(tm);g.forEach(k=>k.m&&(k.o=true));return}if(!v.n)nb(i).forEach(open)}
function act(i,flag){if(over||won)return;if(flag){if(!g[i].o){g[i].f=!g[i].f;flags+=g[i].f?1:-1}}else{if(first){seed(i);first=false}open(i);if(!over&&g.every(k=>k.m||k.o)){won=true;clearInterval(tm);bestv((Date.now()-t0)/1000|0)}}draw()}
function draw(){x.clearRect(0,0,360,360);const COLS=['','#60a5fa','#4ade80','#f87171','#c084fc','#fb923c','#22d3ee','#fff','#999'];
g.forEach((k,i)=>{const px=i%N*S,py=(i/N|0)*S;x.fillStyle=k.o?(k.m?'#7f1d1d':'#1a1f36'):'#3b4270';x.fillRect(px+1,py+1,S-2,S-2);x.font='bold 20px system-ui';x.textAlign='center';x.textBaseline='middle';
if(k.o&&k.m)x.fillText('💣',px+20,py+22);else if(k.o&&k.n){x.fillStyle=COLS[k.n];x.fillText(k.n,px+20,py+21)}else if(k.f)x.fillText('🚩',px+20,py+22)});
document.getElementById('s').textContent=M-flags;const bb=bestv();document.getElementById('b').textContent=bb?bb+' s':'—';
if(over||won){x.fillStyle='#000a';x.fillRect(0,130,360,100);x.fillStyle='#fff';x.font='26px system-ui';x.fillText(won?'¡Ganaste!':'Boom',180,180)}}
const idx=e=>{const q=c.getBoundingClientRect();return((e.clientY-q.top)/q.height*N|0)*N+((e.clientX-q.left)/q.width*N|0)};
let lp,lpf;c.addEventListener('contextmenu',e=>{e.preventDefault();act(idx(e),true)});
c.addEventListener('pointerdown',e=>{lpf=false;if(e.pointerType=='touch')lp=setTimeout(()=>{lpf=true;act(idx(e),true)},450)});
c.addEventListener('pointerup',e=>{clearTimeout(lp);if(e.button==0&&!lpf)act(idx(e),fmode)});
r.onclick=reset;reset();
let fmode=false;fm.onclick=()=>{fmode=!fmode;fm.textContent=fmode?'🚩 Bandera':'⛏ Abrir'};
