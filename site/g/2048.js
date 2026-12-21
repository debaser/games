const c=document.getElementById('c'),x=c.getContext('2d');let g,sc,over;
const COL={0:'#1a1f36',2:'#3b4270',4:'#4c5499',8:'#7c5cff',16:'#9b6bff',32:'#c05cff',64:'#ff5cb0',128:'#ff7c5c',256:'#ffa05c',512:'#ffc45c',1024:'#e6d65c',2048:'#4ade80'};
function add(){const e=[];g.forEach((v,i)=>v||e.push(i));if(e.length)g[e[Math.random()*e.length|0]]=Math.random()<.9?2:4}
function reset(){g=Array(16).fill(0);sc=0;over=false;add();add();draw()}
function line(a){let r=a.filter(v=>v),o=[];for(let i=0;i<r.length;i++){if(r[i]==r[i+1]){o.push(r[i]*2);sc+=r[i]*2;i++}else o.push(r[i])}while(o.length<4)o.push(0);return o}
function move(k){if(over)return;const old=g.join();
for(let i=0;i<4;i++){const idx=[0,1,2,3].map(j=>k=='left'?i*4+j:k=='right'?i*4+3-j:k=='up'?j*4+i:(3-j)*4+i);
const l=line(idx.map(j=>g[j]));idx.forEach((j,n)=>g[j]=l[n])}
if(g.join()!=old)add();
over=!g.includes(0)&&!['left','right','up','down'].some(k=>{const s=sc,o=g.slice();let ch=false;
for(let i=0;i<4;i++){const idx=[0,1,2,3].map(j=>k=='left'?i*4+j:k=='right'?i*4+3-j:k=='up'?j*4+i:(3-j)*4+i);if(line(idx.map(j=>o[j])).join()!=idx.map(j=>o[j]).join())ch=true}sc=s;return ch});
best('2048',sc);draw()}
function draw(){x.clearRect(0,0,360,360);g.forEach((v,i)=>{const px=i%4*90,py=(i/4|0)*90;x.fillStyle=COL[v]||'#4ade80';x.beginPath();x.roundRect(px+4,py+4,82,82,10);x.fill();
if(v){x.fillStyle='#fff';x.font=`bold ${v>999?24:32}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText(v,px+45,py+47)}});
s.textContent=sc;b.textContent=best('2048');if(over){x.fillStyle='#000a';x.fillRect(0,0,360,360);x.fillStyle='#fff';x.font='28px system-ui';x.fillText('Sin movimientos',180,180)}}
keys(move);swipe(document.body,move);r.onclick=reset;reset();
