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
 [18,'Ein Brief für dich','Und das Puzzle – das löse ich jetzt für dich.','i'],
 [19,'Blumen für dich','Ein ganzer Laden, nur für deinen Strauß.','i'],
 [20,'Air Hockey','Angelina gegen Maxi.','i'],
 [21,'Unsere Bucketlist','Smash or Pass mit der ganzen Welt.','i'],
 [22,'Wir in drei Tagen','Ein kleiner Film über uns zwei.','v','day22'],
 [23,'Wo bin ich?','Herzen über den Atlantik.','i']
];
const still=d=>`th/t${String(d[0]).padStart(2,'0')}.jpg`;
D.forEach(d=>{const i=new Image();i.src=still(d);});

/* ---------- Start ---------- */
let started=false,motionOK=false;
$('start').addEventListener('click',()=>{if(started)return;started=true;
  try{if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==='function'){DeviceMotionEvent.requestPermission().then(r=>{motionOK=r==='granted';}).catch(()=>{});}else motionOK=!!window.DeviceMotionEvent;}catch(e){}
  ac();musicInit();loadSfx();tone(880,.4,.05);vib(20);
  try{mus.currentTime=0;musVol(1,.01);const pp=mus.play();if(pp)pp.catch(()=>{});}catch(e){}
  runFlow();});

async function runIntro(){show('intro');const ls=[...document.querySelectorAll('#intro .l')];ls.forEach(l=>l.className=l.className.replace(/ ?(on|out)/g,''));
  for(let i=0;i<ls.length;i++){ls[i].classList.add('on');thunk();await wait(1600);ls[i].classList.replace('on','out');await wait(220);}
  runStories();}

/* ---------- Stories (wie gehabt) + 4 Szenen ---------- */
const SCENE_AFTER={5:5,12:12,20:20,23:'last'};
let si=0,stT=0,paused=false,raf=0,DUR=3400,curDur=3400,inScene=false,seqTok=0,skipT=0,adv=false;
const HAND='<svg class="hand" viewBox="0 0 24 24"><path fill="#000" d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V10h.5v-.5a1.5 1.5 0 0 1 3 0V15c0 3.3-2.2 6-5.5 6h-1.2c-1.7 0-3.2-.8-4.2-2.1L5 14.6a1.4 1.4 0 0 1 2.1-1.8L9 14.5z"/></svg>';
const CHECK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function buildBars(){$('bars').innerHTML=D.map(()=>'<i><b></b></i>').join('');}
function setSlide(i){if(SFXG)SFXG.gain.value=0;i=clamp(i,0,D.length-1);si=i;adv=false;const d=D[i];const card=$('card');
  [...$('bars').children].forEach((b,k)=>b.firstChild.style.width=k<i?'100%':'0');
  card.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});
  card.classList.remove('in','go');void card.offsetWidth;
  curDur=LIVEDUR[d[0]]||DUR;
  if(typeof AUTO!=='undefined'&&AUTO[d[0]]){card.innerHTML='';try{runAuto(d[0],card,()=>si===i&&!inScene);}catch(e){console.error(e);card.innerHTML=`<img class="m kb" src="${still(d)}" alt="">`;}}
  else if(LIVE[d[0]]){card.innerHTML='';try{LIVE[d[0]](card,()=>si===i&&!inScene);}catch(e){console.error(e);card.innerHTML=`<img class="m kb" src="${still(d)}" alt="">`;}}
  else card.innerHTML=d[3]==='v'?`<video class="m" poster="${still(d)}" src="rc/${d[4]}.mp4" muted playsinline autoplay loop preload="auto"></video>`:`<img class="m kb" src="${still(d)}" alt="">`;
  card.classList.add('in');$('sbg').style.backgroundImage=`url(${still(d)})`;
  const cap=$('cap');cap.classList.remove('in');void cap.offsetWidth;
  cap.innerHTML=`<div class="d">Türchen ${d[0]} · ${d[0]}. Dezember</div><div class="h">${d[1]}</div><div class="x">${d[2]}</div>`;cap.classList.add('in');
  const v=card.querySelector('video');if(v){v.loop=false;v.play().catch(()=>{});}
  if(d[3]==='v'&&window.onVideoSlide)onVideoSlide(d);else if(window.offVideoSlide)offVideoSlide();
  stT=pnow();}
function loop(){if(!paused&&!inScene){const p=Math.max(0,(pnow()-stT)/curDur);const b=$('bars').children[si];if(b)b.firstChild.style.width=Math.min(100,p*100)+'%';if(p>=1)next();}raf=requestAnimationFrame(loop);}
function next(){if(adv||inScene)return;const day=D[si][0];
  if(SCENE_AFTER[day]&&!sceneDone[day]){runScene(SCENE_AFTER[day],++seqTok,day);return;}
  adv=true;if(si<D.length-1){$('card').classList.add('go');setTimeout(()=>setSlide(si+1),180);}else{cancelAnimationFrame(raf);raf=0;runStats();}}
function prev(){if(inScene)return;setSlide(si>0?si-1:0);}
const sceneDone={};
let pdT=0,pdX=0;
$('story').addEventListener('pointerdown',e=>{if(inScene)return;pdT=pnow();pdX=e.clientX;paused=true;});
$('story').addEventListener('pointerup',e=>{if(inScene)return;paused=false;});
function runStories(){show('story');buildBars();setSlide(0);if(!raf)raf=requestAnimationFrame(loop);}

/* Szenen (vollbild, zum Mitmachen) */
let CAM=null;function stopCam(){try{CAM&&CAM.getTracks().forEach(t=>t.stop());}catch(e){}CAM=null;}
const SCN={5:['Szene 1','Schüttel die Schneekugel'],12:['Szene 2','Photobooth'],20:['Szene 3','Ein Schuss, ein Tor'],last:['Türchen 24','Mein Peilsender']};
function runScene(day,tok,from){if(SFXG)SFXG.gain.value=1;inScene=true;paused=false;adv=false;const sc=$('scene');sc.innerHTML='';const L=document.createElement('div');L.className='act';sc.appendChild(L);
  const t=SCN[day];const st=el(`<div class="stitle" style="color:${day===12?'#1c1c1e':'#fff'}"><small>${t[0]}</small><b>${t[1]}</b></div>`);sc.appendChild(st);
  const p2=el('<div class="pill2"></div>');sc.appendChild(p2);
  sc.classList.add('on');sfx('whoosh',.5,.9);
  let fin=false;
  const h={L,tok,alive:()=>tok===seqTok,
    hint:(t)=>{if(fin||tok!==seqTok)return;p2.className='pill2';void p2.offsetWidth;p2.innerHTML=HAND+t;p2.classList.add('on');},
    done:(msg,hold)=>{if(fin||tok!==seqTok)return;fin=true;p2.className='pill2';void p2.offsetWidth;p2.innerHTML=CHECK+(msg||'Geschafft');p2.classList.add('on','ok');vib(25);clearTimeout(skipT);$('skip').classList.remove('on');
      setTimeout(()=>{if(tok===seqTok)endScene(from);},hold||2400);}};
  skipT=setTimeout(()=>{if(tok===seqTok&&!fin)$('skip').classList.add('on');},day===20?25000:15000);
  requestAnimationFrame(()=>L.classList.add('on'));
  setTimeout(()=>{if(tok!==seqTok)return;try{ACTS[day](h);}catch(e){console.error(e);h.done();}},700);}
function endScene(from){stopCam();seqTok++;sceneDone[from]=1;if(window.onSceneEnd){const f=window.onSceneEnd;window.onSceneEnd=null;clearTimeout(skipT);$('skip').classList.remove('on');const sc=$('scene');sc.classList.remove('on');setTimeout(()=>{if(!sc.classList.contains('on'))sc.innerHTML='';},700);inScene=false;f();return;}clearTimeout(skipT);$('skip').classList.remove('on');const sc=$('scene');sc.classList.remove('on');setTimeout(()=>{if(!sc.classList.contains('on'))sc.innerHTML='';},700);inScene=false;duck(false);next();}
function cleanupCard(){stopCam();const c=$('card');c.querySelectorAll('video').forEach(v=>{try{v.pause();}catch(e){}});}
$('skip').addEventListener('click',e=>{e.stopPropagation();$('skip').classList.remove('on');sfx('whoosh',.3);if(inScene)endScene(D[si][0]);});

/* ---------- Zahlen ---------- */
async function runStats(){cleanupCard();show('stats');duck(false);await wait(500);$('shd').classList.add('on');
  const rs=[...document.querySelectorAll('#stats .r')];rs.forEach(r=>r.classList.remove('on'));
  for(const r of rs){const last=r.classList.contains('last');await wait(last?900:420);r.classList.add('on');tone(last?660:990,.25,.04);
    const b=r.querySelector('b'),v=+b.dataset.v,f=b.dataset.f,t0=pnow();
    if(last){b.textContent='6.290';await wait(700);const t1=pnow();const dn=()=>{const p=clamp((pnow()-t1)/1400,0,1),e=p*p;b.textContent=Math.round(6290*(1-e)).toLocaleString('de-DE');if(p<1)requestAnimationFrame(dn);else{b.textContent='0';beat();vib([40,80,40]);}};requestAnimationFrame(dn);}
    else{const st=()=>{const p=clamp((pnow()-t0)/900,0,1),e=1-Math.pow(1-p,3);const x=Math.round(v*e);b.textContent=f?x.toLocaleString('de-DE'):x;if(p<1)requestAnimationFrame(st);};requestAnimationFrame(st);}}
  await wait(2600);runOff();}

/* ---------- Abschalten ---------- */
async function runOff(){if(SFXG)SFXG.gain.value=1;const m=$('mos');m.innerHTML=D.map(d=>`<div data-n="${d[0]}" style="background-image:url(${still(d)})"></div>`).join('')+'<div class="t24">24</div>';
  show('off');const q=$('offq');q.style.opacity=1;q.textContent='Und jetzt?';thunk();await wait(1300);
  q.style.opacity=0;await wait(350);q.textContent='Jetzt braucht’s keinen Kalender mehr.';q.style.opacity=1;
  if(!window.KEEPMUS)musVol(0,1.2);await wait(900);
  const tiles=[...m.children].slice(0,23);
  for(let i=0;i<tiles.length;i++){tiles[i].classList.add('offd');await wait(Math.max(45,110-i*4));}
  await wait(400);q.style.opacity=0;await wait(300);
  q.textContent='Ab jetzt zählt nur noch eins.';q.style.opacity=1;beat();await wait(1500);
  const t=m.lastChild;const r=t.getBoundingClientRect();t.style.transform=`translate(${innerWidth/2-r.left-r.width/2}px,${innerHeight/2-r.top-r.height/2}px) scale(${Math.max(innerWidth/r.width,innerHeight/r.height)*1.2})`;
  sfx('whoosh',.6,.8);await wait(700);
  $('crt').classList.add('on');await wait(500);
  if(!window.KEEPMUS)try{mus.pause()}catch(e){}
  finishFinale();await runWait();if(window.runAfter){await runAfter();}else goHome(true);
  await wait(400);$('crt').classList.remove('on');$('crt').style.opacity=1;$('crt').style.transition='opacity 1s';requestAnimationFrame(()=>{$('crt').style.opacity=0;setTimeout(()=>{$('crt').style.transition='';$('crt').style.opacity='';},1100);});}

function finishFinale(){try{if(!Q.has('home')&&!Q.has('t'))fetch('https://ntfy.sh/maxis-koffer-angelina-2512?title=Tuerchen%2024',{method:'POST',keepalive:true,body:`Angelina hat den Aftermovie (Türchen 24) bis zum Ende angeschaut. Der Kalender ist jetzt im Countdown-Modus.`}).catch(()=>{});}catch(e){}
  try{parent.postMessage({type:'finale-done'},'*');}catch(e){}}
const wake=()=>{try{if(AC&&AC.state!=='running')AC.resume();}catch(e){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});document.addEventListener('pointerdown',wake,true);

/* Das Warten ist vorbei */
async function runWait(){const w=$('wait');['w1','w2','w3','w4'].forEach(i=>$(i).className=$(i).className.replace(/ ?(on|strike)/g,''));
  $('crt').classList.remove('on');show('wait');await wait(400);
  $('w1').classList.add('on');thunk();await wait(600);$('w2').classList.add('on');thunk();await wait(1000);
  $('w1').classList.add('strike');$('w2').classList.add('strike');noise(.25,2500,.15);await wait(450);
  $('w3').classList.add('on');beat();sfx('boom',.8);vib([80,60,80]);w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake');confetti(w,140,['#ff3b30','#fff','#ffd60a']);
  await wait(1100);$('w4').classList.add('on');thunk();await wait(1600);
  const c=$('crt');c.style.transition='none';c.style.opacity=0;c.classList.remove('on');void c.offsetWidth;c.style.transition='opacity .5s';c.style.opacity=1;await wait(550);}

/* ---------- Live-Vorschauen in der Story ---------- */
const LIVE={},LIVEDUR={1:3600,12:3000,17:14500,18:8200};
LIVE[1]=(card,alive)=>{card.style.background='#fff3f3';card.innerHTML=`<div style="position:absolute;left:6%;width:88%;top:50%;transform:translateY(-50%)"><img src="voucher.png" style="width:100%;display:block"><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>`;
  const cv=card.querySelector('canvas');requestAnimationFrame(()=>{const r=cv.getBoundingClientRect(),k=2;cv.width=r.width*k;cv.height=r.height*k;const g=cv.getContext('2d');g.scale(k,k);const W=r.width,H=r.height;
    const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#c9ccd3');gr.addColorStop(.5,'#f1f2f5');gr.addColorStop(1,'#aeb3bc');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#8e939b';g.font='800 18px -apple-system,Helvetica';g.textAlign='center';g.fillText('Rubbeln …',W/2,H/2+6);
    g.globalCompositeOperation='destination-out';g.lineWidth=H*.32;g.lineCap='round';const N=7,t0=pnow(),dur=1700;let lp=null;
    const step=()=>{if(!alive())return;const p=Math.min(1,(pnow()-t0)/dur);const u=p*N;const row=Math.floor(u),fx=u-row;const x=row%2?W*(1-fx):W*fx,y=H*(.08+row/(N-1)*.84);if(lp){g.beginPath();g.moveTo(lp[0],lp[1]);g.lineTo(x,y);g.stroke();}lp=[x,y];
      if(p<1)requestAnimationFrame(step);else{cv.style.transition='opacity .4s';cv.style.opacity=0;}};setTimeout(step,250);});};
LIVE[12]=(card)=>{card.style.background='#f7a8c0';card.innerHTML=`<div style="position:absolute;inset:4% 0;display:flex;justify-content:center"><img class="kb" src="strip_old.jpg" style="height:100%;box-shadow:0 10px 30px #0004"></div>`;};
// 17 – Wer von uns beiden: „Wer ist der beste Mensch der Welt?“
const SIGNS17=(card,alive)=>{const BOX={a_oben:[.0554,.054,.5086,1],m_oben:[.5023,.0723,.8961,1],a_unten:[.0554,.3311,.5091,1],m_wartet:[.5023,.3044,.9092,1]};
  const SIGN={A:{cx:.2994,cy:.1252,w:.128,h:.117,r:7},M:{cx:.7969,cy:.142,w:.126,h:.12,r:-7}};
  card.style.background='#1a0d0d';
  card.innerHTML=`<div style="position:absolute;inset:0;background:url(wv_bg.jpg) center/cover;filter:blur(18px) brightness(.55);transform:scale(1.2)"></div>
   <div class="wq" style="position:absolute;left:8%;right:8%;top:9%;background:#fff;color:#1c1c1e;border-radius:18px;padding:14px 12px;text-align:center;font-family:ui-rounded,'SF Pro Rounded',-apple-system;font-weight:800;font-size:calc(19px*var(--cs,1));line-height:1.2;box-shadow:0 10px 30px #0006;transform:scale(.6);opacity:0;transition:all .5s cubic-bezier(.2,1.5,.4,1)">Wer ist die Beste?</div>
   <div class="wst" style="position:absolute;left:-34%;right:-34%;top:29%;aspect-ratio:1752/1314;background:url(wv_bg.jpg) center/cover;transition:transform 2.2s ease-in"></div>
   <div class="wres" style="position:absolute;left:0;right:0;bottom:7%;text-align:center;font-family:ui-rounded,'SF Pro Rounded',-apple-system;font-weight:900;font-size:calc(34px*var(--cs,1));color:#fff;text-shadow:0 4px 20px #000a;opacity:0;transform:scale(1.6);transition:all .45s cubic-bezier(.2,1.5,.4,1)">Eindeutig.</div>`;
  card.style.setProperty('--cs',(card.getBoundingClientRect().width/300).toFixed(3));
  const st=card.querySelector('.wst');const pose={};
  for(const[k,[x0,y0,x1,y1]]of Object.entries(BOX)){const im=new Image();im.src='../door17/'+k+'.webp';Object.assign(im.style,{position:'absolute',left:x0*100+'%',top:y0*100+'%',width:(x1-x0)*100+'%',height:(y1-y0)*100+'%',opacity:0});st.appendChild(im);pose[k]=im;}
  const nm={};for(const p of['A','M']){const s=SIGN[p],d=document.createElement('div');Object.assign(d.style,{position:'absolute',left:(s.cx-s.w/2)*100+'%',top:(s.cy-s.h/2)*100+'%',width:s.w*100+'%',height:s.h*100+'%',rotate:s.r+'deg',display:'grid',placeItems:'center',fontFamily:"ui-rounded,'SF Pro Rounded',-apple-system",fontWeight:900,color:'#c62828',fontSize:'calc(10.5px*var(--cs,1))',letterSpacing:'-.02em',opacity:0,transition:'opacity .2s'});d.textContent='ANGELINA';st.appendChild(d);nm[p]=d;}
  const show=(p,k)=>{for(const key in pose)if(key[0]===p.toLowerCase())pose[key].style.opacity=key===k?1:0;};
  show('A','a_unten');show('M','m_wartet');
  const q=card.querySelector('.wq');
  setTimeout(()=>{if(!alive())return;q.style.transform='none';q.style.opacity=1;tone(988,.2,.05);},250);
  setTimeout(()=>{if(!alive())return;drumroll(1500);st.style.transform='scale(1.08)';},1000);
  setTimeout(()=>{if(!alive())return;show('A','a_oben');show('M','m_oben');nm.A.style.opacity=1;nm.M.style.opacity=1;st.style.transition='transform .3s';st.style.transform='scale(1.02)';
    noise(.6,6000,.18,'highpass');cheer();confetti(card,120,['#ff3b30','#fff','#ffd60a','#34c759']);vib([40,40,40]);
    const r=card.querySelector('.wres');r.style.opacity=1;r.style.transform='none';},2650);
};
LIVE[17]=(card,alive)=>{if(SFXG)SFXG.gain.value=1;card.style.background='#0b0b0f';card.style.setProperty('--cs',(card.getBoundingClientRect().width/300).toFixed(3));
  card.innerHTML=`<div style="position:absolute;inset:0;display:flex;flex-direction:column;font-family:-apple-system,Helvetica">
   <div style="display:flex;align-items:center;gap:8px;padding:9% 6% 4%;border-bottom:.5px solid #ffffff1f"><img src="../door17/av_a.jpg" style="width:calc(30px*var(--cs));height:calc(30px*var(--cs));border-radius:50%;object-fit:cover"><b style="font-size:calc(15px*var(--cs))">Angelina</b><span class="ty" style="font-size:calc(11px*var(--cs));color:#34c759;margin-left:auto;opacity:0">schreibt …</span></div>
   <div class="res" style="margin:4% 6% 0;background:#1c1c1e;border-radius:14px;padding:3% 4%;text-align:center;opacity:0;transform:scale(.8);transition:all .4s cubic-bezier(.2,1.5,.4,1)"><div style="font-size:calc(11px*var(--cs));color:#ffffff80;letter-spacing:.12em;font-weight:700">WER VON UNS BEIDEN · ERGEBNIS</div><div style="font-size:calc(22px*var(--cs));font-weight:800;margin-top:2px">15 gleich · Perfektes Team</div></div>
   <div class="bb" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:5px;padding:4% 5% 8%"></div></div>
   <div class="disc" style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;background:#0b0b0fe6;opacity:0;transition:opacity .4s;font:800 calc(28px*var(--cs)) -apple-system,Helvetica;letter-spacing:-.03em;padding:0 10%">Hat für Diskussionen gesorgt.</div>`;
  const msgs=['Damit hast es noch mal gerettet','bei manchen Fragen dachte ich mir wie bitte 🥺','Ich kann auch kochen 👉👈','Und wo räumst du immer auf','Und wie oft verfährst du dich mit navi','Und seit wann klaue ICH DIE BETTDECKE','I WISH'];
  const bb=card.querySelector('.bb'),ty=card.querySelector('.ty');
  const at=(ms,f)=>setTimeout(()=>{if(alive())f();},ms);
  at(250,()=>{const r=card.querySelector('.res');r.style.opacity=1;r.style.transform='none';tone(1046,.15,.05);});
  msgs.forEach((m,k)=>{const t=700+k*620;at(t-380,()=>{ty.style.opacity=1;for(let i=0;i<4;i++)setTimeout(()=>noise(.02,4500,.05,'highpass'),i*70);});
    at(t,()=>{ty.style.opacity=0;const d=document.createElement('div');d.textContent=m;d.style.cssText='align-self:flex-start;max-width:86%;background:#262628;color:#fff;border-radius:16px 16px 16px 4px;padding:6px 10px;font-size:calc(13px*var(--cs));line-height:1.3;transform:scale(.5);opacity:0;transform-origin:left bottom;transition:all .3s cubic-bezier(.2,1.6,.4,1)';bb.appendChild(d);requestAnimationFrame(()=>{d.style.transform='none';d.style.opacity=1;});tone(1568,.06,.05);setTimeout(()=>tone(2093,.08,.04),60);vib(8);});});
  at(5400,()=>{card.querySelector('.disc').style.opacity=1;thunk();});
  at(7400,()=>{card.innerHTML='';card.style.background='#1a0d0d';SIGNS17(card,alive);});};
// 18 – Puzzle: ich löse es für dich
LIVE[18]=(card,alive)=>{const C=3,R=4,N=12;card.style.background='#fff4f4';
  card.innerHTML=`<div style="position:absolute;top:6%;left:0;right:0;text-align:center;color:#d0021b;font-family:'Snell Roundhand','Bradley Hand',cursive;font-size:calc(24px*var(--cs,1));line-height:1.15" class="pt">Zu knifflig?<br>Ich lös es für dich.</div>
   <div class="pb" style="position:absolute;left:9%;right:9%;top:22%;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:#fbe6e6;box-shadow:0 14px 34px #d0021b40"></div>`;
  card.style.setProperty('--cs',(card.getBoundingClientRect().width/300).toFixed(3));
  const pb=card.querySelector('.pb');
  const tiles=[];for(let id=0;id<N;id++){const t=document.createElement('div');Object.assign(t.style,{position:'absolute',width:'33.334%',height:'25%',backgroundImage:'url(puzzle.jpg)',backgroundSize:'300% 400%',backgroundPosition:`${(id%C)/(C-1)*100}% ${Math.floor(id/C)/(R-1)*100}%`,boxShadow:'inset 0 0 0 1.5px #fff',transition:'left .16s ease-out,top .16s ease-out,box-shadow .6s'});if(id===N-1)t.style.opacity=0;pb.appendChild(t);tiles.push(t);}
  // Mischen per Zufallsweg, dann Rückweg = Lösung
  let g=[...Array(N).keys()];g[N-1]=-1;let e=N-1,prev=-1;const path=[];
  const nb=e=>{const x=e%C,y=e/C|0,o=[];if(x>0)o.push(e-1);if(x<C-1)o.push(e+1);if(y>0)o.push(e-C);if(y<R-1)o.push(e+C);return o;};
  for(let k=0;k<28;k++){const o=nb(e).filter(q=>q!==prev);const q=o[Math.random()*o.length|0];g[e]=g[q];g[q]=-1;path.push(e);prev=e;e=q;}
  const lay=()=>g.forEach((id,p)=>{if(id<0)return;tiles[id].style.left=(p%C)*100/C+'%';tiles[id].style.top=Math.floor(p/C)*100/R+'%';});lay();
  const tl=tiles[N-1];tl.style.left=(C-1)*100/C+'%';tl.style.top=(R-1)*100/R+'%';
  let k=path.length-1;const stepT=()=>{if(!alive())return;if(k<0){tiles.forEach(t=>t.style.boxShadow='none');tl.style.transition='opacity .5s';tl.style.opacity=1;sfx('sparkle',.7);chime();
      const pt=card.querySelector('.pt');pt.innerHTML='Gelöst.<br>Da sind wir ♥';const r=pb.getBoundingClientRect(),cr=card.getBoundingClientRect();hearts(card,cr.width/2,r.bottom-cr.top-30,14);return;}
    const q=path[k--];g[e]=g[q];g[q]=-1;e=q;lay();tone(700+Math.random()*300,.04,.04,'square');setTimeout(stepT,k<4?260:150);};
  setTimeout(stepT,900);};
