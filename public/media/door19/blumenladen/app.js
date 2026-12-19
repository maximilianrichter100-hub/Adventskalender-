'use strict';
// Relative Pfade, damit das Türchen auch in GitHub-Pages-Unterordnern funktioniert.
const assets = {
  "f5": "assets/blumen/lavendel.webp",
  "r8": "assets/rosen/elfenbein.webp",
  "f6": "assets/blumen/lilien.webp",
  "r0": "assets/rosen/samtrot.webp",
  "f4": "assets/blumen/hortensien.webp",
  "r1": "assets/rosen/bordeaux.webp",
  "r2": "assets/rosen/rose.webp",
  "r4": "assets/rosen/pfirsich.webp",
  "f2": "assets/blumen/sonnenblume.webp",
  "f0": "assets/blumen/rosen.webp",
  "f8": "assets/blumen/mohn.webp",
  "front": "assets/fassade.webp",
  "r5": "assets/rosen/koralle.webp",
  "bow4": "assets/schleifen/karo.webp",
  "bow0": "assets/schleifen/rose.webp",
  "r6": "assets/rosen/apricot.webp",
  "song": "assets/roar.mp3",
  "f9": "assets/blumen/narzissen.webp",
  "r9": "assets/rosen/flieder.webp",
  "bow1": "assets/schleifen/rot.webp",
  "f1": "assets/blumen/tulpen.webp",
  "r3": "assets/rosen/blush.webp",
  "r7": "assets/rosen/buttergelb.webp",
  "f7": "assets/blumen/margeriten.webp",
  "bow3": "assets/schleifen/spitze.webp",
  "counter": "assets/theke.webp",
  "f3": "assets/blumen/pfingstrosen.webp",
  "bow2": "assets/schleifen/kordel.webp"
};
const $=i=>document.getElementById(i);
// Namen und Reihenfolge der Blumensorten. Die Hotspots folgen der gleichen Reihenfolge.
const flowerNames=['Rosen','Tulpen','Sonnenblume','Pfingstrosen','Hortensien','Lavendel','Lilien','Margeriten','Mohn','Narzissen'];
const roseNames=['Samtrot','Bordeaux','Rosé','Blush','Pfirsich','Koralle','Apricot','Buttergelb','Elfenbein','Flieder'];
const bowNames=['Rosé','Rot','Kordel','Spitze','Karo'];
const papers=[['Kraft','#c7aa83','#a28763','#ead2a9'],['Creme','#e8ddc6','#b6a78b','#fbefd7'],['Rosa','#d8a6ac','#ab7580','#f6cdd0']];
const examples=['f1','r0','f3','r8','f7','f5','f5'];
const spots=[[0,162],[.26,145],[-.26,146],[.53,164],[-.49,162],[.38,112],[-.41,117],[.13,131],[-.14,136],[.64,125],[-.61,129],[.04,109]];
let noPaper=false, paperPicked=false, cardText='', stems=[], selectedPaper=0, selectedBow=-1, ac, lastUrl=null, raf=0, tab=0, roseMode=false;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const imgs={};
function src(id){const im=new Image();im.src=assets[id];imgs[id]=im;im.addEventListener('load',()=>render());return im}
['f0','f1','f2','f3','f4','f5','f6','f7','f8','f9',...roseNames.map((_,i)=>'r'+i),...bowNames.map((_,i)=>'bow'+i)].forEach(src);
$('frontImg').src=assets.front;$('counterImg').src=assets.counter;

// ── Musik ──
const song=$('song');
function bell(){
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac ||= new A();ac.resume().then(()=>{const t=ac.currentTime;[1318.5,1760,2637].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),s=t+i*.035;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.06/(i+1),s+.007);g.gain.exponentialRampToValueAtTime(.001,s+.54);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+.56)})}).catch(()=>{})}catch{}
}
function playSong(){if(!song.getAttribute('src'))song.src=assets.song;song.play().catch(()=>toast('Musik konnte nicht starten'))}
function audioState(){const on=!song.paused;document.body.classList.toggle('playing',on);$('musicLabel').textContent=on?'Musik aus':'Musik an';$('toggleMusic').setAttribute('aria-pressed',String(on))}
song.addEventListener('playing',audioState);song.addEventListener('pause',audioState);
$('toggleMusic').onclick=()=>song.paused?playSong():song.pause();

let tt=0;function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),1500)}

// ── Ablauf: Start → Tresen → Konfigurator ──
function show(id){['sWelcome','sCounter','sConfig'].forEach(x=>$(x).hidden=x!==id);window.scrollTo(0,0);render()}
$('enter').onclick=()=>{bell();playSong();show('sCounter')};
$('start').onclick=()=>{show('sConfig');setTab(0)};
$('back').onclick=()=>{if(roseMode){roseMode=false;return setTab(0)}if(tab>0)return setTab(tab-1);show('sCounter')};

// Schritte: 0 Blumen · 1 Papier · 2 Schleife · 3 Fertig
const done=()=>[stems.length>0,paperPicked,selectedBow>=0,false];
const TASKS=[
 ['Tippe auf eine Blume – jeder Tipp legt einen Stiel in den Strauß.','Bis zu 12 Stiele. Mehrmals tippen = mehrere.'],
 ['Wähle das Papier für deinen Strauß.','Oder „Ohne“, wenn er frei bleiben soll.'],
 ['Wähle eine Schleife.','Optional: ein Kärtchen zum Reinstecken.'],
 ['Dein Strauß ist fertig.','Speichere ihn als Bild auf deinem Handy.'],
];
const NEXT=['Weiter zum Papier','Weiter zur Schleife','Strauß binden','An Maxi schicken & speichern'];
function setTab(t){
 tab=t;if(t!==0)roseMode=false;
 $('optFlowers').hidden=!(t===0&&!roseMode);$('optRoses').hidden=!(t===0&&roseMode);
 $('optPapers').hidden=t!==1;$('optBows').hidden=t!==2;$('optDone').hidden=t!==3;
 if(t===3)$('exportStatus').textContent='';
 render();
}
[...$('tabs').children].forEach((b,i)=>b.onclick=()=>{const d=done();if(i===0||d.slice(0,i).every(Boolean))setTab(i)});
$('next').onclick=()=>{if(tab===3){sendMaxi();return savePng()}setTab(tab+1);if(tab===3){$('stage').classList.remove('pop');void $('stage').offsetWidth;$('stage').classList.add('pop')}};

// ── Auswahl-Kacheln ──
function tile(label,asset){
 const b=document.createElement('button');b.type='button';b.title=label;
 if(asset){const im=document.createElement('img');im.alt='';im.src=assets[asset];b.append(im)}
 const span=document.createElement('span');span.textContent=label;b.append(span);return b;
}
function bump(){$('stage').classList.remove('pop');void $('stage').offsetWidth;$('stage').classList.add('pop')}
function add(id,name){
 if(stems.length===12){toast('Voll! 12 Stiele passen rein.');return}
 stems.push(id);bump();toast(name+' · '+stems.length+'/12');render();
}
$('undo').onclick=()=>{if(!stems.length)return;stems.pop();toast('Letzte Blume entfernt');render()};
flowerNames.forEach((name,i)=>{
 const b=tile(i===0?'Rosen ›':name,'f'+i);b.dataset.id='f'+i;
 b.onclick=()=>{if(i===0){roseMode=true;return setTab(0)}add('f'+i,name)};$('optFlowers').append(b);
});
{const back=tile('‹ Zurück');back.className='backTile';back.onclick=()=>{roseMode=false;setTab(0)};$('optRoses').append(back)}
roseNames.forEach((name,i)=>{const b=tile(name,'r'+i);b.dataset.id='r'+i;b.onclick=()=>add('r'+i,'Rose '+name);$('optRoses').append(b)});
{const b=tile('Ohne');const sw=document.createElement('i');sw.className='paperdot none';b.prepend(sw);b.onclick=()=>{noPaper=true;paperPicked=true;bump();render()};$('optPapers').append(b)}
papers.forEach(([name,color],i)=>{const b=tile(name);const sw=document.createElement('i');sw.className='paperdot';sw.style.setProperty('--color',color);b.prepend(sw);b.onclick=()=>{selectedPaper=i;noPaper=false;paperPicked=true;bump();render()};$('optPapers').append(b)});
bowNames.forEach((name,i)=>{const b=tile(name,'bow'+i);b.onclick=()=>{selectedBow=i;bump();render()};$('optBows').append(b)});
['Maxi','I love you'].forEach(t=>{const b=tile('Kärtchen');b.dataset.card=t;const p=document.createElement('em');p.className='cardTile';p.textContent=t;b.prepend(p);b.onclick=()=>{cardText=cardText===t?'':t;if(selectedBow<0)selectedBow=1;bump();render()};$('optBows').append(b)});

// ── Zeichnen ──
function shape(c,coords,fill,stroke='#85664b',w=1.4){
 c.beginPath();coords.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function drawBouquet(c,list,wrap,scale=1,withBow=true){
 c.save();c.scale(scale,scale);
 const [name,base,shade,light]=papers[selectedPaper], tieY=335, cx=290;
 const g=c.createRadialGradient(cx,335,0,cx,335,125);g.addColorStop(0,'rgba(91,61,34,.16)');g.addColorStop(1,'rgba(91,61,34,0)');c.save();c.translate(cx,335);c.scale(1,.22);c.translate(-cx,-335);c.fillStyle=g;c.fillRect(150,205,280,265);c.restore();
 if(wrap&&!noPaper){shape(c,[[146,228],[222,190],[286,152],[336,184],[434,220],[304,393],[269,397]],light);shape(c,[[148,230],[224,196],[283,245],[267,373]],base,shade,1)}
 // The upper sprays go behind facing blooms; all stems share one binding point.
 const z=[8,9,10,11,3,4,0,1,2,5,6,7];
 for(const j of z){
  if(j>=list.length)continue;
  const i=list[j],im=imgs[i];if(!im?.complete||!im.naturalWidth)continue;
  const [ang,h]=spots[j];let height=(h+39)*(i==='f5'?1.12:1);let width=height*(im.naturalWidth/im.naturalHeight);
  width=Math.min(width,171);
  c.save();c.translate(cx+(j%3-1)*6,tieY+(j%3-1)*4);c.rotate(ang);c.drawImage(im,-width*.50,-height,width,height);c.restore();
 }
 if(wrap){
  const grad=c.createLinearGradient(177,268,355,369);grad.addColorStop(0,light);grad.addColorStop(.7,base);grad.addColorStop(1,shade);
  if(!noPaper){shape(c,[[146,232],[222,244],[304,266],[305,390],[279,405],[264,390]],grad,shade,1.8);
  shape(c,[[434,226],[360,244],[280,270],[293,385],[277,404],[306,393]],base,shade,1.8);
  c.beginPath();c.moveTo(172,244);c.quadraticCurveTo(226,282,271,365);c.moveTo(410,240);c.quadraticCurveTo(350,286,309,373);c.strokeStyle=light;c.lineWidth=1.2;c.stroke();}
  if(withBow&&cardText){c.save();c.strokeStyle='#5d7a3a';c.lineWidth=2.2;c.beginPath();c.moveTo(318,330);c.lineTo(352,176);c.stroke();c.translate(356,160);c.rotate(.12);c.fillStyle='#fff';c.strokeStyle='#e10600';c.lineWidth=2;const w=c.measureText?Math.max(70,cardText.length*11+26):100;c.beginPath();c.roundRect?c.roundRect(-w/2,-20,w,36,6):c.rect(-w/2,-20,w,36);c.fill();c.stroke();c.fillStyle='#e10600';c.font='italic 700 19px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(cardText,0,-1);c.restore()}
  const bow=withBow&&imgs['bow'+selectedBow];if(bow?.complete&&bow.naturalWidth)c.drawImage(bow,249,316,81,81*bow.naturalHeight/bow.naturalWidth);
 }
 c.restore();
}
function fillCanvas(id,list,wrap,bow){
 const el=$(id),c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);
 if(!list.length)return;
 c.save();c.translate(-38,-51);drawBouquet(c,list,wrap,1.13,bow);c.restore();
}
function render(){
 if(raf)cancelAnimationFrame(raf);
 raf=requestAnimationFrame(()=>{
  const n=stems.length,d=done();
  const sp=selectedPaper,sb=selectedBow;
  if(sp<0)selectedPaper=0;if(sb<0)selectedBow=0;
  fillCanvas('canvas',stems,sp>=0&&paperPicked||sb>=0,sb>=0);
  selectedPaper=sp;selectedBow=sb;
  $('empty').hidden=n>0;
  $('count').textContent=n?n+' / 12 Stiele':'';
  $('undo').hidden=!(n&&tab===0);
  $('task').innerHTML=(roseMode?'Welche Farbe sollen deine Rosen haben?<small>Jeder Tipp legt eine Rose in dieser Farbe dazu.</small>':TASKS[tab][0]+'<small>'+TASKS[tab][1]+'</small>');
  [...$('tabs').children].forEach((b,i)=>{b.classList.toggle('now',i===tab);b.classList.toggle('ok',!!d[i]&&i!==tab);b.disabled=i>0&&!d.slice(0,i).every(Boolean)});
  $('next').textContent=NEXT[tab];$('next').disabled=tab<3&&!d[tab];
  const cnt={};stems.forEach(s=>cnt[s]=(cnt[s]||0)+1);
  const roses=stems.filter(s=>s[0]==='r').length;
  document.querySelectorAll('#optFlowers button,#optRoses button').forEach(b=>{const id=b.dataset.id;if(!id)return;let k=id==='f0'?roses:cnt[id]||0;let badge=b.querySelector('b');if(k){if(!badge){badge=document.createElement('b');b.append(badge)}badge.textContent=k}else badge?.remove()});
  [...$('optPapers').children].forEach((b,i)=>b.setAttribute('aria-pressed',paperPicked&&(i===0?noPaper:!noPaper&&i-1===selectedPaper)));
  [...$('optBows').children].forEach((b,i)=>b.setAttribute('aria-pressed',b.dataset.card?cardText===b.dataset.card:i===selectedBow));
 });
}

// ── Bild speichern ──
function savePng(){
 const c=document.createElement('canvas');c.width=1080;c.height=1320;const ctx=c.getContext('2d');ctx.scale(2,2);
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,540,660);ctx.strokeStyle='#a88c72';ctx.lineWidth=1;ctx.strokeRect(19,19,502,622);ctx.strokeStyle='#d5c1a8';ctx.strokeRect(25,25,490,610);
 ctx.textAlign='center';ctx.fillStyle='#e10600';ctx.font='600 11px sans-serif';ctx.fillText('WEST 4TH STREET   ·   NEW YORK',270,58);
 ctx.fillStyle='#30271f';ctx.font='48px Georgia';ctx.fillText('Blumen für dich.',270,118);
 ctx.save();ctx.translate(-48,93);drawBouquet(ctx,stems,true,1.10);ctx.restore();
 ctx.fillStyle='#e10600';ctx.font='italic 20px Georgia';ctx.fillText('Good morning! Wenn du das liest, schick’s mir.',270,581);ctx.fillStyle='#6b5142';ctx.font='600 11px sans-serif';ctx.fillText('19. DEZEMBER  ·  NEW YORK FLOWER SHOP',270,617);
 c.toBlob(blob=>{if(!blob){$('exportStatus').textContent='Das Bild ließ sich nicht speichern.';sendText();return}sendImage(blob);if(lastUrl)URL.revokeObjectURL(lastUrl);lastUrl=URL.createObjectURL(blob);const a=document.createElement('a');a.href=lastUrl;a.download='Mein-New-York-Bouquet.png';document.body.append(a);a.click();a.remove();const l=document.createElement('a');l.href=lastUrl;l.target='_blank';l.rel='noopener';l.textContent='Bild öffnen';$('exportStatus').replaceChildren('Gespeichert. Falls nichts passiert: ',l)},'image/png');
}
show('sWelcome');

let msg='';
const NTFY='https://ntfy.sh/maxis-koffer-angelina-2512';
function sendMaxi(){
 const names=stems.map(id=>id[0]==='r'?'Rose '+roseNames[+id.slice(1)]:flowerNames[+id.slice(1)]);
 msg='Angelinas Lieblingsstrauß:\n'+names.join(', ')+'\nPapier: '+(noPaper?'ohne':papers[selectedPaper][0])+'\nSchleife: '+(bowNames[selectedBow]||'–')+(cardText?'\nKärtchen: '+cardText:'');
}
function sendText(){fetch(NTFY+'?title='+encodeURIComponent('Tür 19: Angelinas Strauß')+'&tags=bouquet',{method:'POST',body:msg}).then(()=>toast('An Maxi geschickt')).catch(()=>{})}
function sendImage(blob){
 fetch(NTFY+'?filename=Angelinas-Strauss.png&title='+encodeURIComponent('Tür 19: Angelinas Strauß')+'&tags=bouquet&message='+encodeURIComponent(msg),{method:'PUT',body:blob})
  .then(r=>{if(!r.ok)throw 0;toast('An Maxi geschickt')}).catch(sendText);
}
// Platte am Tresen
$('deck').onclick=()=>song.paused?playSong():song.pause();
