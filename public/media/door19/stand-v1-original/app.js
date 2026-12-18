'use strict';
// Relative Pfade, damit das Türchen auch in GitHub-Pages-Unterordnern funktioniert.
const assets = {
  "f5": "../blumenladen/assets/blumen/lavendel.webp",
  "r8": "../blumenladen/assets/rosen/elfenbein.webp",
  "f6": "../blumenladen/assets/blumen/lilien.webp",
  "r0": "../blumenladen/assets/rosen/samtrot.webp",
  "f4": "../blumenladen/assets/blumen/hortensien.webp",
  "r1": "../blumenladen/assets/rosen/bordeaux.webp",
  "r2": "../blumenladen/assets/rosen/rose.webp",
  "r4": "../blumenladen/assets/rosen/pfirsich.webp",
  "f2": "../blumenladen/assets/blumen/sonnenblume.webp",
  "f0": "../blumenladen/assets/blumen/rosen.webp",
  "f8": "../blumenladen/assets/blumen/mohn.webp",
  "front": "../blumenladen/assets/fassade.webp",
  "r5": "../blumenladen/assets/rosen/koralle.webp",
  "bow4": "../blumenladen/assets/schleifen/karo.webp",
  "bow0": "../blumenladen/assets/schleifen/rose.webp",
  "r6": "../blumenladen/assets/rosen/apricot.webp",
  "song": "../blumenladen/assets/roar.mp3",
  "f9": "../blumenladen/assets/blumen/narzissen.webp",
  "r9": "../blumenladen/assets/rosen/flieder.webp",
  "bow1": "../blumenladen/assets/schleifen/rot.webp",
  "f1": "../blumenladen/assets/blumen/tulpen.webp",
  "r3": "../blumenladen/assets/rosen/blush.webp",
  "r7": "../blumenladen/assets/rosen/buttergelb.webp",
  "f7": "../blumenladen/assets/blumen/margeriten.webp",
  "bow3": "../blumenladen/assets/schleifen/spitze.webp",
  "counter": "../blumenladen/assets/theke.webp",
  "f3": "../blumenladen/assets/blumen/pfingstrosen.webp",
  "bow2": "../blumenladen/assets/schleifen/kordel.webp"
};
const $=i=>document.getElementById(i);
// Namen und Reihenfolge der Blumensorten. Die Hotspots folgen der gleichen Reihenfolge.
const flowerNames=['Rosen','Tulpen','Sonnenblume','Pfingstrosen','Hortensien','Lavendel','Lilien','Margeriten','Mohn','Narzissen'];
const roseNames=['Samtrot','Bordeaux','Rosé','Blush','Pfirsich','Koralle','Apricot','Buttergelb','Elfenbein','Flieder'];
const bowNames=['Rosé','Rot','Kordel','Spitze','Karo'];
const papers=[['Kraft','#c7aa83','#a28763','#ead2a9'],['Creme','#e8ddc6','#b6a78b','#fbefd7'],['Rosa','#d8a6ac','#ab7580','#f6cdd0']];
const examples=['f1','r0','f3','r8','f7','f5','f5'];
const spots=[[0,162],[.26,145],[-.26,146],[.53,164],[-.49,162],[.38,112],[-.41,117],[.13,131],[-.14,136],[.64,125],[-.61,129],[.04,109]];
let stems=[], selectedPaper=0, selectedBow=1, wrapped=false, greeted=false, entering=false, ac, lastUrl=null, raf=0, token=0;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const imgs={};
function src(id){const im=new Image();im.src=assets[id];imgs[id]=im;im.addEventListener('load',()=>render());return im}
['f0','f1','f2','f3','f4','f5','f6','f7','f8','f9',...roseNames.map((_,i)=>'r'+i),...bowNames.map((_,i)=>'bow'+i)].forEach(src);
$('frontImg').src=assets.front;$('counterImg').src=assets.counter;
const song=$('song');
function pulse(){
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac ||= new A();ac.resume().then(()=>{const t=ac.currentTime;[1318.5,1760,2637].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),s=t+i*.035;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.06/(i+1),s+.007);g.gain.exponentialRampToValueAtTime(.001,s+.54);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+.56)})}).catch(()=>{})}catch{}
}
function enter(){
 if(entering||!$('shop').hidden)return;entering=true;pulse();$('entry').classList.add('opening');
 setTimeout(()=>{$('entry').hidden=true;$('entry').classList.remove('opening');$('shop').hidden=false;window.scrollTo(0,0);if(!greeted){$('music').showModal();$('play').focus()}else $('insideTitle').focus();entering=false;render()},reduce()?10:570);
}
$('door').onclick=$('enter').onclick=enter;
$('exit').onclick=()=>{song.pause();$('shop').hidden=true;$('entry').hidden=false;window.scrollTo(0,0);$('door').focus({preventScroll:true})};
function closeMusic(){greeted=true;$('music').close();$('insideTitle').focus({preventScroll:true})}
async function playSong(fromDialog=false){
 if(!song.getAttribute('src'))song.src=assets.song;
 try{await song.play();if(fromDialog)closeMusic()}catch{const str='Die Platte konnte nicht starten. Du kannst ohne Musik weitermachen.';if(fromDialog)$('audioError').textContent=str;else $('live').textContent=str}
}
$('play').onclick=$('deck').onclick=()=>playSong(true);$('skip').onclick=closeMusic;
$('music').addEventListener('cancel',e=>{e.preventDefault();closeMusic()});
$('toggleMusic').onclick=()=>song.paused?playSong():song.pause();
function audioState(){const on=!song.paused;document.body.classList.toggle('playing',on);$('toggleMusic').textContent=on?'Pause':'Auflegen';$('toggleMusic').setAttribute('aria-pressed',String(on))}
song.addEventListener('playing',audioState);song.addEventListener('pause',audioState);song.addEventListener('ended',audioState);
function btn(label,cls,asset){
 const b=document.createElement('button');b.type='button';b.className=cls;b.title=label;
 if(asset){const im=document.createElement('img');im.alt='';im.src=assets[asset];b.append(im)}
 const span=document.createElement('span');span.textContent=label;b.append(span);return b;
}
function say(s){$('live').textContent=s}
function add(id,name){
 if(stems.length===12){say('Zwölf Stiele passen ins Papier. Nimm einen heraus, wenn du noch etwas ändern möchtest.');return}
 token++;stems.push(id);wrapped=false;say(name+' hinzugefügt · '+stems.length+' von 12');render();
}
function choose(i,fromArt){
 if(i===0){$('rosePanel').hidden=false;if(fromArt)$('rosePanel').scrollIntoView({block:'nearest',behavior:reduce()?'instant':'smooth'});$('roseColors').firstElementChild?.focus({preventScroll:true});return}
 add('f'+i,flowerNames[i]);
}
// Klickflächen über den zehn Eimern, von links nach rechts. Werte: x, y, Breite, Höhe in % des Thekenbilds.
const locations=[[6.286,60.014,8.987,24.345],[15.273,60.014,8.416,24.345],[23.688,60.014,9.558,24.345],[33.247,60.014,8.987,24.345],[42.234,60.014,9.247,24.345],[51.481,60.014,7.844,24.345],[59.325,60.014,9.091,24.345],[68.416,60.014,8.156,24.345],[76.571,60.014,8.312,24.345],[84.883,60.014,8.623,24.345]];
flowerNames.forEach((name,i)=>{
 const b=btn(name,'flower','f'+i);b.onclick=()=>choose(i,false);$('flowerTypes').append(b);
 const h=document.createElement('button');h.className='hotspot';h.type='button';h.setAttribute('aria-label',name+' im Regal wählen');const [x,y,w,hgt]=locations[i];Object.assign(h.style,{left:x+'%',top:y+'%',width:w+'%',height:hgt+'%'});h.onclick=()=>choose(i,true);$('art').append(h);
});
roseNames.forEach((name,i)=>{const b=btn(name,'roseOption','r'+i);b.onclick=()=>add('r'+i,'Rose in '+name);$('roseColors').append(b)});
papers.forEach(([name,color],i)=>{const b=btn(name,'');const sw=document.createElement('i');sw.className='paperdot';sw.style.setProperty('--color',color);b.prepend(sw);b.onclick=()=>{selectedPaper=i;render()};$('papers').append(b)});
bowNames.forEach((name,i)=>{const b=btn(name,'','bow'+i);b.onclick=()=>{selectedBow=i;render()};$('ribbons').append(b)});
$('undo').onclick=()=>{if(stems.length){token++;stems.pop();wrapped=false;say('Letzten Stiel entfernt.');render();if(!stems.length)$('sample').focus({preventScroll:true})}};
$('reset').onclick=()=>{token++;stems=[];wrapped=false;say('Der Bindetisch ist wieder frei.');render();$('sample').focus({preventScroll:true})};
$('sample').onclick=()=>{token++;stems=examples.slice();wrapped=false;say('Beispiel übernommen. Du kannst Stiele hinzufügen oder herausnehmen.');render()};
$('goBench').onclick=()=>{$('bench').scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'})};
function shape(c,coords,fill,stroke='#85664b',w=1.4){
 c.beginPath();coords.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function drawBouquet(c,list,wrap,scale=1){
 c.save();c.scale(scale,scale);
 const [name,base,shade,light]=papers[selectedPaper], tieY=335, cx=290;
 const g=c.createRadialGradient(cx,335,0,cx,335,125);g.addColorStop(0,'rgba(91,61,34,.16)');g.addColorStop(1,'rgba(91,61,34,0)');c.save();c.translate(cx,335);c.scale(1,.22);c.translate(-cx,-335);c.fillStyle=g;c.fillRect(150,205,280,265);c.restore();
 if(wrap){shape(c,[[167,207],[222,187],[286,149],[336,182],[411,196],[304,393],[269,397]],light);shape(c,[[169,207],[224,189],[283,235],[267,373]],base,shade,1)}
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
  shape(c,[[170,223],[214,244],[287,270],[305,390],[279,405],[264,390]],grad,shade,1.8);
  shape(c,[[407,212],[372,245],[318,289],[293,385],[277,404],[306,393]],base,shade,1.8);
  c.beginPath();c.moveTo(187,231);c.quadraticCurveTo(228,270,271,365);c.moveTo(387,232);c.quadraticCurveTo(344,280,309,373);c.strokeStyle=light;c.lineWidth=1.2;c.stroke();
  const bow=imgs['bow'+selectedBow];if(bow?.complete&&bow.naturalWidth)c.drawImage(bow,249,316,81,81*bow.naturalHeight/bow.naturalWidth);
 }
 c.restore();
}
function fillCanvas(id,list,wrap,thumbnail=false){
 const el=$(id),c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);
 if(thumbnail){c.save();c.translate(-17,-9);drawBouquet(c,list,wrap,.265);c.restore()}
 else{c.save();c.translate(-38,-51);drawBouquet(c,list,wrap,1.13);c.restore()}
}
function render(){
 if(raf)cancelAnimationFrame(raf);
 raf=requestAnimationFrame(()=>{
  const actual=!!stems.length,list=actual?stems:examples;
  fillCanvas('canvas',list,wrapped||!actual);
  fillCanvas('mini',list,wrapped||!actual,true);
  $('canvasTitle').textContent=actual?(wrapped?'Gebundenes Bouquet':'Dein Bouquet · '+stems.length+'/12'):'Beispielstrauß';
  $('stageStatus').textContent=actual?(wrapped?'Von dir zusammengestellt.':'Dein Strauß ist noch offen. Papier und Schleife kannst du unten wählen.'):'Such dir eine Blume aus, dann ist der Bindetisch deiner.';
  $('countMini').textContent=actual?stems.length+' von 12 Stielen':'Noch kein Stiel gewählt';
  $('undo').disabled=$('reset').disabled=$('bind').disabled=!actual;
  [...$('papers').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===selectedPaper));
  [...$('ribbons').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===selectedBow));
 });
}
$('bind').onclick=()=>{if(!stems.length)return;const t=++token;wrapped=true;render();$('canvas').animate(reduce()?[]:[{transform:'scale(.98)',opacity:.78},{transform:'scale(1)',opacity:1}],{duration:480,easing:'ease-out'});setTimeout(()=>{if(t!==token||$('shop').hidden)return;fillCanvas('noteCanvas',stems,true);$('exportStatus').textContent='';$('note').showModal();$('save').focus()},reduce()?10:500)};
function edit(){$('note').close();wrapped=false;render();$('bind').focus({preventScroll:true})}
$('edit').onclick=edit;$('note').addEventListener('cancel',e=>{e.preventDefault();edit()});
$('save').onclick=()=>{
 const c=document.createElement('canvas');c.width=1080;c.height=1320;const ctx=c.getContext('2d');ctx.scale(2,2);
 ctx.fillStyle='#fbf8ee';ctx.fillRect(0,0,540,660);ctx.strokeStyle='#a88c72';ctx.lineWidth=1;ctx.strokeRect(19,19,502,622);ctx.strokeStyle='#d5c1a8';ctx.strokeRect(25,25,490,610);
 ctx.textAlign='center';ctx.fillStyle='#8b2538';ctx.font='600 11px sans-serif';ctx.fillText('WEST 4TH STREET   ·   NEW YORK',270,58);
 ctx.fillStyle='#30271f';ctx.font='48px Georgia';ctx.fillText('Blumen für dich.',270,118);
 ctx.save();ctx.translate(-48,93);drawBouquet(ctx,stems,true,1.10);ctx.restore();
 ctx.fillStyle='#852f3c';ctx.font='italic 22px Georgia';ctx.fillText('Für dich, aus der Ferne.',270,581);ctx.fillStyle='#6b5142';ctx.font='600 11px sans-serif';ctx.fillText('19. DEZEMBER  ·  NEW YORK FLOWER SHOP',270,617);
 c.toBlob(blob=>{if(!blob){$('exportStatus').textContent='Das Bild ließ sich nicht speichern.';return}if(lastUrl)URL.revokeObjectURL(lastUrl);lastUrl=URL.createObjectURL(blob);const a=document.createElement('a');a.href=lastUrl;a.download='Mein-New-York-Bouquet.png';document.body.append(a);a.click();a.remove();const l=document.createElement('a');l.href=lastUrl;l.target='_blank';l.rel='noopener';l.textContent='Bild öffnen';$('exportStatus').replaceChildren('Falls kein Download startet: ',l)},'image/png');
};
render();
