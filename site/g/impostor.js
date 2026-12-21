const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const POOLS=CATS.map(([e,n,w])=>({e,n,w:[...new Set(w.split(','))]}));
const LS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem('games.impostor.'+k));return v==null?d:v}catch(e){return d}},SV=(k,v)=>localStorage.setItem('games.impostor.'+k,JSON.stringify(v));
let text=LS('text',''),imp=LS('imp',1),know=LS('know',true),sel=LS('sel',[]),custom=LS('custom',''),G=null;
const show=id=>{$('bar').style.display=id=='setup'?'block':'none';document.querySelectorAll('.sec').forEach(s=>s.classList.toggle('on',s.id==id));scrollTo(0,0)};
const color=i=>`hsl(${(i*57+250)%360} 70% 52%)`;
function parse(){const seen=new Set(),out=[];for(const l of text.split('\n')){const v=l.trim().slice(0,14);if(v&&!seen.has(v.toLowerCase())){seen.add(v.toLowerCase());out.push(v)}}return out}
const customWords=()=>custom.split(/[,\n]/).map(s=>s.trim()).filter(Boolean);
function activePools(){const chosen=POOLS.filter(p=>sel.includes(p.n));const out=chosen.length||sel.includes('custom')?chosen:POOLS.slice();
if(sel.includes('custom')){const cw=[...new Set(customWords())];if(cw.length>=3)out.push({e:'✏️',n:'Mis palabras',w:cw})}return out}
function grow(){const t=$('names'),lh=parseFloat(getComputedStyle(t).lineHeight)||21.6,pad=24,minH=6*lh+pad,maxH=20*lh+pad;t.style.height='auto';const need=t.scrollHeight+4;t.style.height=Math.min(maxH,Math.max(minH,need))+'px';t.style.overflowY=need>maxH?'auto':'hidden'}
function render(){const names=parse(),n=Math.min(names.length,20),mx=Math.max(1,n-2);imp=Math.max(1,Math.min(imp,mx));
$('cnt').textContent=n;$('nh').textContent=names.length>20?'Solo se usarán los 20 primeros.':(n<3?'Mínimo 3 jugadores, máximo 20.':n+' jugadores listos');
$('ni').textContent=imp;$('knowRow').style.display=imp>1?'flex':'none';$('know').checked=know;$('knowH').textContent=know?'Verán quiénes son los otros impostores':'No sabrán quién más es impostor';SV('know',know);$('ih').textContent=n>=3?'máx. '+mx:'';
$('tiles').innerHTML=POOLS.map(p=>`<button class="tile${sel.includes(p.n)?' on':''}" data-c="${esc(p.n)}"><span class="e">${p.e}</span>${esc(p.n)}</button>`).join('')+`<button class="tile${sel.includes('custom')?' on':''}" data-c="custom"><span class="e">✏️</span>Mis palabras</button>`;
$('custom').style.display=sel.includes('custom')?'block':'none';
const ap=activePools(),total=ap.reduce((a,p)=>a+p.w.length,0),used=new Set(LS('used',[])),free=ap.reduce((a,p)=>a+p.w.filter(w=>!used.has(w)).length,0);
$('wc').textContent=(sel.length?'':'Sin elegir = todas. ')+total+' palabras'+' · '+free+' sin usar';
$('all').textContent=sel.length>=POOLS.length?'Ninguna':'Todas';
const catTxt=!sel.length||sel.length>=POOLS.length?'todas las categorías':(sel.length==1?(sel[0]=='custom'?'mis palabras':sel[0]):sel.length+' categorías');
$('sum').innerHTML=`<span>👥 ${n} jugador${n==1?'':'es'}</span><span>🗂️ ${esc(catTxt)}</span><span>🕵️ ${imp} impostor${imp==1?'':'es'}</span>`;
SV('text',text);grow();SV('imp',imp);SV('sel',sel);SV('custom',custom)}
$('names').value=text;$('names').oninput=e=>{text=e.target.value;render()};
$('know').onchange=e=>{know=e.target.checked;render()};
$('m').onclick=()=>{imp=Math.max(1,imp-1);render()};$('p').onclick=()=>{imp++;render()};
$('tiles').onclick=e=>{const t=e.target.closest('.tile');if(!t)return;const c=t.dataset.c,i=sel.indexOf(c);i<0?sel.push(c):sel.splice(i,1);render()};
$('all').onclick=()=>{sel=sel.length>=POOLS.length?[]:POOLS.map(p=>p.n);render()};
$('custom').value=custom;$('custom').oninput=e=>{custom=e.target.value;render()};
function pick(){const ap=activePools();if(!ap.length)return null;let used=LS('used',[]);const us=new Set(used);
const withFree=ap.filter(p=>p.w.some(w=>!us.has(w)));let pool;
if(withFree.length)pool=withFree[Math.random()*withFree.length|0];
else{pool=ap[Math.random()*ap.length|0];used=used.filter(w=>!pool.w.includes(w))}
const us2=new Set(used),free=pool.w.filter(w=>!us2.has(w)),w=free[Math.random()*free.length|0];used.push(w);SV('used',used.slice(-4000));return{word:w,cat:pool.n,emoji:pool.e}}
function deal(names){const p=pick();if(!p)return false;const idx=names.map((_,i)=>i).sort(()=>Math.random()-.5),im=idx.slice(0,imp);
G={names,word:p.word,cat:p.cat,emoji:p.emoji,roles:names.map((_,i)=>im.includes(i)),imps:im.map(i=>names[i]),read:names.map(()=>false),cur:-1};return true}
function begin(){$('err').textContent='';const names=parse().slice(0,20).sort((a,b)=>a.localeCompare(b,'es',{sensitivity:'base'}));if(names.length<3){$('err').textContent='Hacen falta al menos 3 jugadores (uno por línea)';return}
if(sel.length===1&&sel[0]=='custom'&&customWords().length<3){$('err').textContent='Escribe al menos 3 palabras propias';return}
if(!deal(names)){$('err').textContent='Elige alguna categoría';return}drawList();show('list')}
$('go').onclick=begin;
function drawList(){$('plist').classList.toggle('compact',G.names.length>8);$('plist').innerHTML=G.names.map((n,i)=>`<button class="nm${G.read[i]?' done':''}" data-i="${i}" ${G.read[i]?'disabled':''}><span class="av" style="background:${color(i)}">${esc(n[0].toUpperCase())}</span>${esc(n)}<span class="tag">${G.read[i]?'✓ visto':'toca para ver'}</span></button>`).join('');
$('start').style.display=G.read.every(Boolean)?'block':'none'}
$('plist').onclick=e=>{const b=e.target.closest('button.nm');if(!b)return;G.cur=+b.dataset.i;const n=G.names[G.cur];
$('fav').style.background=color(G.cur);$('fav').textContent=n[0].toUpperCase();$('fwho').textContent=n;$('flip').classList.remove('on');$('back').innerHTML='';$('back').className='face back';$('cont').style.visibility='hidden';show('cardS')};
$('flip').onclick=()=>{if($('flip').classList.contains('on'))return;const i=G.cur,n=G.names[i];
if(G.roles[i]){const m=G.imps.filter(x=>x!=n);$('back').className='face back imp';$('back').innerHTML=`<div class="whoS">${esc(n)}, eres el…</div><div class="big">🕵️</div><div class="imp-t">IMPOSTOR</div>`+(m.length?(know?`<div class="mates">Tus compañeros impostores<b>${m.map(esc).join(', ')}</b></div>`:`<div class="mates">Hay ${G.imps.length} impostores<b>pero no sabes quién más lo es</b></div>`):`<div class="whoS">Estás solo. Disimula.</div>`)}
else{$('back').className='face back';$('back').innerHTML=`<div class="whoS">${esc(n)}</div><div class="ce">${G.emoji}</div><div class="cn">${esc(G.cat)}</div><div class="word">${esc(G.word)}</div>`}
$('flip').classList.add('on');$('cont').style.visibility='visible'};
$('cont').onclick=()=>{G.read[G.cur]=true;$('flip').classList.remove('on');drawList();show('list')};
$('back1').onclick=()=>show('setup');
$('start').onclick=()=>{$('firstN').textContent='🎲 '+G.names[Math.floor(Math.random()*G.names.length)];$('rv').textContent='REVELAR AL IMPOSTOR';$('rv').dataset.s='';show('play')};
$('rv').onclick=()=>{if($('rv').dataset.s!='1'){$('rv').dataset.s='1';$('rv').textContent='¿SEGURO? TOCA OTRA VEZ';return}
$('rt').textContent=G.imps.length>1?'Los impostores eran…':'El impostor era…';
$('rc').innerHTML=`<div class="lab">${G.imps.length>1?'Impostores':'Impostor'}</div><div class="imps">🕵️ ${G.imps.map(esc).join(' y ')}</div><div class="lab">La palabra era</div><div class="wd">${esc(G.word)}</div><div class="cat">${G.emoji} ${esc(G.cat)}</div>`;show('res')};
$('again').onclick=()=>{if(!deal(G.names))return;drawList();show('list')};
$('settings').onclick=()=>{render();show('setup')};
render();
