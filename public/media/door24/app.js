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
let started=false,motionOK=false;
$('start').addEventListener('click',()=>{if(started)return;started=true;
  try{if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==='function'){DeviceMotionEvent.requestPermission().then(r=>{motionOK=r==='granted';}).catch(()=>{});}else motionOK=!!window.DeviceMotionEvent;}catch(e){}
  ac();musicInit();loadSfx();tone(880,.4,.05);vib(20);
  try{mus.currentTime=0;musVol(1,.01);const pp=mus.play();if(pp)pp.catch(()=>{});}catch(e){}
  runIntro();});

async function runIntro(){show('intro');const ls=[...document.querySelectorAll('#intro .l')];ls.forEach(l=>l.className=l.className.replace(/ ?(on|out)/g,''));
  for(let i=0;i<ls.length;i++){ls[i].classList.add('on');await wait(i===ls.length-1?2300:1950);ls[i].classList.replace('on','out');await wait(260);}
  runStories();}

/* ---------- Aftermovie ---------- */
const CUT=3200;
const SEQ=[['c','Woche 1','Der Anfang'],1,2,3,4,['s',5],6,7,['c','Woche 2','Mittendrin'],8,9,10,11,['s',12],13,['c','Woche 3','Fast geschafft'],14,15,16,17,18,19,['s',20],['c','Die letzten Tage','Noch drei Mal schlafen'],21,22,23,['c','Und morgen?','Ein letztes Geschenk'],['s','last']];
let qi=0,seqTok=0,skipT=0,adv=false,cutAlt=0;
function pill(txt,ok){const p=$('pill');p.classList.remove('on','ok');if(!txt)return;p.innerHTML=txt;p.classList.toggle('ok',!!ok);p.classList.add('on');}
const HAND='<svg class="hand" viewBox="0 0 24 24"><path fill="#000" d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V10h.5v-.5a1.5 1.5 0 0 1 3 0V15c0 3.3-2.2 6-5.5 6h-1.2c-1.7 0-3.2-.8-4.2-2.1L5 14.6a1.4 1.4 0 0 1 2.1-1.8L9 14.5z"/></svg>';
const CHECK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function softFlash(){const f=$('flash');f.className='flash';void f.offsetWidth;f.className='flash soft';}
function showCard(d){const card=$('card');
  card.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});
  card.className='card';void card.offsetWidth;
  card.innerHTML=d[3]==='v'?`<video class="m" poster="${still(d)}" src="rc/${d[4]}.mp4" muted playsinline autoplay loop preload="auto"></video>`:`<img class="m kb" src="${still(d)}" alt="">`;
  card.className='card '+((cutAlt++%2)?'cut2':'cut');
  $('sbg').style.backgroundImage=`url(${still(d)})`;
  const cap=$('cap');cap.classList.remove('in');void cap.offsetWidth;
  cap.innerHTML=`<div class="num">${String(d[0]).padStart(2,'0')}</div><div class="h">${d[1]}</div><div class="x">${d[2]}</div>`;cap.classList.add('in');
  const v=card.querySelector('video');if(v)v.play().catch(()=>{});
  softFlash();thunk();}
function runStories(){show('story');$('story').classList.add('cine');qi=0;step();}
async function step(){const tok=++seqTok;adv=false;clearTimeout(skipT);$('skip').classList.remove('on');
  if(qi>=SEQ.length){runStats();return;}
  const it=SEQ[qi];
  if(Array.isArray(it)&&it[0]==='c'){$('chs').textContent=it[1];$('chb').textContent=it[2];const c=$('chap');c.classList.remove('on');void c.offsetWidth;c.classList.add('on');beat();vib(15);
    await wait(2000);if(tok!==seqTok)return;c.classList.remove('on');qi++;step();return;}
  if(Array.isArray(it)&&it[0]==='s'){const day=it[1];if(day!=='last'){showCard(D[day-1]);await wait(2200);if(tok!==seqTok)return;}runScene(day,tok);return;}
  showCard(D[it-1]);await wait(CUT);if(tok!==seqTok)return;qi++;step();}

/* Szenen (vollbild, zum Mitmachen) */
let CAM=null;function stopCam(){try{CAM&&CAM.getTracks().forEach(t=>t.stop());}catch(e){}CAM=null;}
const SCN={5:['Szene 1','Schüttel die Schneekugel'],12:['Szene 2','Photobooth'],20:['Szene 3','Revanche: Air Hockey'],last:['Finale','Dein letztes Geschenk']};
function runScene(day,tok){const sc=$('scene');sc.innerHTML='';const L=document.createElement('div');L.className='act';sc.appendChild(L);
  const t=SCN[day];const st=el(`<div class="stitle" style="color:${day===12?'#1c1c1e':'#fff'}"><small>${t[0]}</small><b>${t[1]}</b></div>`);sc.appendChild(st);
  const p2=el('<div class="pill2"></div>');sc.appendChild(p2);
  sc.classList.add('on');sfx('whoosh',.5,.9);
  let fin=false;
  const h={L,tok,alive:()=>tok===seqTok,
    hint:(t)=>{if(fin||tok!==seqTok)return;p2.className='pill2';void p2.offsetWidth;p2.innerHTML=HAND+t;p2.classList.add('on');},
    done:(msg,hold)=>{if(fin||tok!==seqTok)return;fin=true;p2.className='pill2';void p2.offsetWidth;p2.innerHTML=CHECK+(msg||'Geschafft');p2.classList.add('on','ok');vib(25);clearTimeout(skipT);$('skip').classList.remove('on');
      setTimeout(()=>{if(tok===seqTok)endScene();},hold||2400);}};
  skipT=setTimeout(()=>{if(tok===seqTok&&!fin)$('skip').classList.add('on');},day===20?25000:15000);
  requestAnimationFrame(()=>L.classList.add('on'));
  setTimeout(()=>{if(tok!==seqTok)return;try{ACTS[day](h);}catch(e){console.error(e);h.done();}},700);}
function endScene(){stopCam();const sc=$('scene');sc.classList.remove('on');setTimeout(()=>{if(!sc.classList.contains('on'))sc.innerHTML='';},700);qi++;step();}
function next(){if(adv)return;adv=true;if($('scene').classList.contains('on')){seqTok++;endScene();}else{qi++;step();}}
function cleanupCard(){stopCam();const c=$('card');c.querySelectorAll('video').forEach(v=>{try{v.pause();}catch(e){}});}
$('skip').addEventListener('click',()=>{$('skip').classList.remove('on');sfx('whoosh',.3);next();});

/* ---------- Zahlen ---------- */
async function runStats(){cleanupCard();$('story').classList.remove('cine');show('stats');duck(false);await wait(500);$('shd').classList.add('on');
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
  finishFinale();await runWait();goHome(true);
  await wait(400);$('crt').classList.remove('on');$('crt').style.opacity=1;$('crt').style.transition='opacity 1s';requestAnimationFrame(()=>{$('crt').style.opacity=0;setTimeout(()=>{$('crt').style.transition='';$('crt').style.opacity='';},1100);});}

function finishFinale(){try{if(!Q.has('home')&&!Q.has('t'))fetch('https://ntfy.sh/maxis-koffer-angelina-2512?title=Tuerchen%2024',{method:'POST',keepalive:true,body:`Angelina hat den Aftermovie (Türchen 24) bis zum Ende angeschaut. Der Kalender ist jetzt im Countdown-Modus.`}).catch(()=>{});}catch(e){}
  try{parent.postMessage({type:'finale-done'},'*');}catch(e){}}
const wake=()=>{try{if(AC&&AC.state!=='running')AC.resume();}catch(e){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});document.addEventListener('pointerdown',wake,true);

/* Das Warten ist vorbei */
async function runWait(){const w=$('wait');['w1','w2','w3','w4'].forEach(i=>$(i).className=$(i).className.replace(/ ?(on|strike)/g,''));
  $('crt').classList.remove('on');show('wait');await wait(700);
  $('w1').classList.add('on');thunk();await wait(900);$('w2').classList.add('on');thunk();await wait(1500);
  $('w1').classList.add('strike');$('w2').classList.add('strike');noise(.25,2500,.15);await wait(700);
  $('w3').classList.add('on');beat();sfx('boom',.8);vib([80,60,80]);w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake');confetti(w,140,['#ff3b30','#fff','#ffd60a']);
  await wait(1600);$('w4').classList.add('on');await wait(2400);
  const c=$('crt');c.style.transition='none';c.style.opacity=0;c.classList.remove('on');void c.offsetWidth;c.style.transition='opacity .5s';c.style.opacity=1;await wait(550);}
