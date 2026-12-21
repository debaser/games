(()=>{
const $=id=>document.getElementById(id);
const LS=localStorage;
const tok=LS.getItem('games.baraja.tok')||(()=>{const t=Array.from(crypto.getRandomValues(new Uint8Array(8))).map(b=>b.toString(16).padStart(2,'0')).join('');LS.setItem('games.baraja.tok',t);return t})();
let ws=null,S=null,sel=new Set(),prevHand=[],want=null,retry=0,big=false,closing=false,gotState=false;
const qs=new URLSearchParams(location.search);
const urlCode=(qs.get('sala')||'').toUpperCase().slice(0,4);

// abanico de la portada
$('fan').innerHTML=[3,12,25,31].map((c,i)=>'<div style="position:absolute;inset:0;transform:rotate('+(-30+i*20)+'deg);transform-origin:50% 120%">'+CARD.svg(c)+'</div>').join('').replace(/<svg class=""/g,'<svg style="position:absolute;width:86px;left:67px;top:6px"');
$('name').value=LS.getItem('games.baraja.name')||'';
if(urlCode){$('code').value=urlCode;$('joinInfo').hidden=false;$('joinInfo').textContent='Te han invitado a la sala '+urlCode+'. Pon tu nombre y entra.';$('create').style.display='none';document.querySelector('.or').style.display='none'}
const err=m=>{$('err').textContent=m||''};
const name=()=>{const n=$('name').value.trim();LS.setItem('games.baraja.name',n);return n};

function connect(room){
 want=room;closing=false;
 const u=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/api/ws';
 ws=new WebSocket(u);const me=ws;
 me.onopen=()=>{retry=0;$('conn').hidden=true;me.send(JSON.stringify({room:room||'',name:name(),tok}))};
 me.onmessage=e=>{const m=JSON.parse(e.data);
  if(m.t==='err'){closing=true;err(m.m);want=null;LS.removeItem('games.baraja.room');show(false);try{me.close()}catch(_){}return}
  if(m.t==='bye'){closing=true;LS.removeItem('games.baraja.room');history.replaceState(null,'',location.pathname);S=null;want=null;show(false);try{me.close()}catch(_){}return}
  if(m.t==='st'){gotState=true;want=m.room;LS.setItem('games.baraja.room',m.room);if(location.search.indexOf('sala='+m.room)<0)history.replaceState(null,'','?sala='+m.room+(/[?&]app=1/.test(location.search)?'&app=1':''));S=m;render()}};
 me.onclose=()=>{if(me!==ws||closing)return;if(want){$('conn').hidden=false;setTimeout(()=>connect(want),Math.min(5000,500+retry++*800))}};
}
const send=o=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};
setInterval(()=>send({t:'p'}),25000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&want&&(!ws||ws.readyState>1)){connect(want)}});

$('create').onclick=()=>{if(!name())return err('Escribe tu nombre.');err();connect('')};
$('join').onclick=()=>{if(!name())return err('Escribe tu nombre.');const c=$('code').value.trim().toUpperCase();if(c.length<4)return err('El código tiene 4 letras.');err();connect(c)};
$('code').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'')};
$('leave').onclick=()=>{if(confirm('¿Salir de la sala?'))send({t:'leave'})};
$('share').onclick=async()=>{const url=location.origin+location.pathname+'?sala='+S.room;
 try{if(navigator.share){await navigator.share({title:'Baraja española',text:'Únete a mi partida de mus',url});return}}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);$('share').textContent='¡Enlace copiado!'}catch(e){prompt('Copia el enlace:',url)}setTimeout(()=>$('share').textContent='Compartir enlace',1800)};
$('zoom').onclick=()=>{big=!big;if(S)render();$('hand').classList.toggle('big',big);$('handwrap').classList.toggle('bigw',big);$('zoom').textContent=big?'Reducir':'Ampliar'};

function show(inRoom){$('home').hidden=inRoom;$('room').hidden=!inRoom;$('handwrap').hidden=!inRoom||!S||!S.hand.length}

function rowFull(p,i,s,isHost,disc){
 let tags='';
 if(i===s.host)tags+='<span class="tag t2">anfitrión</span>';
 if(s.phase!=='lobby'&&i===s.mano)tags+='<span class="tag">★ MANO</span>';
 if(i===s.next&&!disc)tags+='<span class="tag t2">próxima mano</span>';
 if(!p.on)tags+='<span class="tag t3">sin conexión</span>';
 let mv='';
 if(isHost&&!disc)mv='<span class="mv"><button class="ghost" data-a="up" data-i="'+i+'"'+(i?'':' disabled')+'>▲</button><button class="ghost" data-a="dn" data-i="'+i+'"'+(i<s.ps.length-1?'':' disabled')+'>▼</button>'+(i!==s.next?'<button class="ghost" data-a="nx" data-i="'+i+'" title="Será la próxima mano">★</button>':'')+'</span>';
 return '<div class="pr'+(i===s.me?' me':'')+(p.on?'':' off')+'"><span class="nm">'+(i+1)+'. '+esc(p.n)+(i===s.me?' (tú)':'')+'</span>'+tags+mv+'</div>'}
function bindMv(el){el.querySelectorAll('button[data-a]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,a=b.dataset.a;send(a==='nx'?{t:'next',i}:{t:'move',i,d:a==='up'?-1:1})})}
let optOpen=false;
function renderOpt(){
 const s=S,isHost=s.host===s.me,disc=s.phase==='discard';let h='';
 if(isHost&&!disc)h+='<h3>Orden y próxima mano</h3><div class="plist2">'+s.ps.map((p,i)=>rowFull(p,i,s,isHost,disc)).join('')+'</div>';
 if(isHost&&s.phase==='hand'&&s.me!==s.mano)h+='<button class="sec" data-a="mus">Iniciar el descarte por '+esc(s.ps[s.mano].n)+'</button>';
 if(isHost&&disc&&s.turn!=null&&!s.ps[s.turn].w&&s.turn!==s.me)h+='<button class="sec" data-a="skip">Saltar el turno de '+esc(s.ps[s.turn].n)+'</button>';
 h+='<button class="sec" data-a="share">Compartir enlace de la sala</button>';
 if(isHost)h+='<div class="sep"></div><button class="danger" data-a="redeal">Barajar y repartir de nuevo</button>';
 h+='<button class="danger" data-a="leave">Salir de la sala</button>';
 $('optc').innerHTML=h;bindMv($('optc'));
 $('optc').querySelectorAll('button[data-a]:not(.ghost)').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
  if(a==='redeal'){if(confirm('¿Barajar y repartir de nuevo?\nTodos pierden las cartas que tienen ahora.')){optOpen=false;$('optm').hidden=true;act('deal')}}
  else if(a==='leave'){if(confirm('¿Salir de la sala?')){optOpen=false;$('optm').hidden=true;send({t:'leave'})}}
  else if(a==='share')$('share').click();
  else{optOpen=false;$('optm').hidden=true;act(a)}})}
$('optb').onclick=()=>{optOpen=true;$('optm').hidden=false;renderOpt()};
$('optx').onclick=()=>{optOpen=false;$('optm').hidden=true};
$('optm').onclick=e=>{if(e.target===$('optm')){optOpen=false;$('optm').hidden=true}};
$('shw').onclick=()=>act('show');
function render(){
 show(true);const s=S,me=s.ps[s.me],isHost=s.host===s.me,disc=s.phase==='discard',lobby=s.phase==='lobby';
 $('room').classList.toggle('play',!lobby);$('plist').classList.toggle('compact',!lobby);
 $('rc').textContent=s.room;
 if(lobby){$('plist').innerHTML=s.ps.map((p,i)=>rowFull(p,i,s,isHost,disc)).join('');bindMv($('plist'))}
 else $('plist').innerHTML=s.ps.map((p,i)=>{
  const st=disc?(i===s.turn?'<i class="t4">descartando…</i>':p.w?'<i class="t3">listo</i>':''):'';
  const sh=p.sh?'<div class="sh">'+p.sh.map(c=>CARD.svg(c)).join('')+'</div>':'';
  return '<div class="pc'+(i===s.me?' me':'')+(p.on?'':' off')+(i===s.mano?' mano':'')+'"><b>'+(i===s.mano?'★ ':'')+esc(p.n)+'</b>'+st+(p.on?'':'<i class="t3">sin conexión</i>')+sh+'</div>'}).join('');
 let info='',acts='';const n=s.ps.length;
 if(lobby){
  info=n<2?'Esperando jugadores… Comparte el código <b>'+s.room+'</b>.':n<4?'Hay '+n+' jugadores. Puedes esperar a más (hasta 4) o repartir ya.':'¡Sala completa!';
  if(isHost){acts+='<button data-a="deal"'+(n<2?' disabled':'')+'>Barajar y repartir</button>';if(n>=2)acts+='<div class="info small">Usa ▲▼ para el orden y ★ para elegir quién es mano.</div>'}
  else acts+='<div class="info">Espera a que el anfitrión reparta.</div>';
 } else if(s.phase==='hand'){
  info=s.note||'';
  if(s.me===s.mano)acts+='<button data-a="mus">DESCARTAR</button>';
 } else {
  const tn=s.turn!=null?s.ps[s.turn].n:'';
  info=me.w?'Esperando tu turno… recibirás tus cartas en orden.':s.turn===s.me?'<b>Tu turno.</b> Toca las cartas que quieras tirar.':'Ve eligiendo; turno de <b>'+esc(tn)+'</b>.';
  if(!me.w)acts+='<button data-a="disc"'+(sel.size?'':' disabled')+'>Descartar '+sel.size+(sel.size===1?' carta':' cartas')+'</button>';
 }
 $('info').innerHTML=info;$('acts').innerHTML=acts;
 $('acts').querySelectorAll('button[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a));
 $('hacts').innerHTML=big?acts+(isHost&&s.phase==='hand'?'<button class="danger" data-a="redeal">Barajar y repartir de nuevo</button>':''):'';
 $('hacts').querySelectorAll('button[data-a]').forEach(b=>b.onclick=()=>{if(b.dataset.a==='redeal'){if(confirm('¿Barajar y repartir de nuevo?\nTodos pierden las cartas que tienen ahora.'))act('deal')}else act(b.dataset.a)});
 const h=s.hand;$('handwrap').hidden=!h.length;
 if(!disc||me.w)sel.clear();
 $('hlab').textContent=disc?(me.w?'Esperando…':'Toca para tirar'):'Tus cartas';
 $('shw').textContent=me.sh?'Tapar':'Enseñar';
 $('hand').innerHTML=h.map((c,i)=>'<div class="cd'+(sel.has(i)?' sel':'')+(me.w?' wait':'')+(prevHand[i]!==undefined&&prevHand[i]!==c?' new':'')+'" data-i="'+i+'">'+CARD.svg(c)+'</div>').join('');
 prevHand=h.slice();
 $('hand').querySelectorAll('.cd').forEach(el=>el.onclick=()=>{if(S.phase!=='discard'||S.ps[S.me].w)return;const i=+el.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);render()});
 if(optOpen)renderOpt();
}
function act(a){
 if(a==='deal'){sel.clear();prevHand=[];send({t:'deal'})}
 else if(a==='mus')send({t:'mus'});
 else if(a==='show')send({t:'show',on:!S.ps[S.me].sh});
 else if(a==='disc'){send({t:'disc',i:[...sel]});sel.clear()}
 else if(a==='none'){send({t:'disc',i:[]});sel.clear()}
 else if(a==='skip')send({t:'skip'});
}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

// volver a la sala al recargar
const saved=LS.getItem('games.baraja.room');
if(urlCode&&name()){connect(urlCode)}
else if(!urlCode&&saved&&name()){$('code').value=saved}
else if(urlCode){/* espera a que escriba el nombre */}
})();
