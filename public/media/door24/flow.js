/* Neuer Ablauf: Tage-Zähler → Intro-Film → Rückblick ↔ Achterbahn → Abschalten → Video → Peilsender → Code → Live-Tracker */

/* ---------- Zweite Musik (Roar) über Web Audio ---------- */
const roar=$('roar');let RG=null,roarSrc=false;
function roarInit(){const a=ac();if(a&&!roarSrc){try{const s=a.createMediaElementSource(roar);RG=a.createGain();RG.gain.value=0;s.connect(RG);RG.connect(a.destination);roarSrc=true;}catch(e){}}}
function roarVol(v,s){if(RG&&AC){RG.gain.cancelScheduledValues(AC.currentTime);RG.gain.setTargetAtTime(v,AC.currentTime,s||.25);}else{try{roar.volume=v}catch(e){}}}
function toRoar(cue){roarInit();try{roar.currentTime=cue;const p=roar.play();if(p)p.catch(()=>{});}catch(e){}roarVol(1,.35);musVol(0,.35);setTimeout(()=>{try{if(MG)mus.pause();}catch(e){}},1600);}
function toHide(){try{const p=mus.play();if(p)p.catch(()=>{});}catch(e){}musVol(1,.5);roarVol(0,.5);setTimeout(()=>{try{roar.pause()}catch(e){}},2200);}

/* ---------- Auto-Abspielen der eigenen Mini-Animationen ---------- */
const AUTO={},AUTODUR={7:1900,13:2600,2:4200,3:8200,9:5000,22:4200,4:3600,6:4300,10:5600,14:3800,19:3800,21:9500};
function pe(el,type,x,y){try{el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:7,isPrimary:true,pointerType:'touch'}));}catch(e){}}
function ctr(el,fx=.5,fy=.5){const r=el.getBoundingClientRect();return[r.left+r.width*fx,r.top+r.height*fy];}
async function swipe(el,x0,y0,x1,y1,ms=420,n=12){pe(el,'pointerdown',x0,y0);for(let i=1;i<=n;i++){await wait(ms/n);pe(el,'pointermove',x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);}pe(el,'pointerup',x1,y1);}
const clickEl=el=>{if(el)el.click();};
function runAuto(day,card,alive){const L=document.createElement('div');L.className='act on';L.style.setProperty('--s',Math.min(1.1,card.getBoundingClientRect().width/320).toFixed(3));card.appendChild(L);
  const h={L,card,media:null,tok:-1,alive,hint(){},done(){}};
  (day===20?AUTO20:ACTS[day])(h);
  const at=(ms,fn)=>setTimeout(()=>{if(alive())try{fn();}catch(e){}},ms);
  AUTO[day](L,at);}
AUTO[4]=(L,at)=>{at(500,()=>clickEl(L.querySelectorAll('#items>div')[0]));at(1100,()=>clickEl(L.querySelectorAll('#items>div')[1]));};
AUTO[6]=(L,at)=>{at(700,()=>clickEl(L.querySelector('.door').parentNode.parentNode.children[1]));at(1700,()=>{const i=document.createElement('img');i.src='th/n06.jpg';i.className='kb';i.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.12);transition:opacity .45s,transform 2.6s ease-out;z-index:20';L.appendChild(i);requestAnimationFrame(()=>{i.style.opacity=1;i.style.transform='scale(1)';});});};
AUTO[7]=(L,at)=>{at(120,()=>{const c=L.lastElementChild;c.style.overflow='visible';[...c.children].forEach(x=>{x.style.backfaceVisibility='hidden';x.style.webkitBackfaceVisibility='hidden';x.style.borderRadius='14px';});const bk=document.createElement('div');bk.style.cssText='position:absolute;inset:0;border-radius:14px;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:repeating-linear-gradient(45deg,#ffd60a 0 10px,#f5b700 10px 20px);display:grid;place-items:center;font:900 22px -apple-system,Helvetica;color:#3a2a00;letter-spacing:.12em';bk.textContent='1 / 1';c.appendChild(bk);const holo=c.querySelector('.holo');c.style.transition='transform 1.6s cubic-bezier(.5,.05,.25,1)';c.style.transform='rotateY(360deg)';if(holo){holo.style.transition='background-position 1.6s';holo.style.backgroundPosition='170% 130%';}});};
AUTO.x8=(L,at)=>{at(900,()=>{const st=L.querySelector('.stub');const[x,y]=ctr(st);swipe(st,x,y,x,y+170,450,10);});};
AUTO[10]=(L,at)=>{at(500,()=>{const w=L.querySelector('.wh').parentNode;const[x,y]=ctr(w,.5,.35);swipe(w,x,y,x,y+170,250,6);});};
window.FIXST=9;window.FIXQ=['Zum Glück sind die 24 Tage jetzt vorbei.','Dein Maxi'];
AUTO.x11=(L,at)=>{const ck=()=>L.children[0];at(500,()=>clickEl(ck()));at(800,()=>clickEl(ck()));at(1100,()=>clickEl(ck()));};
AUTO[14]=(L,at)=>{at(1300,()=>clickEl([...L.querySelectorAll('.op>div')].find(d=>d.textContent==='Pizza')));};
AUTO.x15=(L,at)=>{const o=i=>L.lastElementChild.children[i];at(500,()=>clickEl(o(0)));at(850,()=>clickEl(o(1)));at(1200,()=>clickEl(o(2)));};
AUTO.x16=(L,at)=>{at(900,()=>clickEl(L.lastElementChild));};
AUTO[19]=(L,at)=>{const f=i=>L.lastElementChild.children[i];at(400,()=>clickEl(f(0)));at(700,()=>clickEl(f(1)));at(1000,()=>clickEl(f(2)));};
AUTO[21]=(L,at)=>{at(1600,()=>{const c=L.lastElementChild;const[x,y]=ctr(c);swipe(c,x,y,x+240,y-20,420,10);});at(2300,()=>{const v=document.createElement('video');v.src='rc/japan.mp4';v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.autoplay=true;v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s;z-index:20';L.appendChild(v);v.play().catch(()=>{});requestAnimationFrame(()=>v.style.opacity=1);const t=document.createElement('div');t.innerHTML='<small style="display:block;font-size:.38em;letter-spacing:.2em;opacity:.85">UNSER NÄCHSTES ZIEL</small>Japan';t.style.cssText='position:absolute;left:0;right:0;bottom:9%;z-index:21;text-align:center;color:#fff;font:900 36px -apple-system,Helvetica;text-shadow:0 4px 20px #000a';L.appendChild(t);});};
AUTO.x23=(L,at)=>{for(let i=0;i<5;i++)at(500+i*240,()=>clickEl(L.querySelector('[style*="brt"]')));};

// 20 – kleines Rink: ein Schuss, Tor
function AUTO20(h){const{L}=h;L.style.background='#e9f2fb';const c=document.createElement('canvas');L.appendChild(c);const r=L.getBoundingClientRect(),k=2,W=r.width,H=r.height;c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);
  const GW=W*.38;let pk={x:W*.35,y:H*.8},vx=W*.0042,vy=-H*.0105,mx=W/2,t0=pnow(),goal=false;const av=new Image();av.src='../ranking/maxi.png';const aa=new Image();aa.src='../ranking/angelina.png';
  const f=()=>{if(!h.alive())return;const t=pnow()-t0;g.clearRect(0,0,W,H);g.fillStyle='#fff';g.fillRect(8,8,W-16,H-16);g.strokeStyle='#0a84ff';g.lineWidth=3;g.strokeRect(8,8,W-16,H-16);
    g.strokeStyle='#ff3b3099';g.lineWidth=2;g.beginPath();g.moveTo(8,H/2);g.lineTo(W-8,H/2);g.stroke();g.beginPath();g.arc(W/2,H/2,34,0,7);g.stroke();g.fillStyle='#1c1c1e';g.fillRect(W/2-GW/2,4,GW,8);
    mx=W/2+Math.sin(t/260)*GW*.42;const pad=(x,y,im,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,22,0,7);g.fill();g.save();g.beginPath();g.arc(x,y,18,0,7);g.clip();if(im.complete)g.drawImage(im,x-18,y-18,36,36);g.restore();};
    if(t>700&&!goal){pk.x+=vx;pk.y+=vy;if(pk.x>W-24||pk.x<24){vx*=-1;tone(520,.04,.04,'square');}if(pk.y<14){goal=true;sfx('boom',.5);cheer();confetti(L,90);}}
    pad(W*.35,H*.86,aa,'#0a84ff');g.fillStyle='#111';g.beginPath();g.arc(pk.x,pk.y,12,0,7);g.fill();
    if(goal){g.font=`900 ${W*.16}px -apple-system,Helvetica`;g.textAlign='center';g.fillStyle='#0a84ff';g.fillText('TOR!',W/2,H/2+W*.05);}
    requestAnimationFrame(f);};f();}

/* ---------- Bildschirme ---------- */
function screen(id){show(id);}
function tapOnce(el){return new Promise(r=>{const f=()=>{el.removeEventListener('click',f);r();};el.addEventListener('click',f);});}

/* Tage-Zähler */
async function runCount(){show('count');const n=$('cn'),l=$('cl');n.textContent='1';l.textContent='Tage';l.style.opacity=0;
  for(let i=1;i<=23;i++){n.textContent=i;n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop');await wait(i<4?260:Math.max(55,170-i*7));}
  l.textContent='Tage sind schon rum.';l.style.opacity=1;await wait(1500);
  l.style.opacity=0;await wait(250);n.textContent='1';n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop');l.textContent='bleibt noch. Und so fing alles an:';l.style.opacity=1;await wait(1800);}

/* Intro-Film: Warum es den Kalender gibt */
function runIntroFilm(){return new Promise(res=>{show('story');buildBars();$('bars').style.opacity=0;const card=$('card');card.classList.remove('in','go');void card.offsetWidth;
  card.innerHTML='<div style="position:absolute;inset:0;background:#fdf1f1"></div><video class="m" src="rc/intro.mp4" muted playsinline autoplay preload="auto" style="object-fit:contain;object-position:center"></video>';card.classList.add('in');
  $('sbg').style.backgroundImage='url(rc/intro_bg.jpg)';
  const cap=$('cap');cap.classList.remove('in');void cap.offsetWidth;cap.innerHTML='<div class="d">1. Dezember</div><div class="h">Warum es diesen Kalender gibt</div><div class="x">So hat alles angefangen.</div>';cap.classList.add('in');
  const v=card.querySelector('video');let done=false;const fin=()=>{if(done)return;done=true;res();};
  v.addEventListener('ended',fin);v.play().catch(()=>{});setTimeout(fin,30000);
  });}

/* Normale Story-Abschnitte */
var skipNow=null;
function slideWait(ms){return new Promise(res=>{let el=0,last=pnow(),fin=false;const end=()=>{if(fin)return;fin=true;skipNow=null;res();};skipNow=end;
  const f=()=>{if(fin)return;const n=pnow();if(!paused)el+=n-last;last=n;const b=$('bars').children[si];if(b)b.firstChild.style.width=Math.min(100,el/ms*100)+'%';if(el>=ms)return end();requestAnimationFrame(f);};requestAnimationFrame(f);});}
async function playDays(days){show('story');$('bars').style.opacity=1;for(const day of days){setSlide(day-1);const ms=AUTODUR[day]||(LIVEDUR[day])||3000;await slideWait(ms);$('card').classList.add('go');await wait(170);}}
// Tippen rechts = weiter, Halten = Pause (für die normalen Abschnitte)
$('story').addEventListener('pointerdown',()=>{if(!inScene)paused=true;},true);
$('story').addEventListener('pointerup',e=>{paused=false;},true);

/* Szene als Promise */
function scene(day,from){return new Promise(res=>{window.onSceneEnd=res;runScene(day,++seqTok,from);});}

/* ---------- Achterbahn ---------- */
let CO=null;
const MOTIF={4:{img:'th/t04.jpg',bg:'#ffe4e8',bg2:'#ffb3c1'},5:{img:'../snowglobe.jpg'},6:{img:'th/t06.jpg'},10:{img:'../stickers/s1.png',fit:'contain',bg:'#5b21b6',bg2:'#2e1065'},11:{img:'th/t11.jpg'},12:{img:'th/t12.jpg'},15:{img:'../clay.png',fit:'contain',bg:'#1f3d2b',bg2:'#0b1a12'},16:{img:'../miami/southbeach-hd.webp'}};
async function coaster(days,cue,label){show('coast');const host=$('coastHost');const ov=$('coastOv');ov.className='on';
  $('coastT').innerHTML=label;$('coastB').style.display='';$('coastCap').classList.remove('on');
  if(!CO){try{CO=new window.Coaster(host);}catch(e){console.error(e);CO=null;}}
  if(!CO){await playDays(days);return;}
  CO.reset();await CO.setDoors(days.map(n=>({n,title:D[n-1][1],...(MOTIF[n]||{img:`th/t${String(n).padStart(2,'0')}.jpg`})})));
  await tapOnce($('coastB'));ac();$('coastB').style.display='none';ov.className='';toRoar(cue);
  const cap=$('coastCap');
  await new Promise(res=>{CO.ride({onClick:()=>{noise(.03,2500,.05,'highpass');},onDrop:()=>{sfx('whoosh',.8,.7);noise(1.2,600,.25,'lowpass');vib([30,30,30]);},
    onDoor:d=>{sfx('sparkle',.6);chime();cap.classList.remove('on');void cap.offsetWidth;cap.innerHTML=`<small>Türchen ${d.n}</small><b>${d.title}</b>`;cap.classList.add('on');setTimeout(()=>cap.classList.remove('on'),2800);
      const b=$('bars').children[d.n-1];if(b)b.firstChild.style.width='100%';},
    onEnd:()=>res()});});
  sfx('whoosh',.5,1.3);toHide();}

/* ---------- Ganzer Ablauf ---------- */
async function runFlow(){
  VIDS.forEach(loadVidAudio);
  await runCount();
  await runIntroFilm();
  await playDays([1,2,3,4,5]);
  await scene(5,5);
  await playDays([6,7,8,9,10,11,12]);
  await scene(12,12);
  await playDays([13,14,15,16,17,18,19,20]);
  await scene(20,20);
  await playDays([21,22,23]);
  cleanupCard();await runFotobox();await runFlorida();runOff();}

/* ---------- Nach dem „Vorbei.“ ---------- */
async function runAfter(){const c=$('crt');c.style.transition='opacity .6s';c.style.opacity=0;
  // Peilsender → Rubbellos mit Code → Code eingeben
  show('story');await scene('last','last');
  await runScratchCode();
  await codeLock(true);
  try{sessionStorage.setItem('am-ok','1')}catch(e){}
  goHome(true);}

/* Rubbellos: Code A+M */
function runScratchCode(){return new Promise(res=>{show('code');const box=$('codeBox');box.innerHTML='';$('codeT').textContent='Dein Code für den Live-Tracker';$('codeS').textContent='Rubbel ihn frei und merk ihn dir gut.';
  const card=el(`<div class="sc"><div class="scv">A<span>+</span>M</div><canvas></canvas></div>`);box.appendChild(card);
  const cv=card.querySelector('canvas');requestAnimationFrame(()=>{const r=cv.getBoundingClientRect(),k=2;cv.width=r.width*k;cv.height=r.height*k;const g=cv.getContext('2d');g.scale(k,k);
    const gr=g.createLinearGradient(0,0,r.width,r.height);gr.addColorStop(0,'#b8860b');gr.addColorStop(.3,'#ffd76a');gr.addColorStop(.55,'#c9971c');gr.addColorStop(.8,'#ffe9a3');gr.addColorStop(1,'#a8740a');g.fillStyle=gr;g.fillRect(0,0,r.width,r.height);
    for(let i=0;i<3000;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.12})`;g.fillRect(Math.random()*r.width,Math.random()*r.height,1,1);}
    g.fillStyle='#6b4a00';g.textAlign='center';g.font='800 22px -apple-system,Helvetica';g.fillText('Hier rubbeln',r.width/2,r.height/2+8);
    let n=0,gone=false,lp=null;
    drag(cv,{down:e=>{const b=cv.getBoundingClientRect();lp={x:e.clientX-b.left,y:e.clientY-b.top};},move:e=>{if(gone)return;const b=cv.getBoundingClientRect();const p={x:e.clientX-b.left,y:e.clientY-b.top};g.globalCompositeOperation='destination-out';g.lineWidth=46;g.lineCap='round';g.beginPath();g.moveTo(lp.x,lp.y);g.lineTo(p.x,p.y);g.stroke();lp=p;
      if(++n%3===0)noise(.04,3500,.05);
      if(n%10===0){const d=g.getImageData(0,0,cv.width,cv.height).data;let cl=0,t=0;for(let i=3;i<d.length;i+=4*61){t++;if(d[i]<20)cl++;}if(cl/t>.55){gone=true;cv.style.transition='opacity .6s';cv.style.opacity=0;sfx('star',.8);beat();confetti(box,120,['#ffd60a','#fff','#ff3b30']);
        $('codeS').textContent='Merk ihn dir: A + M. Den brauchst du gleich.';setTimeout(res,3200);}}}});});});}

/* Code-Sperre im iPhone-Stil */
function codeLock(first){return new Promise(res=>{show('lock');const dots=[...document.querySelectorAll('#lock .dots i')];let entry=[];const sol=['A','+','M'];
  $('lockT').textContent=first?'Code eingeben':'Live-Tracker gesperrt';$('lockS').textContent=first?'Gib den Code ein, den du gerade freigerubbelt hast.':'Gib deinen Code ein. Du hast ihn im letzten Türchen freigerubbelt.';
  const paint=()=>dots.forEach((d,i)=>d.classList.toggle('on',i<entry.length));paint();
  const keys=document.querySelectorAll('#lock .keys button');keys.forEach(b=>b.onclick=()=>{const k=b.dataset.k;tone(1200,.04,.04);vib(10);
    if(k==='del'){entry.pop();paint();return;}if(entry.length>=3)return;entry.push(k);paint();
    if(entry.length===3){if(entry.join('')===sol.join('')){chime();beat();$('lockS').textContent='Entsperrt.';document.querySelector('#lock .dots').classList.add('ok');setTimeout(()=>{document.querySelector('#lock .dots').classList.remove('ok');res();},900);}
      else{tone(200,.25,.08,'sawtooth');vib([60,40,60]);const ds=document.querySelector('#lock .dots');ds.classList.remove('shake');void ds.offsetWidth;ds.classList.add('shake');setTimeout(()=>{entry=[];paint();},450);}}});});}

/* Beim späteren Öffnen: erst Code */
window.lockedHome=async()=>{let ok=false;try{ok=sessionStorage.getItem('am-ok')==='1';}catch(e){}if(!ok){await codeLock(false);try{sessionStorage.setItem('am-ok','1')}catch(e){}}goHome(false);};
window.runAfter=runAfter;

/* ---------- Videos: die ersten Sekunden mit Originalton, Musik leiser dahinter ---------- */
const VIDS=['day3','day9'],VBUF={};
function loadVidAudio(n){const a=ac();if(!a||VBUF[n])return;VBUF[n]='load';fetch(`rc/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b,d=>VBUF[n]=d,()=>{VBUF[n]=null;})).catch(()=>{VBUF[n]=null;});}
let vSrc=null,vT=0;
window.onVideoSlide=d=>{const a=ac();const n=d[4];if(n!=='day3'&&n!=='day9'){window.offVideoSlide();return;}if(SFXG)SFXG.gain.value=1;try{vSrc&&vSrc.stop();}catch(e){}clearTimeout(vT);
  const b=VBUF[n];if(!a||!b||b==='load')return;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=1;s.connect(g);g.connect(a.destination);
  const v=$('card').querySelector('video');try{if(v)v.currentTime=0;}catch(e){}s.start();vSrc=s;musVol(.28,.2);vT=setTimeout(()=>musVol(1,.6),n==='day3'?7600:4600);};
window.offVideoSlide=()=>{try{vSrc&&vSrc.stop();}catch(e){}vSrc=null;clearTimeout(vT);musVol(1,.4);};

/* ---------- Fotobox: der neue Streifen wird gedruckt ---------- */
async function runFotobox(){const st=$('fbstrip'),cnt=$('fbcnt'),lab=$('fbl');
  const her=(window.HER||[]);const hs=[0,1].map(k=>her[k]||null);
  st.innerHTML=`<div class="fbrow"><div class="fbf"><img src="fb1.jpg"></div><div class="fbf">${hs[0]?`<img src="${hs[0]}">`:'<img src="strip_old.jpg" style="object-position:100% 8%">'}</div></div>
    <div class="fbrow"><div class="fbf"><img src="fb2.jpg"></div><div class="fbf">${hs[1]?`<img src="${hs[1]}">`:'<img src="strip_old.jpg" style="object-position:100% 92%">'}</div></div>
    <div class="fbt">LONG-DISTANCE PHOTOBOOTH</div><div class="fbd">24.12.2026 · DE ♥ USA</div>`;
  st.classList.remove('out');lab.classList.remove('on');show('fbx');if(SFXG)SFXG.gain.value=1;await wait(700);
  for(const n of[3,2,1]){cnt.textContent=n;cnt.classList.remove('pop');void cnt.offsetWidth;cnt.classList.add('pop');tone(880,.1,.05);await wait(480);}
  cnt.textContent='';const fl=$('flash');fl.className='flash';void fl.offsetWidth;fl.className='flash on';$('fbx').appendChild(fl);noise(.12,4000,.22);
  await wait(400);st.classList.add('out');noise(2.2,1200,.05,'bandpass');
  await wait(2300);st.querySelectorAll('.fbf').forEach(x=>x.classList.add('dev'));
  await wait(1100);lab.textContent='Links: ich, 24 Stunden davor. Rechts: du, heute.';lab.classList.add('on');
  const nx=$('fbnext');nx.classList.add('on');await new Promise(r=>{nx.onclick=()=>{tone(660,.06,.04);r();};});nx.classList.remove('on');$('story').appendChild(fl);}

/* ---------- Florida-Video mit den Affen, ab hier läuft „Roses“ ---------- */
async function runFlorida(){window.KEEPMUS=true;show('vid');const v=$('vidEl');v.muted=true;v.playsInline=true;v.src='rc/florida.mp4';
  musVol(0,.5);await wait(700);try{mus.pause();mus.src='m/roses.mp3';mus.loop=true;const sk=()=>{try{if(mus.currentTime<9)mus.currentTime=10;}catch(e){}};mus.addEventListener('loadedmetadata',sk,{once:true});mus.addEventListener('playing',sk,{once:true});try{mus.currentTime=10}catch(e){}const pp=mus.play();if(pp)pp.catch(()=>{});}catch(e){}musVol(1,.4);
  try{const vp=v.play();if(vp)vp.catch(()=>{});}catch(e){}$('vidSkip').classList.remove('on');setTimeout(()=>$('vidSkip').classList.add('on'),5000);
  await new Promise(r=>{let d=false;const fin=()=>{if(!d){d=true;r();}};v.onended=fin;v.onerror=fin;$('vidSkip').onclick=fin;setTimeout(fin,22000);});try{v.pause()}catch(e){}await wait(200);}
