// Baraja española (40 cartas) dibujada en SVG · estilo clásico tipo Fournier
// carta = palo*10 + posición (0..9) · palos: 0 oros, 1 copas, 2 espadas, 3 bastos
(function(){
const RK=[1,2,3,4,5,6,7,10,11,12];
const NAMES=['oros','copas','espadas','bastos'];
const TH=[{m:'#e0a526',d:'#7a4d0e',bg:'#fbf0cf',c:'#a8721a'},{m:'#cf2c2c',d:'#5e1110',bg:'#fbe2da',c:'#a82424'},{m:'#2f5aa8',d:'#14284f',bg:'#dde7f6',c:'#2a4f93'},{m:'#2f8a3e',d:'#14401c',bg:'#e0efd9',c:'#2a7a37'}];
const SK='#f1c9a2';
function pip(s){
 if(s===0)return '<g><circle r="25" fill="#f0b82f" stroke="#6e4410" stroke-width="2.5"/><circle r="19" fill="none" stroke="#a8721a" stroke-width="2" stroke-dasharray="2.4 2.6"/><circle r="12.5" fill="#e38a1e" stroke="#6e4410" stroke-width="1.8"/><circle r="5.5" fill="#fbe08a" stroke="#6e4410" stroke-width="1.2"/></g>';
 if(s===1)return '<g><path d="M-26-20C-36-12-31 6-20 3M26-20C36-12 31 6 20 3" fill="none" stroke="#5a1210" stroke-width="2.6" stroke-linecap="round"/><path d="M-20-24H20C20 3 9 12 4 14V24H15V31H-15V24H-4V14C-9 12-20 3-20-24Z" fill="#d83a34" stroke="#5a1210" stroke-width="2.6" stroke-linejoin="round"/><path d="M-20-24H20V-16H-20Z" fill="#f0b82f" stroke="#5a1210" stroke-width="2"/><path d="M-12-8C-12 0-7 6-3 8" fill="none" stroke="#f6a8a0" stroke-width="3.2" stroke-linecap="round"/></g>';
 if(s===2)return '<g><path d="M0-36L6.5-28V11H-6.5V-28Z" fill="#dfe6ef" stroke="#1f2d47" stroke-width="2.4" stroke-linejoin="round"/><path d="M0-31V9" stroke="#8fa0b8" stroke-width="1.6"/><path d="M-21 12C-21 7-12 9 0 9S21 7 21 12 12 18 0 16-21 17-21 12Z" fill="#e0a526" stroke="#1f2d47" stroke-width="2.2"/><rect x="-3.6" y="16" width="7.2" height="12" fill="#c8302c" stroke="#1f2d47" stroke-width="2"/><circle cy="31.5" r="4.6" fill="#e0a526" stroke="#1f2d47" stroke-width="2"/></g>';
 return '<g><rect x="-4.5" y="14" width="9" height="19" rx="2" fill="#8a5a2e" stroke="#14381a" stroke-width="2.2"/><path d="M-9-33C-19-33-19-10-10-2L-6 16H6L10-2C19-10 19-33 9-33C4-37-4-37-9-33Z" fill="#43a04a" stroke="#14381a" stroke-width="2.6" stroke-linejoin="round"/><circle cx="-6" cy="-19" r="3.4" fill="#2b6e32"/><circle cx="6" cy="-24" r="3.4" fill="#2b6e32"/><circle cx="3" cy="-8" r="3.2" fill="#2b6e32"/><path d="M-7 5H7" stroke="#14381a" stroke-width="2"/></g>';
}
function at(s,x,y,k){return '<g transform="translate('+x+' '+y+') scale('+(k||1)+')">'+pip(s)+'</g>'}
const L={2:[[100,82],[100,232]],3:[[100,72],[100,157],[100,242]],4:[[60,88],[140,88],[60,226],[140,226]],5:[[60,88],[140,88],[100,157],[60,226],[140,226]],6:[[60,72],[140,72],[60,157],[140,157],[60,242],[140,242]],7:[[60,72],[140,72],[100,115],[60,157],[140,157],[60,242],[140,242]]};
function frame(t,body,rank){
 const f='<rect x=".8" y=".8" width="198.4" height="308.4" rx="14" fill="#fffaf0" stroke="#2a2a2a" stroke-width="1.6"/><rect x="9" y="9" width="182" height="292" rx="9" fill="none" stroke="'+t.d+'" stroke-width="1.4" opacity=".55"/>';
 const num='<text x="22" y="34" font-family="Georgia,serif" font-weight="700" font-size="25" text-anchor="middle" fill="'+t.d+'">'+rank+'</text><text x="178" y="288" font-family="Georgia,serif" font-weight="700" font-size="25" text-anchor="middle" fill="'+t.d+'" transform="rotate(180 178 280)">'+rank+'</text>';
 return f+body+num;
}
function fig(r,s,t){
 const hold=at(s,150,176,.62);
 let b='<rect x="30" y="42" width="140" height="226" rx="8" fill="'+t.bg+'" stroke="'+t.d+'" stroke-width="2"/>'+at(s,52,62,.42)+at(s,148,250,.42);
 if(r===10){ // sota
  b+='<path d="M80 236V196H98V236Z M102 236V196H120V236Z" fill="'+t.d+'" stroke="#222" stroke-width="1.6"/><path d="M76 238H98V246H72Z M102 238H124L128 246H102Z" fill="#3a2514" stroke="#222" stroke-width="1.4"/>'
  +'<path d="M74 126H126L132 202H68Z" fill="'+t.m+'" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M70 170H130" stroke="'+t.d+'" stroke-width="5"/>'
  +'<path d="M74 132L58 168M126 132L142 168" stroke="'+t.m+'" stroke-width="13" stroke-linecap="round"/><path d="M74 132L58 168M126 132L142 168" stroke="#222" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".4"/>'
  +'<circle cx="58" cy="170" r="6" fill="'+SK+'" stroke="#222"/><circle cx="142" cy="170" r="6" fill="'+SK+'" stroke="#222"/>'
  +'<circle cx="100" cy="102" r="18" fill="'+SK+'" stroke="#222" stroke-width="2"/><path d="M80 98C80 76 120 76 120 98C112 90 88 90 80 98Z" fill="'+t.d+'" stroke="#222" stroke-width="2"/><path d="M118 88C132 82 138 90 140 98" fill="none" stroke="'+t.d+'" stroke-width="5" stroke-linecap="round"/><circle cx="93" cy="104" r="1.8" fill="#222"/><circle cx="107" cy="104" r="1.8" fill="#222"/><path d="M95 112Q100 116 105 112" fill="none" stroke="#222" stroke-width="1.6"/>'
  +at(s,100,172,.5);
 } else if(r===11){ // caballo
  const hc=(s===1||s===3)?'#8a5a2e':'#f4efe3';
  b+='<path d="M52 222V258M70 224V260M118 224V260M136 222V256" stroke="'+hc+'" stroke-width="9" stroke-linecap="round"/><path d="M52 222V258M70 224V260M118 224V260M136 222V256" stroke="#222" stroke-width="1.4" fill="none" opacity=".35" stroke-linecap="round"/>'
  +'<ellipse cx="94" cy="206" rx="50" ry="24" fill="'+hc+'" stroke="#222" stroke-width="2.2"/><path d="M128 196C134 170 142 150 150 134L172 132L174 148L156 156C152 176 150 196 142 214Z" fill="'+hc+'" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M132 190C136 168 140 152 148 138" stroke="'+t.d+'" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="160" cy="142" r="2" fill="#222"/><path d="M46 200C34 204 30 216 36 226" fill="none" stroke="'+t.d+'" stroke-width="6" stroke-linecap="round"/>'
  +'<path d="M84 196H126L128 214H82Z" fill="'+t.d+'" opacity=".85"/>'
  +'<path d="M78 112H112L118 190H72Z" fill="'+t.m+'" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><path d="M112 128L136 160" stroke="'+t.m+'" stroke-width="12" stroke-linecap="round"/><circle cx="138" cy="164" r="6" fill="'+SK+'" stroke="#222"/>'
  +'<circle cx="95" cy="92" r="17" fill="'+SK+'" stroke="#222" stroke-width="2"/><path d="M76 88C78 66 112 66 114 88C106 80 84 80 76 88Z" fill="'+t.d+'" stroke="#222" stroke-width="2"/><path d="M76 86H112" stroke="#222" stroke-width="2"/><circle cx="100" cy="95" r="1.8" fill="#222"/><path d="M96 103Q101 106 106 102" fill="none" stroke="#222" stroke-width="1.6"/>'
  +at(s,139,184,.5);
 } else { // rey
  b+='<rect x="64" y="130" width="72" height="110" rx="6" fill="'+t.d+'" opacity=".35"/><path d="M60 138H140L152 246H48Z" fill="'+t.m+'" stroke="#222" stroke-width="2.4" stroke-linejoin="round"/><path d="M88 138L100 190L112 138Z" fill="#fffaf0" stroke="#222" stroke-width="1.8"/><path d="M100 190V244" stroke="'+t.d+'" stroke-width="3"/>'
  +'<path d="M62 142L50 190M138 142L150 190" stroke="'+t.m+'" stroke-width="15" stroke-linecap="round"/><circle cx="50" cy="194" r="7" fill="'+SK+'" stroke="#222"/><circle cx="150" cy="194" r="7" fill="'+SK+'" stroke="#222"/>'
  +'<path d="M72 112C72 140 128 140 128 112Z" fill="#cfcfcf" stroke="#222" stroke-width="2"/>'
  +'<circle cx="100" cy="102" r="19" fill="'+SK+'" stroke="#222" stroke-width="2"/><path d="M84 110C86 134 114 134 116 110C108 120 92 120 84 110Z" fill="#e8e8e8" stroke="#222" stroke-width="1.8"/><circle cx="93" cy="100" r="1.9" fill="#222"/><circle cx="107" cy="100" r="1.9" fill="#222"/><path d="M85 92C90 88 95 88 97 90M103 90C105 88 110 88 115 92" fill="none" stroke="#777" stroke-width="2"/>'
  +'<path d="M80 86L82 62L91 74L100 56L109 74L118 62L120 86Z" fill="#f0b82f" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/><circle cx="100" cy="76" r="3" fill="'+t.m+'" stroke="#222"/>'
  +'<path d="M150 200V120" stroke="#6e4410" stroke-width="5" stroke-linecap="round"/>'+at(s,150,104,.5);
 }
 return b;
}
function face(card){
 const s=Math.floor(card/10),r=RK[card%10],t=TH[s];let b='';
 if(r===1){
  b+='<circle cx="100" cy="155" r="62" fill="'+t.bg+'" stroke="'+t.c+'" stroke-width="2.4"/><circle cx="100" cy="155" r="54" fill="none" stroke="'+t.c+'" stroke-width="1.4" stroke-dasharray="3 4"/>'+at(s,100,155,1.7)
  +'<path d="M40 238Q100 258 160 238L154 262Q100 276 46 262Z" fill="'+t.m+'" stroke="'+t.d+'" stroke-width="2"/><text x="100" y="260" font-family="Georgia,serif" font-weight="700" font-size="15" letter-spacing="2" text-anchor="middle" fill="#fffaf0">'+NAMES[s].toUpperCase()+'</text>';
 } else if(r<=7){
  for(const p of L[r])b+=at(s,p[0],p[1],r>=6?.92:1);
 } else b=fig(r,s,t);
 return frame(t,b,r);
}
function back(){
 let p='';for(let y=0;y<9;y++)for(let x=0;x<6;x++)p+='<path d="M'+(22+x*31)+' '+(26+y*31)+'l11 11l-11 11l-11-11z" fill="none" stroke="#e8c76a" stroke-width="1.5" opacity=".85"/>';
 return '<rect x=".8" y=".8" width="198.4" height="308.4" rx="14" fill="#fffaf0" stroke="#2a2a2a" stroke-width="1.6"/><rect x="10" y="10" width="180" height="290" rx="8" fill="#1f3f8f"/><rect x="18" y="18" width="164" height="274" rx="5" fill="#27499f" stroke="#e8c76a" stroke-width="2"/>'+p+'<ellipse cx="100" cy="155" rx="34" ry="46" fill="#1f3f8f" stroke="#e8c76a" stroke-width="3"/><circle cx="100" cy="155" r="17" fill="#e8c76a" stroke="#7a4d0e" stroke-width="2"/><circle cx="100" cy="155" r="8" fill="#c8302c"/>';
}
const cache={};
window.CARD={
 svg(c,cls){const k=c<0?'b':c;return '<svg class="'+(cls||'')+'" viewBox="0 0 200 310" xmlns="http://www.w3.org/2000/svg">'+(cache[k]||(cache[k]=c<0?back():face(c)))+'</svg>'},
 name(c){const r=RK[c%10];return (r===10?'sota':r===11?'caballo':r===12?'rey':r===1?'as':r)+' de '+NAMES[Math.floor(c/10)]}
};
})();
