/* Türchen 24 – Ablauf: Start → Intro → 23 Mitmach-Stories → Zahlen → Abschalten → Countdown */
const $=id=>document.getElementById(id);
const Q=new URLSearchParams(location.search);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pnow=()=>performance.now();

/* ---------- Audio ---------- */
let AC=null,MG=null,SFXG=null;const BUF={};
function ac(){if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}try{AC=new (window.AudioContext||window.webkitAudioContext)();SFXG=AC.createGain();SFXG.gain.value=1;SFXG.connect(AC.destination);}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;}
const SFX=['sparkle','whoosh','rip','star','boom','clicks','foil','knock','creak','rumble'];
function loadSfx(){const a=ac();if(!a)return;SFX.forEach(n=>{fetch(`../sfx/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b,d=>BUF[n]=d,()=>{})).catch(()=>{});});}
function sfx(n,v=.8,rate=1){const a=ac();if(!a||!BUF[n])return;const s=a.createBufferSource(),g=a.createGain();s.buffer=BUF[n];s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(SFXG);s.start();}
function tone(f,d,v,type,at){const a=ac();if(!a)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.06,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(SFXG);o.start(t);o.stop(t+d+.05);}
function chime(){[1046,1318,1568].forEach((f,i)=>tone(f,.9,.05,'sine',i*.07));}
function thunk(){const a=ac();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(SFXG);o.start(t);o.stop(t+.25);}
function beat(){thunk();setTimeout(thunk,260);}
function noise(d,f,v,type){const a=ac();if(!a)return;const len=a.sampleRate*d|0,b=a.createBuffer(1,len,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<len;i++)c[i]=(Math.random()*2-1)*(1-i/len);const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=b;fl.type=type||'bandpass';fl.frequency.value=f||2000;g.gain.value=v||.2;s.connect(fl);fl.connect(g);g.connect(SFXG);s.start();}
function drumroll(ms){const n=ms/45|0;for(let i=0;i<n;i++)setTimeout(()=>noise(.05,900,.08+.12*i/n,'lowpass'),i*45);}
function cheer(){noise(1.6,1400,.25);setTimeout(()=>noise(1.2,2200,.18),200);[523,659,784,1046].forEach((f,i)=>tone(f,.5,.06,'triangle',i*.09));}
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

const mus=$('mus');let musSrc=false;
function musicInit(){const a=ac();if(a&&!musSrc){try{const s=a.createMediaElementSource(mus);MG=a.createGain();MG.gain.value=1;s.connect(MG);MG.connect(a.destination);musSrc=true;}catch(e){}}}
function musVol(v,s){if(MG&&AC){MG.gain.cancelScheduledValues(AC.currentTime);MG.gain.setTargetAtTime(v,AC.currentTime,s||.25);}else{try{mus.volume=v}catch(e){}}}
function duck(on){musVol(on?.12:1,.15);}

function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));}

/* ---------- Konfetti (in einem Element) ---------- */
function confetti(host,n=90,cols){const c=document.createElement('canvas');c.className='conf';host.appendChild(c);const r=host.getBoundingClientRect(),k=2;c.width=r.width*k;c.height=r.height*k;const g=c.getContext('2d');g.scale(k,k);
  cols=cols||['#ff3b30','#ffcc00','#34c759','#007aff','#ff2d55','#fff'];const P=[];for(let i=0;i<n;i++)P.push({x:r.width/2+(Math.random()-.5)*40,y:r.height*.55,vx:(Math.random()-.5)*9,vy:-Math.random()*11-4,s:4+Math.random()*5,c:cols[i%cols.length],a:Math.random()*6,va:(Math.random()-.5)*.4});
  const t0=pnow();const f=()=>{const t=pnow()-t0;g.clearRect(0,0,r.width,r.height);for(const p of P){p.vy+=.32;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore();}if(t<2600)requestAnimationFrame(f);else c.remove();};requestAnimationFrame(f);}
const HEART='<svg viewBox="0 0 24 24"><path fill="#ff2d55" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.1-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
function hearts(host,x,y,n=8){for(let i=0;i<n;i++){const h=document.createElement('div');h.className='hrt';h.innerHTML=HEART;h.style.left=(x-13)+'px';h.style.top=(y-13)+'px';host.appendChild(h);
  const dx=(Math.random()-.5)*160,dy=-80-Math.random()*160,s=.6+Math.random()*.9,r=(Math.random()-.5)*60;
  h.animate([{transform:'scale(.2)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(${s}) rotate(${r}deg)`,opacity:0}],{duration:1100+Math.random()*500,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>h.remove();}}

/* ---------- Die 23 Türchen ---------- */
const D=[
 [1,'Für kalte Tage','Das allererste Video. So hat alles angefangen.','v','day1'],
 [2,'Mein Ranking für dich','Platz 1 bis 10. Rate mal, wer gewinnt.','v','day2'],
 [3,'Daily Vlog für dich','Ein ganz normaler Tag von mir.','v','day3'],
 [4,'Maxis Packliste','Eine Sache durftest du dir wünschen.','i'],
 [5,'Unsere Schneekugel','Einmal schütteln, und es schneit bei uns.','i'],
 [6,'Der Nikolaus war da','Hinter einer Tür wartet ein Stern.','i'],
 [7,'Limited Edition','Die Sammelkarte. Gibt’s nur einmal.','i'],
 [8,'Ab nach Florida','Der Boarding Pass für unseren Januar.','i'],
 [9,'Noch ein Ranking','Diesmal mit Überraschung.','v','day9'],
 [10,'Sticker-Glücksrad','Drehen, gewinnen, sammeln.','i'],
 [11,'Dein Glückskeks','Was das Glück für dich bereithält.','i'],
 [12,'Long-Distance Photobooth','Ein Fotostreifen: halb du, halb ich.','i'],
 [13,'Happy Sunday','Das prettiest girl I know.','v','day13'],
 [14,'Ranking-Duell','Wer kennt wen besser?','i'],
 [15,'Unser erster Weihnachtsbaum','Selbst geschmückt. Von uns zwei.','i'],
 [16,'Urlaubstag 2: Miami','Sonne, Strand und wir.','i'],
 [17,'Wer von uns beiden?','20 Fragen über uns.','i'],
 [18,'Ein Brief für dich','Tippen zum Öffnen.','i'],
 [19,'Blumen für dich','Ein ganzer Laden, nur für deinen Strauß.','i'],
 [20,'Air Hockey','Angelina gegen Maxi.','i'],
 [21,'Unsere Bucketlist','Smash or Pass mit der ganzen Welt.','i'],
 [22,'Wir in drei Tagen','Ein kleiner Film über uns zwei.','v','day22'],
 [23,'Wo bin ich?','Herzen über den Atlantik.','i']
];
const still=d=>`rc/s${String(d[0]).padStart(2,'0')}.jpg`;
D.forEach(d=>{const i=new Image();i.src=still(d);});

/* ---------- Start ---------- */
let started=false;
$('start').addEventListener('click',async()=>{if(started)return;started=true;ac();musicInit();loadSfx();tone(880,.4,.05);vib(20);
  try{mus.currentTime=0;musVol(1,.01);const pp=mus.play();if(pp)pp.catch(()=>{});}catch(e){}
  runIntro();});

async function runIntro(){show('intro');const ls=[...document.querySelectorAll('#intro .l')];ls.forEach(l=>l.className='l');
  for(let i=0;i<ls.length;i++){ls[i].classList.add('on');await wait(i===ls.length-1?2200:1900);ls[i].classList.replace('on','out');await wait(280);}
  runStories();}

/* ---------- Stories mit Mitmachen ---------- */
let si=0,doneN=0,slideTok=0,skipT=0,adv=false;
function buildBars(){$('bars').innerHTML=D.map(()=>'<i><b></b></i>').join('');}
function setBar(i,p){const b=$('bars').children[i];if(b)b.firstChild.style.width=(p*100)+'%';}
function pill(txt,ok){const p=$('pill');p.classList.remove('on','ok');if(!txt)return;setTimeout(()=>{p.innerHTML=txt;p.classList.toggle('ok',!!ok);p.classList.add('on');},ok?0:60);}
const HAND='<svg class="hand" viewBox="0 0 24 24"><path fill="#000" d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V10h.5v-.5a1.5 1.5 0 0 1 3 0V15c0 3.3-2.2 6-5.5 6h-1.2c-1.7 0-3.2-.8-4.2-2.1L5 14.6a1.4 1.4 0 0 1 2.1-1.8L9 14.5z"/></svg>';
const CHECK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function setSlide(i){i=clamp(i,0,D.length-1);adv=false;si=i;const tok=++slideTok;const d=D[i];const card=$('card');
  [...$('bars').children].forEach((b,k)=>b.firstChild.style.width=k<i?'100%':'0');
  clearTimeout(skipT);$('skip').classList.remove('on');pill('');
  card.classList.remove('in','go');void card.offsetWidth;
  card.querySelectorAll('video').forEach(v=>{try{v.pause();if(v.srcObject)v.srcObject.getTracks().forEach(t=>t.stop());}catch(e){}});stopCam();
  card.innerHTML=d[3]==='v'?`<video class="m" poster="${still(d)}" src="rc/${d[4]}.mp4" muted playsinline autoplay loop preload="auto"></video>`:`<img class="m kb" src="${still(d)}" alt="">`;
  card.classList.add('in');
  $('sbg').style.backgroundImage=`url(${still(d)})`;
  const cap=$('cap');cap.classList.remove('in');void cap.offsetWidth;
  cap.innerHTML=`<div class="d">Türchen ${d[0]} · ${d[0]}. Dezember</div><div class="h">${d[1]}</div><div class="x">${d[2]}</div>`;cap.classList.add('in');
  const v=card.querySelector('video');if(v)v.play().catch(()=>{});
  sfx('whoosh',.35,1.1);setBar(i,.15);
  setTimeout(()=>{if(tok!==slideTok)return;startAct(i,tok);},1300);
  skipT=setTimeout(()=>{if(tok===slideTok)$('skip').classList.add('on');},9000);}

function startAct(i,tok){const card=$('card');const L=document.createElement('div');L.className='act';L.style.setProperty('--s',Math.min(1.1,card.getBoundingClientRect().width/320).toFixed(3));card.appendChild(L);setBar(i,.45);
  let fin=false;
  const h={L,card,media:card.querySelector('.m'),tok,
    alive:()=>tok===slideTok,
    hint:(t)=>{if(tok===slideTok&&!fin)pill(HAND+t);},
    done:(msg,hold)=>{if(fin||tok!==slideTok)return;fin=true;doneN++;setBar(i,1);pill(CHECK+(msg||'Geschafft'),true);vib(25);
      clearTimeout(skipT);$('skip').classList.remove('on');
      setTimeout(()=>{if(tok===slideTok)next();},hold||2300);}};
  try{(ACTS[D[i][0]]||ACTS.def)(h);}catch(e){console.error(e);h.done();}
  requestAnimationFrame(()=>L.classList.add('on'));}

function next(){if(adv)return;adv=true;slideTok++;duck(false);$('skip').classList.remove('on');if(si<D.length-1){$('card').classList.add('go');setTimeout(()=>setSlide(si+1),230);}else{cleanupCard();runStats();}}
let CAM=null;function stopCam(){try{CAM&&CAM.getTracks().forEach(t=>t.stop());}catch(e){}CAM=null;}
function cleanupCard(){stopCam();const c=$('card');c.querySelectorAll('video').forEach(v=>{try{v.pause();if(v.srcObject){v.srcObject.getTracks().forEach(t=>t.stop());}}catch(e){}});}
$('skip').addEventListener('click',()=>{sfx('whoosh',.3);next();});
function runStories(){show('story');buildBars();doneN=0;setSlide(0);}

/* ---------- Zahlen ---------- */
async function runStats(){show('stats');duck(false);$('donecount').dataset.v=doneN;await wait(500);$('shd').classList.add('on');
  const rs=[...document.querySelectorAll('#stats .r')];rs.forEach(r=>r.classList.remove('on'));
  for(const r of rs){const last=r.classList.contains('last');await wait(last?1300:800);r.classList.add('on');tone(last?660:990,.25,.04);
    const b=r.querySelector('b'),v=+b.dataset.v,f=b.dataset.f,t0=pnow();
    if(last){b.textContent='6.290';await wait(700);const t1=pnow();const dn=()=>{const p=clamp((pnow()-t1)/1400,0,1),e=p*p;b.textContent=Math.round(6290*(1-e)).toLocaleString('de-DE');if(p<1)requestAnimationFrame(dn);else{b.textContent='0';beat();vib([40,80,40]);}};requestAnimationFrame(dn);}
    else{const st=()=>{const p=clamp((pnow()-t0)/900,0,1),e=1-Math.pow(1-p,3);const x=Math.round(v*e);b.textContent=f?x.toLocaleString('de-DE'):x;if(p<1)requestAnimationFrame(st);};requestAnimationFrame(st);}}
  await wait(4200);runOff();}

/* ---------- Abschalten ---------- */
async function runOff(){const m=$('mos');m.innerHTML=D.map(d=>`<div data-n="${d[0]}" style="background-image:url(${still(d)})"></div>`).join('')+'<div class="t24">24</div>';
  show('off');const q=$('offq');q.style.opacity=1;q.textContent='Und jetzt?';await wait(2300);
  q.style.opacity=0;await wait(600);q.textContent='Jetzt braucht’s keinen Kalender mehr.';q.style.opacity=1;
  musVol(0,1.6);await wait(1600);
  const tiles=[...m.children].slice(0,23);
  for(let i=0;i<tiles.length;i++){tiles[i].classList.add('offd');thunk();await wait(Math.max(70,190-i*6));}
  await wait(700);q.style.opacity=0;await wait(500);
  q.textContent='Ab jetzt zählt nur noch eins.';q.style.opacity=1;beat();await wait(2400);
  const t=m.lastChild;const r=t.getBoundingClientRect();t.style.transform=`translate(${innerWidth/2-r.left-r.width/2}px,${innerHeight/2-r.top-r.height/2}px) scale(${Math.max(innerWidth/r.width,innerHeight/r.height)*1.2})`;
  sfx('whoosh',.6,.8);await wait(900);
  $('crt').classList.add('on');await wait(700);
  try{mus.pause()}catch(e){}
  finishFinale();goHome(true);
  await wait(400);$('crt').classList.remove('on');$('crt').style.opacity=1;$('crt').style.transition='opacity 1s';requestAnimationFrame(()=>{$('crt').style.opacity=0;setTimeout(()=>{$('crt').style.transition='';$('crt').style.opacity='';},1100);});}

function finishFinale(){try{if(!Q.has('home')&&!Q.has('t'))fetch('https://ntfy.sh/maxis-koffer-angelina-2512?title=Tuerchen%2024',{method:'POST',keepalive:true,body:`Angelina hat Türchen 24 angeschaut und ${doneN} von 23 Türchen nochmal gemacht. Der Kalender ist jetzt im Countdown-Modus.`}).catch(()=>{});}catch(e){}
  try{parent.postMessage({type:'finale-done'},'*');}catch(e){}}
const wake=()=>{try{if(AC&&AC.state!=='running')AC.resume();}catch(e){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});document.addEventListener('pointerdown',wake,true);
