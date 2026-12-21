function best(k,v){const key='games.'+k;const o=+localStorage.getItem(key)||0;if(v!==undefined&&v>o){localStorage.setItem(key,v);return v}return o}
function swipe(el,cb){let x,y;el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
cb(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))},{passive:true})}
const KEYS={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'};
function keys(cb){addEventListener('keydown',e=>{const d=KEYS[e.key];if(d){e.preventDefault();cb(d)}})}
let _ow=0;setInterval(()=>{let o=false;try{o=(typeof over!=='undefined'&&!!over)||(typeof run!=='undefined'&&run===false&&typeof sn!=='undefined')}catch(e){}
if(!o)_ow=0;else if(!_ow)_ow=Date.now()},100);
function canAgain(){return _ow>0&&Date.now()-_ow>1500}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

// instalar este juego como app propia (botón #inst, discreto)
(()=>{const b=()=>document.getElementById('inst');let ev=null;const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
if(standalone&&/[?&]app=1/.test(location.search)){addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('a[href="../"]').forEach(a=>a.style.display='none')})}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});addEventListener('appinstalled',()=>{if(b())b().hidden=true;ev=null});
addEventListener('DOMContentLoaded',()=>{const i=b();if(!i||standalone)return;i.hidden=false;
i.onclick=async e=>{e.stopPropagation();if(ev){ev.prompt();await ev.userChoice;ev=null;return}
const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;padding:20px;z-index:99';
d.innerHTML='<div style="background:#1a1f36;border:1px solid #2a3050;border-radius:20px;padding:22px;max-width:360px;line-height:1.5;color:#e8eaf6;font:16px system-ui"><h3 style="margin:0 0 10px">Instalar como app</h3><p style="margin:8px 0;color:#c9cdea"><b>Android:</b> menú <b>⋮</b> → <b>Instalar aplicación</b>.</p><p style="margin:8px 0;color:#c9cdea"><b>iPhone (Safari):</b> Compartir → <b>Añadir a pantalla de inicio</b>.</p><button style="width:100%;margin-top:10px;background:#7c5cff;color:#fff;border:0;border-radius:10px;padding:12px;font-size:16px">Entendido</button></div>';
d.onclick=e=>{if(e.target==d||e.target.tagName=='BUTTON')d.remove()};document.body.appendChild(d)}})})();
