/* Die 23 Mitmach-Momente. Jede Funktion bekommt h = {L, card, media, hint, done, alive} */
const ACTS={};
function el(html){const t=document.createElement('div');t.innerHTML=html.trim();return t.firstChild;}
function rel(L,e){const r=L.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height};}
function drag(node,{down,move,up}){let on=false;node.addEventListener('pointerdown',e=>{on=true;try{node.setPointerCapture(e.pointerId)}catch(_){}down&&down(e);e.preventDefault();});
  node.addEventListener('pointermove',e=>{if(on)move&&move(e);});const end=e=>{if(!on)return;on=false;up&&up(e);};node.addEventListener('pointerup',end);node.addEventListener('pointercancel',end);}
function tap(node,fn){node.addEventListener('click',fn);}
const IMG=p=>`../${p}`;
ACTS.def=h=>h.done();

/* 1 – Rubbeln */
ACTS[1]=h=>{const{L}=h;const c=document.createElement('canvas');L.appendChild(c);const r=L.getBoundingClientRect(),k=2;c.width=r.width*k;c.height=r.height*k;const g=c.getContext('2d');g.scale(k,k);
  const gr=g.createLinearGradient(0,0,r.width,r.height);gr.addColorStop(0,'#d9dde3');gr.addColorStop(.5,'#f4f6f8');gr.addColorStop(1,'#b9bec6');g.fillStyle=gr;g.fillRect(0,0,r.width,r.height);
  for(let i=0;i<2500;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.06})`;g.fillRect(Math.random()*r.width,Math.random()*r.height,1,1);}
  const fs=Math.min(26,r.width/9);g.fillStyle='#8e939b';g.font=`700 ${fs}px -apple-system,Helvetica`;g.textAlign='center';g.fillText('Rubbel mich frei',r.width/2,r.height/2);g.font=`500 ${fs*.55}px -apple-system,Helvetica`;g.fillText('wie am 1. Dezember',r.width/2,r.height/2+fs);
  h.hint('Mit dem Finger rubbeln');let n=0,gone=false,last=null;
  drag(c,{down:e=>{last=rel(L,e);},move:e=>{if(gone)return;const p=rel(L,e);g.globalCompositeOperation='destination-out';g.lineWidth=56;g.lineCap='round';g.beginPath();g.moveTo(last.x,last.y);g.lineTo(p.x,p.y);g.stroke();last=p;
    if(++n%3===0)noise(.04,3500,.05);
    if(n%12===0){const d=g.getImageData(0,0,c.width,c.height).data;let cl=0,t=0;for(let i=3;i<d.length;i+=4*97){t++;if(d[i]<20)cl++;}if(cl/t>.45){gone=true;c.style.transition='opacity .6s';c.style.opacity=0;sfx('sparkle',.7);h.done('Frei gerubbelt');}}}});};

/* 2 – Ranking: Angelina auf Platz 1 ziehen */
ACTS[2]=h=>{const{L}=h;L.style.background='linear-gradient(#0008,#000c)';
  const rows=[1,2,3,4,5].map(n=>`<div class="rk" data-n="${n}" style="display:flex;align-items:center;gap:12px;height:15%;margin:0 16px 2.4%;border-radius:14px;background:#ffffff1a;border:1.5px dashed #ffffff40;padding:0 12px"><b style="width:30px;height:30px;border-radius:8px;background:#b0f;display:grid;place-items:center;font-size:16px">${n}</b><span style="opacity:.5;font-weight:600">${n===1?'Platz 1':'…'}</span></div>`).join('');
  L.appendChild(el(`<div style="position:absolute;inset:0;padding-top:12%">${rows}</div>`));
  const chip=el(`<div style="position:absolute;left:50%;bottom:16%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#fff;color:#000;border-radius:999px;padding:6px 16px 6px 6px;font-weight:700;box-shadow:0 10px 30px #0008;touch-action:none;z-index:3"><img src="${IMG('ranking/angelina.png')}" style="width:44px;height:44px;border-radius:50%">Angelina</div>`);L.appendChild(chip);
  h.hint('Zieh dich auf Platz 1');let sx,sy,ok=false;
  drag(chip,{down:e=>{sx=e.clientX;sy=e.clientY;chip.style.transition='none';tone(660,.08,.04);},move:e=>{chip.style.transform=`translate(calc(-50% + ${e.clientX-sx}px),${e.clientY-sy}px) scale(1.06)`;},
    up:e=>{if(ok)return;const r1=L.querySelector('.rk').getBoundingClientRect();chip.style.transition='transform .45s cubic-bezier(.2,1.3,.4,1)';
      const cr=chip.getBoundingClientRect(),cy=cr.top+cr.height/2;
      if(cy<r1.bottom+10){ok=true;const t=r1.top+r1.height/2-(cr.top+cr.height/2)+(e.clientY-sy);chip.style.transform=`translate(-50%,${t}px)`;const r=L.querySelector('.rk');r.style.background='#b0f';r.style.borderStyle='solid';r.querySelector('span').textContent='';sfx('star',.7);confetti(L,70);h.done('Platz 1. Natürlich.');}
      else{chip.style.transform='translateX(-50%)';chip.classList.add('shake');setTimeout(()=>chip.classList.remove('shake'),500);tone(220,.15,.05,'square');}}});};

/* 3 & 22 – Video mit Ton */
function videoAct(h,label,doneMsg){const{L}=h;const v=h.media;const b=el(`<div class="ctr"><div class="bigbtn"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="#000"/></svg></div><div class="sub" style="opacity:1;margin-top:14px;font-weight:600;text-shadow:0 1px 8px #000">${label}</div></div>`);L.appendChild(b);
  h.hint('Antippen – mit Ton');tap(b,()=>{if(!v)return h.done();b.style.transition='opacity .4s';b.style.opacity=0;b.style.pointerEvents='none';duck(true);try{v.loop=false;v.currentTime=0;v.muted=false;v.volume=1;v.play();}catch(e){}
    setTimeout(()=>{if(!h.alive())return;v.muted=true;duck(false);h.done(doneMsg,1200);},4900);});}
ACTS[3]=h=>videoAct(h,'Ein Moment aus meinem Vlog','Das war ich');
ACTS[22]=h=>videoAct(h,'Nochmal kurz wir zwei','Bald in echt');

/* 4 – Koffer packen */
ACTS[4]=h=>{const{L}=h;L.style.background='#fff4f4';
  L.appendChild(el(`<div style="position:absolute;inset:0"><div class="tt" style="color:#d0021b;position:absolute;top:8%;width:100%;text-align:center">Pack’s ein!</div>
  <svg id="case" viewBox="0 0 200 170" style="position:absolute;left:12%;width:76%;top:26%;overflow:visible">
   <rect x="70" y="18" width="60" height="22" rx="10" fill="none" stroke="#d0021b" stroke-width="7"/>
   <rect x="10" y="38" width="180" height="120" rx="18" fill="#ff8a95"/><rect x="10" y="38" width="180" height="120" rx="18" fill="none" stroke="#d0021b" stroke-width="4"/>
   <g id="lid" style="transform-origin:100px 38px;transition:transform .6s cubic-bezier(.3,1.4,.5,1)"><rect x="10" y="-62" width="180" height="100" rx="18" fill="#ffb3ba" stroke="#d0021b" stroke-width="4"/><text id="lidt" x="100" y="-8" font-size="15" font-weight="800" text-anchor="middle" fill="#d0021b" font-family="-apple-system">DE + USA</text></g>
   <rect x="20" y="52" width="160" height="96" rx="12" fill="#c2182b" opacity=".18"/></svg>
  <div id="items" style="position:absolute;left:0;right:0;bottom:7%;display:flex;justify-content:center;gap:14px"></div></div>`));
  const lid=L.querySelector('#lid');const items=L.querySelector('#items');
  const it=[['Süße Snacks','<rect x="4" y="9" width="16" height="7" rx="2" fill="#8b4513"/><path d="M4 9l3-3M20 16l-3 3" stroke="#d0021b" stroke-width="2"/>'],['dm-Must-Haves','<rect x="8" y="7" width="8" height="13" rx="2.5" fill="#2bb5a6"/><rect x="10" y="3" width="4" height="4" rx="1" fill="#1a8a7e"/>']];
  let n=0;it.forEach(([t,s])=>{const b=el(`<div style="background:#fff;border:2px solid #d0021b;border-radius:16px;padding:10px 12px;text-align:center;color:#d0021b;font-weight:700;font-size:13px;width:42%;touch-action:none"><svg viewBox="0 0 24 24" style="width:36px;height:36px;display:block;margin:0 auto 4px">${s}</svg>${t}</div>`);items.appendChild(b);
    tap(b,()=>{if(b.dataset.in)return;b.dataset.in=1;const cr=L.querySelector('#case').getBoundingClientRect(),br=b.getBoundingClientRect();b.style.transition='transform .6s cubic-bezier(.5,-.3,.6,1),opacity .6s';b.style.transform=`translate(${cr.left+cr.width/2-br.left-br.width/2}px,${cr.top+cr.height*.55-br.top-br.height/2}px) scale(.3)`;b.style.opacity=0;sfx('whoosh',.4,1.3);
      setTimeout(()=>{thunk();if(++n===2){L.querySelector('#lidt').style.opacity=0;lid.style.transform='scaleY(-1)';setTimeout(()=>{noise(.5,3000,.15);sfx('clicks',.5);},350);h.done('Gepackt. Kommt am 25. mit.');}},600);});});
  h.hint('Beides in den Koffer tippen');};

/* 5 – Schneekugel */
ACTS.snowLocal=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 40%,#1b2a4a,#070b16)';
  const g0=el(`<div style="position:absolute;left:8%;right:8%;top:22%;aspect-ratio:1;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 40px #fff6,0 20px 60px #0009;touch-action:none"><img src="${IMG('snowglobe.jpg')}" style="width:100%;height:100%;object-fit:cover"><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 30% 25%,#ffffff70,#fff0 35%)"></div></div>`);L.appendChild(g0);
  L.appendChild(el(`<div style="position:absolute;left:22%;right:22%;top:calc(16% + 84vw*.84*0 + 0px);"></div>`));
  const base=el(`<div style="position:absolute;left:22%;right:22%;height:9%;border-radius:0 0 18px 18px;background:linear-gradient(#8a5a2b,#5a3714);"></div>`);L.appendChild(base);
  requestAnimationFrame(()=>{const r=g0.getBoundingClientRect(),lr=L.getBoundingClientRect();base.style.top=(r.bottom-lr.top-10)+'px';});
  const c=g0.querySelector('canvas');const k=2;let W,H,g;const fl=[];
  const fit=()=>{const r=g0.getBoundingClientRect();W=r.width;H=r.height;c.width=W*k;c.height=H*k;g=c.getContext('2d');g.scale(k,k);};fit();
  for(let i=0;i<40;i++)fl.push({x:Math.random()*W,y:H*.75+Math.random()*H*.2,vx:0,vy:0,r:1+Math.random()*2.2});
  let shakes=0,lastDir=0,lx=null,fin=false;
  const loop=()=>{if(!h.alive())return;g.clearRect(0,0,W,H);for(const f of fl){f.vy+=.03;f.vx*=.98;f.vy*=.985;f.x+=f.vx+Math.sin(pnow()/700+f.r)*.15;f.y+=f.vy;if(f.y>H*.92){f.y=H*.92;f.vy=0;}if(f.x<0)f.x=W;if(f.x>W)f.x=0;g.fillStyle='#fff';g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill();}requestAnimationFrame(loop);};loop();
  const stir=(dx)=>{for(const f of fl){f.vx+=dx*.06*(.5+Math.random());f.vy-=Math.random()*3.5;}if(fl.length<260)for(let i=0;i<20;i++)fl.push({x:Math.random()*W,y:Math.random()*H*.6,vx:(Math.random()-.5)*2,vy:Math.random(),r:1+Math.random()*2.4});};
  drag(g0,{down:e=>{lx=e.clientX;},move:e=>{const dx=e.clientX-lx;lx=e.clientX;g0.style.transform=`rotate(${clamp(dx,-12,12)}deg)`;const dir=Math.sign(dx);if(Math.abs(dx)>4&&dir!==lastDir){lastDir=dir;shakes++;stir(dx*3);noise(.12,5000,.06);vib(10);
    if(shakes>=6&&!fin){fin=true;setTimeout(()=>{sfx('sparkle',.6);h.done('Es schneit bei uns');},500);}}},up:()=>{g0.style.transition='transform .4s';g0.style.transform='';setTimeout(()=>g0.style.transition='',400);}});
  if(motionOK){const onM=e=>{if(!h.alive()||fin){removeEventListener('devicemotion',onM);return;}const a=e.accelerationIncludingGravity||e.acceleration;if(!a)return;const m=Math.hypot(a.x||0,a.y||0,a.z||0);if(m>19&&pnow()-(onM.t||0)>180){onM.t=pnow();const dx=(a.x||1)*4;shakes++;stir(dx);g0.style.transform=`rotate(${clamp(dx,-12,12)}deg)`;setTimeout(()=>g0.style.transform='',150);noise(.12,5000,.06);vib(10);
      if(shakes>=6&&!fin){fin=true;setTimeout(()=>{sfx('sparkle',.6);h.done('Es schneit bei uns');},500);}}};addEventListener('devicemotion',onM);}
  h.hint(motionOK?'Handy schütteln – oder hin und her wischen':'Hin und her wischen = schütteln');};

/* 6 – Nikolaus: eine von drei Türen */
ACTS[6]=h=>{const{L}=h;L.style.background='linear-gradient(#1c2347,#0c1024)';
  L.appendChild(el(`<div class="tt" style="position:absolute;top:10%;width:100%;text-align:center">Welche Tür?</div>`));
  const row=el(`<div style="position:absolute;left:6%;right:6%;top:30%;display:flex;gap:4%;perspective:600px"></div>`);L.appendChild(row);
  const STAR='<svg viewBox="0 0 24 24" style="width:70%;filter:drop-shadow(0 0 12px #ffd60a)"><path fill="#ffd60a" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';
  let fin=false;for(let i=0;i<3;i++){const d=el(`<div style="flex:1;aspect-ratio:.5;position:relative"><div style="position:absolute;inset:0;border-radius:10px 10px 4px 4px;background:#0a0d1c;display:grid;place-items:center">${STAR}</div><div class="door" style="position:absolute;inset:0;border-radius:10px 10px 4px 4px;background:linear-gradient(#a0201e,#6e1210);border:3px solid #d8a83c;transform-origin:left center;transition:transform .9s cubic-bezier(.3,1.2,.4,1);box-shadow:0 10px 20px #0008"><div style="position:absolute;right:12%;top:50%;width:9px;height:9px;border-radius:50%;background:#ffd60a"></div><div style="position:absolute;left:14%;right:14%;top:10%;height:30%;border:2px solid #d8a83c88;border-radius:6px"></div><div style="position:absolute;left:14%;right:14%;top:58%;height:30%;border:2px solid #d8a83c88;border-radius:6px"></div></div></div>`);row.appendChild(d);
    tap(d,()=>{if(fin)return;fin=true;sfx('knock',.7);setTimeout(()=>{sfx('creak',.6);d.querySelector('.door').style.transform='rotateY(-110deg)';setTimeout(()=>{sfx('star',.8);const r=d.getBoundingClientRect(),lr=L.getBoundingClientRect();confetti(L,50,['#ffd60a','#fff','#ffe680']);h.done('Ein Stern für dich');},500);},350);});}
  h.hint('Tipp auf eine Tür');};

/* 7 – Sammelkarte drehen */
ACTS[7]=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 30%,#2a3570,#0b0f24)';L.style.perspective='800px';
  const cd=el(`<div style="position:absolute;left:14%;right:14%;top:12%;aspect-ratio:.72;border-radius:18px;overflow:hidden;transform-style:preserve-3d;box-shadow:0 30px 60px #000a;border:4px solid #ffd60a;touch-action:none;transition:transform .2s"><img src="${IMG('photos/card-maxi.jpg')}" style="width:100%;height:100%;object-fit:cover"><div class="holo" style="position:absolute;inset:0;mix-blend-mode:color-dodge;opacity:.55;background:linear-gradient(115deg,transparent 20%,#ff0080 35%,#00e5ff 45%,#ffe600 55%,transparent 70%);background-size:250% 250%"></div><div style="position:absolute;left:0;right:0;bottom:0;padding:10px 12px;background:linear-gradient(transparent,#000c);font-weight:800;font-size:15px">MAXI <span style="float:right;color:#ffd60a">1/1</span></div></div>`);L.appendChild(cd);
  const holo=cd.querySelector('.holo');let tot=0,lx,ly,fin=false;
  drag(cd,{down:e=>{lx=e.clientX;ly=e.clientY;sfx('foil',.4);},move:e=>{const r=cd.getBoundingClientRect();const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;cd.style.transform=`rotateY(${px*40}deg) rotateX(${-py*30}deg)`;holo.style.backgroundPosition=`${50+px*120}% ${50+py*120}%`;tot+=Math.hypot(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;
    if(tot>420&&!fin){fin=true;sfx('sparkle',.7);h.done('Limited Edition. 1 von 1.');}},up:()=>{cd.style.transform='';}});
  h.hint('Karte mit dem Finger kippen');};

/* 8 – Boarding Pass abreißen */
ACTS[8]=h=>{const{L}=h;L.style.background='linear-gradient(#bfe3ff,#e8f5ff)';
  const bp=el(`<div style="position:absolute;left:8%;right:8%;top:12%;color:#0b1b3a">
   <div style="background:#fff;border-radius:18px 18px 0 0;padding:16px;box-shadow:0 10px 30px #0002"><div style="font-size:11px;font-weight:800;letter-spacing:.14em;color:#ff6a00">BOARDING PASS · FLORIDA TRIP</div>
   <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px"><div><div style="font-size:34px;font-weight:800">FRA</div><div style="font-size:12px;opacity:.6">Winter</div></div><svg viewBox="0 0 24 24" style="width:30px"><path fill="#0b1b3a" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)"/></svg><div style="text-align:right"><div style="font-size:34px;font-weight:800">RSW</div><div style="font-size:12px;opacity:.6">Florida</div></div></div>
   <div style="display:flex;justify-content:space-between;margin-top:16px;font-size:12px"><div><div style="opacity:.5">PASSAGIERE</div><b>Angelina &amp; Maxi</b></div><div style="text-align:right"><div style="opacity:.5">DATUM</div><b>02.01.2027</b></div></div></div>
   <div style="height:0;border-top:3px dashed #c8d6e5;margin:0 14px"></div>
   <div class="stub" style="background:#fff;border-radius:0 0 18px 18px;padding:14px 16px;display:flex;align-items:center;justify-content:space-between;touch-action:none;transform-origin:20% 0;box-shadow:0 10px 30px #0002"><div><div style="font-size:11px;opacity:.5">SITZ</div><b>direkt neben dir</b></div><svg viewBox="0 0 80 30" style="width:90px">${Array.from({length:26},(_,i)=>`<rect x="${i*3}" y="0" width="${(i*7)%3+1}" height="30" fill="#0b1b3a"/>`).join('')}</svg></div></div>`);L.appendChild(bp);
  const st=bp.querySelector('.stub');let sy,fin=false;
  drag(st,{down:e=>{sy=e.clientY;st.style.transition='none';},move:e=>{const d=Math.max(0,e.clientY-sy);st.style.transform=`translateY(${d*.4}px) rotate(${d*.08}deg)`;if(d>12&&!st.dataset.r){st.dataset.r=1;noise(.3,2500,.12);}
    if(d>90&&!fin){fin=true;sfx('rip',.8);st.style.transition='transform 1s cubic-bezier(.5,0,.8,.5),opacity 1s';st.style.transform='translateY(320px) rotate(28deg)';st.style.opacity=0;h.done('Abgerissen. Florida wartet.');}},
    up:()=>{if(!fin){st.style.transition='transform .3s';st.style.transform='';delete st.dataset.r;}}});
  h.hint('Abschnitt nach unten abreißen');};

/* 9 – Platz 1 aufdecken */
ACTS[9]=h=>{const{L}=h;L.style.background='linear-gradient(#000a,#000e)';
  const list=el(`<div style="position:absolute;inset:7% 14% 20%;display:flex;flex-direction:column;gap:2.2%"></div>`);L.appendChild(list);
  for(let n=10;n>=1;n--)list.appendChild(el(`<div style="flex:1;display:flex;align-items:center;gap:10px"><b style="width:30px;height:100%;max-height:34px;border-radius:7px;background:${n===1?'#ffd60a':'#b0f'};color:${n===1?'#000':'#fff'};display:grid;place-items:center">${n}</b><div class="tile" style="flex:1;height:100%;border-radius:8px;background:#ffffff14"></div></div>`));
  const btn=el(`<div style="position:absolute;left:50%;bottom:9%;transform:translateX(-50%);background:#ffd60a;color:#000;font-weight:800;padding:12px 22px;border-radius:999px;white-space:nowrap">Platz 1 aufdecken</div>`);L.appendChild(btn);
  h.hint('Wer ist Platz 1?');tap(btn,()=>{if(btn.dataset.x)return;btn.dataset.x=1;btn.style.opacity=.4;drumroll(1500);
    setTimeout(()=>{const t=list.lastChild.querySelector('.tile');t.style.background=`url(${IMG('ranking/angelina.png')}) left center/contain no-repeat, linear-gradient(90deg,#ffd60a,#ff9500)`;t.innerHTML='<span style="margin-left:48px;line-height:34px;font-weight:800;color:#000">Angelina</span>';t.style.display='flex';t.classList.add('pop');
      thunk();cheer();confetti(L,110);btn.textContent='Immer.';btn.style.opacity=1;h.done('Platz 1. Immer.');},1550);});};

/* 10 – Glücksrad */
ACTS[10]=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 45%,#4b1d8f,#16052e)';
  const N=10,cols=['#ff3b30','#ff9500','#ffcc00','#34c759','#00c7be','#007aff','#5856d6','#af52de','#ff2d55','#a2845e'];
  let seg='';for(let i=0;i<N;i++){const a0=i/N*Math.PI*2-Math.PI/2,a1=(i+1)/N*Math.PI*2-Math.PI/2;seg+=`<path d="M0 0 L${Math.cos(a0)*100} ${Math.sin(a0)*100} A100 100 0 0 1 ${Math.cos(a1)*100} ${Math.sin(a1)*100}Z" fill="${cols[i]}" stroke="#fff" stroke-width="1.5"/>`;}
  const wrap=el(`<div style="position:absolute;left:8%;right:8%;top:14%;aspect-ratio:1;touch-action:none"><svg class="wh" viewBox="-104 -104 208 208" style="width:100%;height:100%;filter:drop-shadow(0 16px 30px #0008)"><circle r="103" fill="#fff"/>${seg}<circle r="16" fill="#fff"/><path d="M0 -9c2-5 9-5 9 1 0 5-9 10-9 10s-9-5-9-10c0-6 7-6 9-1z" fill="#ff2d55"/></svg><svg viewBox="0 0 20 24" style="position:absolute;left:50%;top:-14px;width:26px;transform:translateX(-50%)"><path d="M10 24L0 0h20z" fill="#fff"/></svg></div>`);L.appendChild(wrap);
  const wh=wrap.querySelector('.wh');let ang=0,spinning=false,sy;
  const spin=(pow)=>{if(spinning)return;spinning=true;const target=ang+360*(4+pow*3)+Math.random()*360;const t0=pnow(),dur=3600,a0=ang;let lastSeg=-1;
    const f=()=>{const p=clamp((pnow()-t0)/dur,0,1),e=1-Math.pow(1-p,4);ang=a0+(target-a0)*e;wh.style.transform=`rotate(${ang}deg)`;const s=Math.floor(((ang%360)+360)%360/36);if(s!==lastSeg){lastSeg=s;tone(1800,.03,.04,'square');}
      if(p<1)requestAnimationFrame(f);else{const k=window.FIXST||1+Math.floor(Math.random()*10);const st=el(`<img src="${IMG('stickers/s'+k+'.png')}" class="pop" style="position:absolute;left:25%;width:50%;top:28%;filter:drop-shadow(0 10px 20px #0009);z-index:4">`);L.appendChild(st);sfx('star',.8);confetti(L,60);h.done('Neuer Sticker!');}};requestAnimationFrame(f);};
  drag(wrap,{down:e=>{sy=e.clientY;},up:e=>{spin(clamp(Math.abs(e.clientY-sy)/200,0,1));}});
  h.hint('Am Rad drehen');};

/* 11 – Glückskeks */
const QUOTES=[['Gib jedem Tag die Chance, der schönste deines Lebens zu werden.','Mark Twain'],['Glück ist das Einzige, das sich verdoppelt, wenn man es teilt.','Albert Schweitzer'],['Wohin du auch gehst, geh mit deinem ganzen Herzen.','Konfuzius'],['Und jedem Anfang wohnt ein Zauber inne.','Hermann Hesse'],['Ein Lächeln ist die kürzeste Verbindung zwischen zwei Menschen.','Victor Borge']];
ACTS[11]=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 40%,#e0242a,#8e0d12)';
  const ck=el(`<div style="position:absolute;left:14%;right:14%;top:26%;aspect-ratio:1.3;touch-action:none"><svg viewBox="0 0 200 150" style="width:100%;overflow:visible">
   <g class="l" style="transition:transform .7s cubic-bezier(.2,1,.3,1);transform-origin:100px 100px"><path d="M100 20 C40 20 8 70 20 118 C40 100 70 96 100 112 Z" fill="#e8a94c" stroke="#b9772a" stroke-width="3"/></g>
   <g class="r" style="transition:transform .7s cubic-bezier(.2,1,.3,1);transform-origin:100px 100px"><path d="M100 20 C160 20 192 70 180 118 C160 100 130 96 100 112 Z" fill="#f0b65a" stroke="#b9772a" stroke-width="3"/></g></svg></div>`);L.appendChild(ck);
  const q=window.FIXQ||QUOTES[Math.floor(Math.random()*QUOTES.length)];
  const paper=el(`<div style="position:absolute;left:10%;right:10%;top:44%;background:#fffdf5;color:#3a1a00;border-radius:4px;padding:14px 16px;text-align:center;font-size:15px;font-weight:600;line-height:1.35;box-shadow:0 8px 20px #0005;transform:scaleX(0);transition:transform .7s cubic-bezier(.2,1.3,.4,1) .2s">„${q[0]}“<div style="font-size:12px;opacity:.6;margin-top:6px;font-weight:500">${q[1]}</div></div>`);L.appendChild(paper);
  let n=0;tap(ck,()=>{n++;noise(.08,1500+n*600,.2);vib(15);ck.classList.remove('shake');void ck.offsetWidth;ck.classList.add('shake');
    if(n>=3){ck.querySelector('.l').style.transform='translate(-60px,40px) rotate(-30deg)';ck.querySelector('.r').style.transform='translate(60px,40px) rotate(30deg)';noise(.25,900,.3);sfx('sparkle',.6);paper.style.transform='none';h.done('Dein Glücksspruch',3600);}});
  h.hint('Dreimal auf den Keks tippen');};

/* 12 – Photobooth */
ACTS[12]=h=>{const{L}=h;L.style.background='#f7f3ea';L.style.color='#222';
  const strip=el(`<div style="position:absolute;left:10%;right:10%;top:17%;bottom:24%;background:#fff;padding:8px;box-shadow:0 12px 30px #0003;display:flex;gap:6px;transform:rotate(-1.5deg)">
    <div style="flex:1;display:flex;flex-direction:column;gap:6px"><img src="fb1.jpg" style="flex:1;min-height:0;object-fit:cover;width:100%"><img src="fb2.jpg" style="flex:1;min-height:0;object-fit:cover;width:100%"></div>
    <div class="me" style="flex:1;display:flex;flex-direction:column;gap:6px"><div class="f1" style="flex:1;background:#ddd;position:relative;overflow:hidden;display:grid;place-items:center;color:#999;font-size:12px;font-weight:600">du</div><div class="f2" style="flex:1;background:#ddd;position:relative;overflow:hidden;display:grid;place-items:center;color:#999;font-size:12px;font-weight:600">du</div></div></div>`);L.appendChild(strip);
  const cnt=el(`<div style="position:absolute;inset:0;display:grid;place-items:center;font-size:110px;font-weight:800;color:#fff;text-shadow:0 6px 30px #0009;pointer-events:none;z-index:5"></div>`);L.appendChild(cnt);
  const btn=el(`<div style="position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 84px);transform:translateX(-50%);width:70px;height:70px;border-radius:50%;border:5px solid #222;background:#ff3b30;box-shadow:0 0 0 4px #fff inset"></div>`);L.appendChild(btn);
  h.hint('Auslöser drücken');let busy=false;
  tap(btn,async()=>{if(busy)return;busy=true;btn.style.opacity=.4;let st=null;const f1=strip.querySelector('.f1'),f2=strip.querySelector('.f2');
    try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:640},audio:false});CAM=st;}catch(e){st=null;}if(!h.alive()){stopCam();return;}
    const shoot=async(frame)=>{if(st){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.srcObject=st;v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)';frame.innerHTML='';frame.appendChild(v);try{await v.play();}catch(e){}}
      for(const n of [3,2,1]){cnt.textContent=n;cnt.classList.remove('pop');void cnt.offsetWidth;cnt.classList.add('pop');tone(880,.12,.06);await wait(750);}cnt.textContent='';
      $('flash').classList.remove('on');void $('flash').offsetWidth;$('flash').classList.add('on');noise(.12,4000,.25);tone(1600,.05,.05);
      if(st){const v=frame.querySelector('video');const c=document.createElement('canvas');c.width=v.videoWidth||480;c.height=v.videoHeight||480;const g=c.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(v,0,0,c.width,c.height);frame.innerHTML=`<img src="${c.toDataURL('image/jpeg',.85)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.05) saturate(.9)">`;}
      else frame.innerHTML=`<img src="${IMG('photobooth/maxi'+(frame===f1?3:4)+'.jpg')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`;};
    await shoot(f1);if(!h.alive()){stopCam();return;}await wait(400);await shoot(f2);if(!h.alive()){stopCam();return;}
    stopCam();btn.style.display='none';
    strip.appendChild(el(`<div style="position:absolute;left:0;right:0;bottom:-26px;text-align:center;font-size:12px;font-weight:700;color:#555;letter-spacing:.1em">24.12.2026 · DE ♥ USA</div>`));
    h.done(st?'Fotostreifen komplett':'Ohne Kamera – dann eben nochmal ich',2800);});};

/* 13 – Happy Sunday Herzen */
ACTS[13]=h=>{const{L}=h;L.style.background='#fff';L.style.color='#000';
  const fig=el(`<div class="ctr" style="justify-content:flex-start;padding-top:22%"><div class="tt" style="font-family:'Chalkboard SE','Comic Sans MS',sans-serif;font-weight:400" id="sw">happy sunday!</div>
   <svg viewBox="0 0 160 220" style="width:62%;margin-top:6%;overflow:visible"><ellipse cx="80" cy="45" rx="27" ry="34" fill="#fffbe0" stroke="#000" stroke-width="3"/><circle cx="71" cy="40" r="2.5"/><circle cx="89" cy="40" r="2.5"/><path d="M68 54q12 10 24 0" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>
   <path d="M80 79v70M80 149l-22 55M80 149l22 55M80 100l-35 22M80 100l36-12" stroke="#000" stroke-width="3.5" fill="none" stroke-linecap="round"/>
   <g class="fl" style="transform-origin:120px 80px"><path d="M116 88l6-30" stroke="#2a8a2a" stroke-width="3"/><g transform="translate(122 50)">${[0,72,144,216,288].map(a=>`<ellipse rx="7" ry="11" transform="rotate(${a}) translate(0 -9)" fill="#ff7eb6"/>`).join('')}<circle r="6" fill="#ffd60a"/></g></g></svg></div>`);L.appendChild(fig);
  let n=0;tap(L,e=>{const p=rel(L,e);hearts(L,p.x,p.y,7);tone(1046+n*120,.25,.05);n++;fig.querySelector('.fl').animate([{transform:'rotate(0)'},{transform:'rotate(-14deg)'},{transform:'rotate(0)'}],{duration:400});
    if(n===4){fig.querySelector('#sw').textContent='and i love you so much';sfx('sparkle',.6);h.done('♥');}});
  h.hint('Tipp, für Herzen');};

/* 14 – Ranking-Duell: Maxis Lieblingsessen */
ACTS[14]=h=>{const{L}=h;L.style.background='linear-gradient(160deg,#3b1b62,#16081f)';
  const opts=['Pasta','Burger','Sushi','Steak','Pizza'];
  const box=el(`<div class="ctr" style="padding:0 8%"><div style="font-size:calc(12px*var(--s));letter-spacing:.16em;font-weight:700;opacity:.6">RANKING-DUELL</div><div class="tt" style="margin-top:calc(8px*var(--s))">Was ist mein<br>Lieblingsessen?</div><div class="op" style="width:100%;margin-top:calc(20px*var(--s));display:flex;flex-direction:column;gap:calc(8px*var(--s))"></div></div>`);L.appendChild(box);
  let fin=false;opts.forEach(o=>{const b=el(`<div style="background:#ffffff1f;border-radius:14px;padding:calc(12px*var(--s));font-weight:700;font-size:calc(17px*var(--s))">${o}</div>`);box.querySelector('.op').appendChild(b);
    tap(b,()=>{if(fin)return;fin=true;const right=o==='Pizza';[...box.querySelector('.op').children].forEach(x=>{if(x.textContent==='Pizza'){x.style.background='#34c759';x.classList.add('pop');}else if(x===b)x.style.background='#ff3b30';else x.style.opacity=.35;});
      if(right){chime();confetti(L,70);h.done('Richtig! Du kennst mich.');}else{tone(220,.2,.05,'square');setTimeout(()=>chime(),300);h.done('Fast – Pizza. Natürlich.');}});});
  h.hint('Tipp auf deine Antwort');};

/* 15 – Baum schmücken */
ACTS[15]=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 30%,#3a2418,#140a05)';
  const tr=el(`<svg viewBox="0 0 200 260" style="position:absolute;left:8%;width:84%;top:6%;overflow:visible"><rect x="88" y="215" width="24" height="30" fill="#6b3d1e"/><path d="M100 30L40 110h25L25 170h30L10 222h180l-45-52h30l-40-60h25z" fill="#1f6b3a"/><path d="M100 30L40 110h25L25 170h30L10 222h180l-45-52h30l-40-60h25z" fill="url(#gx)" opacity=".4"/><defs><linearGradient id="gx" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
   <g class="lights" opacity="0" style="transition:opacity .8s">${[[70,120],[100,100],[130,126],[60,180],[95,160],[140,175],[50,210],[110,200],[160,212],[85,140],[120,150]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#ffe08a" style="animation:pl ${1+i%3*.4}s infinite ${i*.1}s"/>`).join('')}</g>
   <path class="star" d="M100 6l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#ffd60a" opacity=".25" style="transition:all .6s"/></svg>`);L.appendChild(tr);
  const spots=[[72,135],[122,118],[100,190],[58,196],[142,192]];const cols=['#ff3b30','#ffd60a','#0a84ff'];let n=0;
  const tray=el(`<div style="position:absolute;left:0;right:0;bottom:6%;display:flex;justify-content:center;gap:22px"></div>`);L.appendChild(tray);
  cols.forEach((c,i)=>{const o=el(`<div style="width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff9,${c} 45%);box-shadow:0 6px 16px #0008"></div>`);tray.appendChild(o);
    tap(o,()=>{if(o.dataset.u)return;o.dataset.u=1;const svg=tr.getBoundingClientRect();const s=spots[n];const tx=svg.left+s[0]/200*svg.width,ty=svg.top+s[1]/260*svg.height;const r=o.getBoundingClientRect();o.style.transition='transform .7s cubic-bezier(.3,1.3,.5,1)';o.style.transform=`translate(${tx-r.left-r.width/2}px,${ty-r.top-r.height/2}px) scale(.55)`;
      tone(1318+n*200,.4,.05);setTimeout(()=>tone(1568+n*200,.5,.04),90);n++;
      if(n===3){setTimeout(()=>{tr.querySelector('.lights').setAttribute('opacity',1);const st=tr.querySelector('.star');st.setAttribute('opacity',1);st.style.filter='drop-shadow(0 0 10px #ffd60a)';sfx('sparkle',.8);chime();h.done('Lichter an!');},700);}});});
  h.hint('Kugeln an den Baum tippen');};

/* 16 – Postkarte Miami */
ACTS[16]=h=>{const{L}=h;L.style.background='linear-gradient(#ffd3a5,#fd6585)';L.style.perspective='900px';
  const pc=el(`<div style="position:absolute;left:8%;right:8%;top:20%;aspect-ratio:.7;transform-style:preserve-3d;transition:transform 1s cubic-bezier(.3,1.2,.4,1)">
   <div style="position:absolute;inset:0;transform:rotateY(0deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:10px;overflow:hidden;box-shadow:0 20px 40px #0005;border:6px solid #fff"><img src="${IMG('miami/southbeach-hd.webp')}" style="width:100%;height:100%;object-fit:cover"><div style="position:absolute;left:0;right:0;bottom:8%;text-align:center;font-size:30px;font-weight:900;color:#fff;text-shadow:0 3px 12px #0008;letter-spacing:-.02em">Greetings from<br>MIAMI</div></div>
   <div style="position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);border-radius:10px;background:#fffaf0;color:#1a2a5a;padding:18px;box-shadow:0 20px 40px #0005;font-family:'Snell Roundhand','Bradley Hand','Segoe Script',cursive;font-size:21px;line-height:1.35">
    <div style="position:absolute;right:14px;top:14px;width:54px;height:64px;border:2px dashed #e74c3c;display:grid;place-items:center;font-family:-apple-system;font-size:10px;font-weight:800;color:#e74c3c">USA</div>
    <div style="margin-top:62px">Liebe Angelina,<br>das war nur der virtuelle Strand.<br>Im Januar machen wir’s echt.<br><br>Dein Maxi</div></div></div>`);L.appendChild(pc);
  let fin=false;tap(pc,()=>{if(fin)return;fin=true;sfx('whoosh',.5);pc.style.transform='rotateY(180deg)';setTimeout(()=>{sfx('sparkle',.5);h.done('Post aus Miami',3400);},700);});
  h.hint('Postkarte umdrehen');};

/* 17 – Wer von uns beiden? */
const WQ=[["Wer hat zuerst „Ich liebe dich“ gesagt?",'M'],["Wer von uns beiden ist sturer?",'A'],["Wer ist pünktlicher?",'A'],["Wer drückt morgens ständig auf Snooze?",'M'],["Wer isst dem anderen die letzten Pommes weg?",'A'],["Wer verlegt ständig Handy oder Schlüssel?",'M']];
ACTS[17]=h=>{const{L}=h;L.style.background=`linear-gradient(#000a,#000d),url(${IMG('door17/bg.jpg')}) center/cover`;
  const q=WQ[Math.floor(Math.random()*WQ.length)];
  const box=el(`<div class="ctr" style="padding:0 7%"><div style="font-size:calc(12px*var(--s));letter-spacing:.16em;font-weight:700;opacity:.6">WER VON UNS BEIDEN?</div><div class="tt" style="margin-top:calc(10px*var(--s))">${q[0]}</div><div style="display:flex;gap:calc(16px*var(--s));margin-top:calc(26px*var(--s))" class="ch"></div><div class="res sub" style="margin-top:calc(16px*var(--s));opacity:0;font-weight:600;font-size:calc(16px*var(--s))"></div></div>`);L.appendChild(box);
  let fin=false;[['A','Angelina','door17/av_a.jpg'],['M','Maxi','door17/av_m.jpg']].forEach(([k,n,src])=>{const b=el(`<div style="text-align:center;transition:all .4s"><img src="${IMG(src)}" style="width:calc(100px*var(--s));height:calc(100px*var(--s));border-radius:50%;border:4px solid #fff;object-fit:cover"><div style="font-weight:700;margin-top:6px">${n}</div></div>`);box.querySelector('.ch').appendChild(b);
    tap(b,()=>{if(fin)return;fin=true;const right=k===q[1];const ans=q[1]==='A'?'Angelina':'Maxi';[...box.querySelector('.ch').children].forEach(x=>{const isAns=x.textContent.includes(ans);x.style.opacity=isAns?1:.3;x.style.transform=isAns?'scale(1.12)':'scale(.9)';x.querySelector('img').style.borderColor=isAns?'#34c759':'#fff';});
      const r=box.querySelector('.res');r.textContent=right?'Richtig!':`Haha, nein – das ist ${ans}.`;r.style.opacity=1;if(right){chime();confetti(L,60);}else{tone(220,.2,.05,'square');}h.done(right?'Du kennst uns':'Jetzt weißt du’s');});});
  h.hint('Wer ist es?');};

/* 18 – Brief öffnen */
ACTS[18]=h=>{const{L}=h;L.style.background='#fff';L.style.color='#000';
  const env=el(`<div style="position:absolute;left:8%;right:8%;top:40%;aspect-ratio:1.6">
   <svg viewBox="0 0 160 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:1"><rect x="1.5" y="1.5" width="157" height="97" rx="2" fill="#fff" stroke="#e10600" stroke-width="3"/></svg>
   <div class="letter" style="position:absolute;left:6%;right:6%;top:10%;height:86%;z-index:2;opacity:0;background:#fff;border:2px solid #e10600;border-radius:6px;padding:10px 12px;color:#e10600;line-height:1.3;transition:transform 1.1s cubic-bezier(.2,1,.3,1);font-family:'Snell Roundhand','Bradley Hand',cursive;font-size:19px"><div style="font-size:15px">Von: Maxi<br>An: Angelina</div><div style="margin-top:6px">Schau mal, eine kleine Überraschung nur für DICH!</div></div>
   <svg viewBox="0 0 160 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:3"><path d="M1.5 40 L80 74 L158.5 40 L158.5 98.5 L1.5 98.5Z" fill="#fff" stroke="#e10600" stroke-width="3" stroke-linejoin="round"/></svg>
   <svg class="fs" viewBox="0 0 160 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:4"><g class="flap" style="transform-origin:80px 1.5px;transition:transform .5s ease-in"><path d="M1.5 1.5 L80 56 L158.5 1.5Z" fill="#fff" stroke="#e10600" stroke-width="3" stroke-linejoin="round"/><path class="seal" transform="translate(80 48) scale(.9)" d="M0 -6c3-8 14-8 14 2 0 8-14 16-14 16s-14-8-14-16c0-10 11-10 14-2z" fill="#e10600"/></g></svg></div>`);L.appendChild(env);
  let fin=false;tap(env,()=>{if(fin)return;fin=true;sfx('rip',.4,1.4);const fl=env.querySelector('.flap');fl.querySelector('.seal').style.opacity=0;fl.style.transform='scaleY(-1)';
    setTimeout(()=>{env.querySelector('.fs').style.zIndex=0;env.querySelector('.letter').style.opacity=1;env.querySelector('.letter').style.transform='translateY(-78%)';sfx('whoosh',.4,1.2);},480);
    setTimeout(()=>{sfx('sparkle',.5);hearts(L,L.clientWidth/2,L.clientHeight*.3,10);h.done('Post für dich',3200);},1500);});
  h.hint('Umschlag antippen');};

/* 19 – Blumenstrauß */
ACTS[19]=h=>{const{L}=h;L.style.background='#fbf6ee';L.style.color='#3a2a1a';
  L.appendChild(el(`<div class="tt" style="position:absolute;top:5%;width:100%;text-align:center;font-size:calc(19px*var(--s))">Dein Strauß</div>`));
  const vase=el(`<div style="position:absolute;left:0;right:0;top:16%;height:52%"></div>`);L.appendChild(vase);
  vase.appendChild(el(`<svg viewBox="0 0 100 60" style="position:absolute;left:34%;width:32%;bottom:-6%;z-index:5"><path d="M10 0h80l-12 60H22z" fill="#f2c9c9" stroke="#c98b8b" stroke-width="2"/><path d="M30 14 q20 14 40 0" stroke="#d0021b" stroke-width="5" fill="none"/></svg>`));
  const F=['rosen','tulpen','sonnenblume','pfingstrosen','lavendel','margeriten'];const ang=[-24,0,24,-12,12];let n=0;
  const tray=el(`<div style="position:absolute;left:4%;right:4%;bottom:5%;display:flex;justify-content:space-between"></div>`);L.appendChild(tray);
  F.forEach(f=>{const b=el(`<div style="width:15%;aspect-ratio:.6;background:#fff;border-radius:12px;box-shadow:0 4px 12px #0001;display:grid;place-items:center;padding:4px"><img src="${IMG('door19/blumenladen/assets/blumen/'+f+'.webp')}" style="max-width:100%;max-height:100%"></div>`);tray.appendChild(b);
    tap(b,()=>{if(n>=5||b.dataset.u)return;b.dataset.u=1;b.style.opacity=.3;const a=ang[n];const im=el(`<img src="${IMG('door19/blumenladen/assets/blumen/'+f+'.webp')}" style="position:absolute;left:50%;bottom:0;height:88%;transform-origin:50% 100%;transform:translateX(-50%) rotate(${a}deg) scale(.2);transition:transform .8s cubic-bezier(.2,1.4,.4,1);z-index:${n}">`);vase.appendChild(im);requestAnimationFrame(()=>requestAnimationFrame(()=>im.style.transform=`translateX(-50%) rotate(${a}deg)`));
      tone(784+n*110,.5,.05,'triangle');n++;if(n===3){sfx('sparkle',.6);h.done('Dein Strauß',2600);}});});
  h.hint('Drei Blumen antippen');};

/* 20 – Air Hockey: ein Schuss */
ACTS[20]=h=>{const{L}=h;L.style.background='#e9f2fb';const c=document.createElement('canvas');L.appendChild(c);const r=L.getBoundingClientRect(),k=2,W=r.width,H=r.height;c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);c.style.touchAction='none';
  const GW=W*.38;let pk={x:W/2,y:H*.78,vx:0,vy:0,r:16},mx={x:W/2,y:H*.14,r:24,d:1},tries=0,state='aim',drag0=null,msg='',scored=false;
  const av=new Image();av.src=IMG('ranking/maxi.png');
  const draw=()=>{if(!h.alive())return;g.clearRect(0,0,W,H);g.fillStyle='#fff';g.fillRect(10,10,W-20,H-20);g.strokeStyle='#0a84ff';g.lineWidth=3;g.strokeRect(10,10,W-20,H-20);
    g.strokeStyle='#ff3b30';g.lineWidth=2;g.beginPath();g.moveTo(10,H/2);g.lineTo(W-10,H/2);g.stroke();g.beginPath();g.arc(W/2,H/2,40,0,7);g.stroke();
    g.fillStyle='#1c1c1e';g.fillRect(W/2-GW/2,4,GW,10);
    // Maxi
    if(state!=='goal'){mx.x+=mx.d*(2.2+tries*.3);if(mx.x>W/2+GW/2-10||mx.x<W/2-GW/2+10)mx.d*=-1;}
    g.fillStyle='#ff3b30';g.beginPath();g.arc(mx.x,mx.y,mx.r,0,7);g.fill();if(av.complete){g.save();g.beginPath();g.arc(mx.x,mx.y,mx.r-4,0,7);g.clip();g.drawImage(av,mx.x-mx.r+4,mx.y-mx.r+4,(mx.r-4)*2,(mx.r-4)*2);g.restore();}
    // Puck
    if(state==='fly'){pk.x+=pk.vx;pk.y+=pk.vy;if(pk.x<10+pk.r||pk.x>W-10-pk.r){pk.vx*=-1;pk.x=clamp(pk.x,10+pk.r,W-10-pk.r);tone(500,.05,.05,'square');}
      const dx=pk.x-mx.x,dy=pk.y-mx.y,dd=Math.hypot(dx,dy);if(dd<pk.r+mx.r){const nx=dx/dd,ny=dy/dd,dot=pk.vx*nx+pk.vy*ny;pk.vx-=2*dot*nx;pk.vy-=2*dot*ny;pk.x=mx.x+nx*(pk.r+mx.r+1);pk.y=mx.y+ny*(pk.r+mx.r+1);thunk();}
      if(pk.y<10+pk.r){if(Math.abs(pk.x-W/2)<GW/2){state='goal';scored=true;goal();}else{pk.vy*=-1;tone(500,.05,.05,'square');}}
      pk.vx*=.995;pk.vy*=.995;if(pk.y>H-10-pk.r||Math.hypot(pk.vx,pk.vy)<.6){miss();}}
    g.fillStyle='#0a84ff';g.beginPath();g.arc(pk.x,pk.y,pk.r,0,7);g.fill();g.fillStyle='#ffffff55';g.beginPath();g.arc(pk.x-4,pk.y-4,5,0,7);g.fill();
    if(state==='aim'&&drag0){g.strokeStyle='#0a84ff88';g.setLineDash([5,5]);g.beginPath();g.moveTo(pk.x,pk.y);g.lineTo(pk.x-(drag0.cx-pk.x),pk.y-(drag0.cy-pk.y));g.stroke();g.setLineDash([]);}
    if(msg){g.fillStyle=scored?'#ff3b30':'#1c1c1e';g.font='900 46px -apple-system,Helvetica';g.textAlign='center';g.fillText(msg,W/2,H/2+16);}
    requestAnimationFrame(draw);};draw();
  const goal=()=>{msg='TOR!';sfx('boom',.7);cheer();confetti(L,120);vib([60,60,60]);h.done(tries?'Tor! Gegen mich!':'Erster Schuss, Tor!',2600);};
  const miss=()=>{state='wait';tries++;if(tries>=3){msg='TOR!';scored=true;setTimeout(()=>{sfx('boom',.6);confetti(L,80);h.done('Okay, der zählt.',2600);},200);return;}msg='Daneben!';tone(200,.25,.05,'sawtooth');setTimeout(()=>{msg='';pk={x:W/2,y:H*.78,vx:0,vy:0,r:16};state='aim';},900);};
  drag(c,{down:e=>{if(state!=='aim')return;const p=rel(L,e);drag0={sx:p.x,sy:p.y,cx:p.x,cy:p.y,t:pnow()};},move:e=>{if(!drag0)return;const p=rel(L,e);drag0.cx=p.x;drag0.cy=p.y;},
    up:e=>{if(!drag0||state!=='aim'){drag0=null;return;}const dx=drag0.cx-drag0.sx,dy=drag0.cy-drag0.sy;drag0=null;if(Math.hypot(dx,dy)<15)return;
      // Wischen nach oben schießt in Wischrichtung
      const s=Math.min(22,Math.hypot(dx,dy)/8+8);const m=Math.hypot(dx,dy);pk.vx=dx/m*s;pk.vy=dy/m*s;if(pk.vy>-3)pk.vy=-Math.abs(pk.vy)-6;state='fly';thunk();noise(.08,1500,.2);}});
  h.hint('Puck nach oben aufs Tor wischen');};

/* 21 – Bucketlist Smash or Pass */
ACTS[21]=h=>{const{L}=h;L.style.background='linear-gradient(#111,#000)';
  const C=[['Japan','<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>'],['Island','<rect width="30" height="20" fill="#02529c"/><path d="M0 10h30M11 0v20" stroke="#fff" stroke-width="5"/><path d="M0 10h30M11 0v20" stroke="#dc1e35" stroke-width="2.5"/>'],['Italien','<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>']];
  let i=0,fin=false;
  const make=()=>{const[n,f]=C[i%C.length];const cd=el(`<div style="position:absolute;left:8%;right:8%;top:10%;bottom:18%;border-radius:22px;background:linear-gradient(160deg,#2c2c2e,#1c1c1e);box-shadow:0 20px 50px #000c;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;transition:transform .35s">
    <svg viewBox="0 0 30 20" style="width:66%;border-radius:8px;box-shadow:0 8px 24px #0008">${f}</svg><div style="font-size:36px;font-weight:800;letter-spacing:-.03em;margin-top:22px">${n}</div><div style="opacity:.6;margin-top:4px">Smash or Pass?</div>
    <div class="stp" style="position:absolute;top:24px;left:20px;border:4px solid #34c759;color:#34c759;font-weight:900;font-size:26px;padding:2px 10px;border-radius:8px;transform:rotate(-14deg);opacity:0">SMASH</div><div class="stn" style="position:absolute;top:24px;right:20px;border:4px solid #ff3b30;color:#ff3b30;font-weight:900;font-size:26px;padding:2px 10px;border-radius:8px;transform:rotate(14deg);opacity:0">PASS</div></div>`);L.appendChild(cd);
    let sx,sy;drag(cd,{down:e=>{sx=e.clientX;sy=e.clientY;cd.style.transition='none';},move:e=>{const dx=e.clientX-sx;cd.style.transform=`translateX(${dx}px) rotate(${dx/14}deg)`;cd.querySelector('.stp').style.opacity=clamp(dx/90,0,1);cd.querySelector('.stn').style.opacity=clamp(-dx/90,0,1);},
      up:e=>{const dx=e.clientX-sx;cd.style.transition='transform .45s ease';if(dx>90){cd.style.transform=`translateX(${innerWidth}px) rotate(30deg)`;sfx('whoosh',.5);if(!fin){fin=true;chime();confetti(L,60,['#34c759','#fff','#ffd60a']);h.done(`${n} – Smash! Kommt auf die Liste.`);}}
        else if(dx<-90){cd.style.transform=`translateX(${-innerWidth}px) rotate(-30deg)`;sfx('whoosh',.4,.8);i++;setTimeout(()=>{cd.remove();if(!fin)make();},300);}
        else{cd.style.transform='';cd.querySelector('.stp').style.opacity=0;cd.querySelector('.stn').style.opacity=0;}}});};
  make();h.hint('Rechts = Smash, links = Pass');};

/* 23 – Herz in meine Richtung */
ACTS[23]=h=>{const{L}=h;L.style.background='#000';
  let tk='';for(let a=0;a<360;a+=6){const r1=a%30===0?82:88;tk+=`<line x1="${Math.sin(a*Math.PI/180)*96}" y1="${-Math.cos(a*Math.PI/180)*96}" x2="${Math.sin(a*Math.PI/180)*r1}" y2="${-Math.cos(a*Math.PI/180)*r1}" stroke="#fff" stroke-opacity="${a%30===0?.8:.35}" stroke-width="${a%30===0?2:1}"/>`;}
  const dial=el(`<div class="ctr"><svg viewBox="-100 -100 200 200" style="width:86%"><g>${tk}</g><text y="-62" text-anchor="middle" fill="#ff3b30" font-size="13" font-weight="700" font-family="-apple-system">Maxi</text><circle cy="-50" r="6" fill="#ff3b30"/></svg></div>`);L.appendChild(dial);
  const hb=el(`<div style="position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px;display:grid;place-items:center;filter:drop-shadow(0 0 18px #ff3b30);animation:brt 1.1s infinite">${HEART.replace('#ff2d55','#ff3b30')}</div>`);hb.firstChild.style.width='64px';L.appendChild(hb);
  let n=0;tap(hb,()=>{n++;thunk();vib(20);const f=el(`<div style="position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px">${HEART.replace('#ff2d55','#ff3b30')}</div>`);L.appendChild(f);
    f.animate([{transform:'translateY(0) scale(1)',opacity:1},{transform:`translateY(-${L.clientHeight*.62}px) scale(.3)`,opacity:0}],{duration:900,easing:'cubic-bezier(.5,0,.7,1)'}).onfinish=()=>f.remove();
    if(n===5){setTimeout(()=>{beat();h.done('Angekommen. Bei mir.');},700);}});
  h.hint('Fünf Herzen zu mir schicken');};

/* Szene 3 – echtes Air Hockey, erster bei 2 */
ACTS[20]=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 50%,#13233f,#050a14)';const c=document.createElement('canvas');L.appendChild(c);c.style.touchAction='none';
  const r=L.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1),W=r.width,H=r.height;c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);
  const X0=16,X1=W-16,Y0=Math.max(96,H*.14),Y1=H-Math.max(96,H*.12),CX=W/2,CY=(Y0+Y1)/2,GW=(X1-X0)*.42;
  const PR=Math.min(34,W*.085),KR=Math.min(17,W*.044);
  const me={x:CX,y:Y1-70,vx:0,vy:0},mx={x:CX,y:Y0+70,vx:0,vy:0};let pk={x:CX,y:CY+40,vx:0,vy:0};
  let idle=0,stall=0,lenMsg=false,sA=0,sM=0,state='play',banner='',bannerT=0,t0=pnow(),lenient=false,last=pnow();
  const avA=new Image();avA.src=IMG('ranking/angelina.png');const avM=new Image();avM.src=IMG('ranking/maxi.png');
  const reset=(toMe)=>{pk={x:CX,y:toMe?CY+60:CY-60,vx:0,vy:0};me.x=CX;me.y=Y1-70;mx.x=CX;mx.y=Y0+70;state='play';};
  const goal=(her)=>{state='goal';bannerT=pnow();if(her){sA++;banner=sA>=2?'GEWONNEN!':'TOR!';sfx('boom',.8);cheer();confetti(L,140);vib([60,60,60]);}else{sM++;banner='Tor für Maxi';tone(180,.5,.08,'sawtooth');vib(40);}
    if(sA>=2){setTimeout(()=>h.done(sM?`${sA}:${sM} – du hast mich geschlagen!`:'2:0 – zu null! Respekt.',3000),900);return;}
    setTimeout(()=>{if(h.alive())reset(her);},1400);};
  let fp=null;const pt=e=>{const q=rel(L,e);return q;};
  drag(c,{down:e=>{fp=pt(e);},move:e=>{fp=pt(e);},up:()=>{}});
  const hit=(p,R,soft)=>{const dx=pk.x-p.x,dy=pk.y-p.y,d=Math.hypot(dx,dy);if(d<R+KR&&d>0){const nx=dx/d,ny=dy/d;pk.x=p.x+nx*(R+KR+.5);pk.y=p.y+ny*(R+KR+.5);
      const rvx=pk.vx-p.vx,rvy=pk.vy-p.vy,dot=rvx*nx+rvy*ny;if(dot<0){pk.vx-=1.9*dot*nx;pk.vy-=1.9*dot*ny;}pk.vx+=p.vx*.35;pk.vy+=p.vy*.35;
      const sp=Math.hypot(pk.vx,pk.vy),mxs=soft?7:22;if(sp>mxs){pk.vx*=mxs/sp;pk.vy*=mxs/sp;}thunk();}};
  const loop=()=>{if(!h.alive())return;const n=pnow();const dt=Math.min(2,(n-last)/16.7);last=n;
    if(!lenient&&n-t0>25000){lenient=true;}if(lenient&&!lenMsg&&state==='play'){lenMsg=true;banner='';h.hint('Ich lass dich gewinnen – schieß!');}
    // Spielerin
    if(fp){const tx=clamp(fp.x,X0+PR,X1-PR),ty=clamp(fp.y,CY,Y1-PR);me.vx=(tx-me.x);me.vy=(ty-me.y);me.x=tx;me.y=ty;}else{me.vx*=.5;me.vy*=.5;}
    // Maxi (KI) – wird nach jedem eigenen Tor langsamer
    const slowM=pk.y<CY&&Math.hypot(pk.vx,pk.vy)<1.2;if(slowM){stall+=dt;}else stall=0;const defensive=(sM>=1||lenient)&&stall<50;const spd=(lenient?1.1:defensive?2.4:Math.max(2.4,3.8-(n-t0)/15000))*dt;const tx=lenient&&stall<50?X0+PR+6:defensive?CX+(pk.x-CX)*.55:(pk.y<CY+30?pk.x:CX+(pk.x-CX)*.4);const ty=(!defensive&&pk.y<CY&&Math.abs(pk.vy)<1.5)?clamp(pk.y-PR*1.2,Y0+PR,CY-PR*.6):Y0+PR+10;
    const ox=mx.x,oy=mx.y;mx.x+=clamp(tx-mx.x,-spd,spd);mx.y+=clamp(ty-mx.y,-spd*.8,spd*.8);mx.x=clamp(mx.x,X0+PR,X1-PR);mx.vx=mx.x-ox;mx.vy=mx.y-oy;
    if(state==='play'){pk.x+=pk.vx*dt;pk.y+=pk.vy*dt;pk.vx*=.996;pk.vy*=.996;
      if(pk.x<X0+KR){pk.x=X0+KR;pk.vx=Math.abs(pk.vx)*.9;tone(520,.04,.04,'square');}if(pk.x>X1-KR){pk.x=X1-KR;pk.vx=-Math.abs(pk.vx)*.9;tone(520,.04,.04,'square');}
      const inG=Math.abs(pk.x-CX)<GW/2;
      if(pk.y<Y0+KR){if(inG){if(pk.y<Y0-KR)goal(true);}else{pk.y=Y0+KR;pk.vy=Math.abs(pk.vy)*.9;tone(520,.04,.04,'square');}}
      if(pk.y>Y1-KR){if(inG&&sM<1){if(pk.y>Y1+KR)goal(false);}else{pk.y=Y1-KR;pk.vy=-Math.abs(pk.vy)*.9;tone(520,.04,.04,'square');}}
      hit(me,PR);hit(mx,PR,sM>=1||lenient);
      pk.x=clamp(pk.x,X0+KR,X1-KR);if(Math.abs(pk.x-CX)>=GW/2-KR*.5)pk.y=clamp(pk.y,Y0+KR,Y1-KR);
      if(Math.hypot(pk.vx,pk.vy)<.25){idle+=dt;if(idle>90){pk.vy+=1.6;pk.vx+=(CX-pk.x)*.01;idle=0;}}else idle=0;}
    // Zeichnen
    g.clearRect(0,0,W,H);
    g.save();g.beginPath();g.roundRect?g.roundRect(X0,Y0,X1-X0,Y1-Y0,26):g.rect(X0,Y0,X1-X0,Y1-Y0);g.fillStyle='#eef5fd';g.fill();g.lineWidth=4;g.strokeStyle='#0a84ff';g.stroke();g.clip();
    g.strokeStyle='#ff3b3099';g.lineWidth=3;g.beginPath();g.moveTo(X0,CY);g.lineTo(X1,CY);g.stroke();g.beginPath();g.arc(CX,CY,46,0,7);g.stroke();
    g.strokeStyle='#0a84ff66';g.beginPath();g.arc(CX,Y0,GW/2,0,Math.PI);g.stroke();g.beginPath();g.arc(CX,Y1,GW/2,Math.PI,0);g.stroke();
    g.font=`800 ${W*.3}px -apple-system,Helvetica`;g.textAlign='center';g.fillStyle='#0a84ff14';g.fillText(sM,CX,CY-30);g.fillText(sA,CX,CY+W*.3);g.restore();
    g.fillStyle='#1c1c1e';g.fillRect(CX-GW/2,Y0-6,GW,8);g.fillRect(CX-GW/2,Y1-2,GW,8);
    const pad=(p,av,col)=>{g.save();g.shadowColor='#0006';g.shadowBlur=12;g.shadowOffsetY=4;g.fillStyle=col;g.beginPath();g.arc(p.x,p.y,PR,0,7);g.fill();g.restore();g.save();g.beginPath();g.arc(p.x,p.y,PR-5,0,7);g.clip();g.fillStyle='#fff';g.fill();if(av.complete)g.drawImage(av,p.x-PR+5,p.y-PR+5,(PR-5)*2,(PR-5)*2);g.restore();};
    pad(mx,avM,'#ff3b30');pad(me,avA,'#0a84ff');
    if(state!=='goal'||pnow()-bannerT<300){g.save();g.shadowColor='#0005';g.shadowBlur=8;g.fillStyle='#111';g.beginPath();g.arc(pk.x,pk.y,KR,0,7);g.fill();g.restore();g.fillStyle='#ffffff40';g.beginPath();g.arc(pk.x-4,pk.y-4,5,0,7);g.fill();}
    g.font='700 13px -apple-system,Helvetica';g.fillStyle='#ffffffc0';g.textAlign='left';g.fillText(`Angelina ${sA} : ${sM} Maxi`,X0+4,Y1+24);g.textAlign='right';g.fillText('Erster bei 2',X1-4,Y1+24);
    if(state==='goal'){const a=clamp((pnow()-bannerT)/250,0,1);g.save();g.globalAlpha=a;g.font=`900 ${W*.14}px -apple-system,Helvetica`;g.textAlign='center';g.fillStyle=banner==='Tor für Maxi'?'#ff3b30':'#0a84ff';g.translate(CX,CY+W*.05);g.scale(1+.4*(1-a),1+.4*(1-a));g.fillText(banner,0,0);g.restore();}
    requestAnimationFrame(loop);};loop();
  h.hint('Schläger mit dem Finger bewegen');};

/* Finale – Rubbellos mit meinem Flug */
ACTS.last=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 40%,#2b1a05,#000)';
  const tk=el(`<div style="position:absolute;left:7%;right:7%;top:19%;bottom:20%;border-radius:22px;overflow:hidden;background:#fff;color:#0b1b3a;box-shadow:0 30px 80px #000c">
   <div style="background:#05164d;color:#fff;padding:18px 20px;display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px;letter-spacing:.2em">BOARDING PASS</b><b style="font-size:13px;color:#ffc107">LH 400</b></div>
   <div style="padding:20px">
    <div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:44px;font-weight:800;letter-spacing:-.03em">FRA</div><div style="font-size:12px;opacity:.6">Frankfurt</div></div>
     <svg viewBox="0 0 24 24" style="width:34px"><path fill="#05164d" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)"/></svg>
     <div style="text-align:right"><div style="font-size:44px;font-weight:800;letter-spacing:-.03em">JFK</div><div style="font-size:12px;opacity:.6">New York</div></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px;font-size:12px">
     <div><div style="opacity:.5">DATUM</div><b style="font-size:17px">25. Dezember</b></div><div style="text-align:right"><div style="opacity:.5">ABFLUG</div><b style="font-size:17px">11:00</b></div>
     <div><div style="opacity:.5">PASSAGIER</div><b style="font-size:17px">Maxi</b></div><div style="text-align:right"><div style="opacity:.5">LANDUNG</div><b style="font-size:17px">13:35</b></div></div>
    <div style="margin-top:20px;padding-top:16px;border-top:2px dashed #d5dbe5;text-align:center"><div style="font-size:12px;opacity:.5;letter-spacing:.14em">ZIEL</div><div style="font-size:40px;font-weight:800;color:#ff3b30;letter-spacing:-.03em;margin-top:2px">Du.</div></div>
   </div></div>`);L.appendChild(tk);
  const c=document.createElement('canvas');c.style.cssText='position:absolute;left:7%;right:7%;top:19%;bottom:20%;width:86%;height:61%;border-radius:22px;touch-action:none';L.appendChild(c);
  requestAnimationFrame(()=>{const r=c.getBoundingClientRect(),k=2;c.width=r.width*k;c.height=r.height*k;const g=c.getContext('2d');g.scale(k,k);
    const gr=g.createLinearGradient(0,0,r.width,r.height);gr.addColorStop(0,'#b8860b');gr.addColorStop(.3,'#ffd76a');gr.addColorStop(.55,'#c9971c');gr.addColorStop(.8,'#ffe9a3');gr.addColorStop(1,'#a8740a');g.fillStyle=gr;g.fillRect(0,0,r.width,r.height);
    for(let i=0;i<4000;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.12})`;g.fillRect(Math.random()*r.width,Math.random()*r.height,1,1);}
    g.fillStyle='#6b4a00';g.textAlign='center';g.font='800 30px -apple-system,Helvetica';g.fillText('Rubbel frei',r.width/2,r.height/2-6);g.font='600 15px -apple-system,Helvetica';g.fillText('Was morgen passiert',r.width/2,r.height/2+20);
    let n=0,gone=false,lp=null;
    drag(c,{down:e=>{const b=c.getBoundingClientRect();lp={x:e.clientX-b.left,y:e.clientY-b.top};},move:e=>{if(gone)return;const b=c.getBoundingClientRect();const p={x:e.clientX-b.left,y:e.clientY-b.top};g.globalCompositeOperation='destination-out';g.lineWidth=52;g.lineCap='round';g.beginPath();g.moveTo(lp.x,lp.y);g.lineTo(p.x,p.y);g.stroke();lp=p;
      if(++n%3===0)noise(.04,3500,.05);
      if(n%12===0){const d=g.getImageData(0,0,c.width,c.height).data;let cl=0,t=0;for(let i=3;i<d.length;i+=4*97){t++;if(d[i]<20)cl++;}if(cl/t>.5){gone=true;c.style.transition='opacity .7s';c.style.opacity=0;sfx('star',.8);beat();confetti(L,160,['#ffd60a','#fff','#ff3b30']);h.done('Morgen fliege ich zu dir.',3400);}}}});});
  h.hint('Mit dem Finger freirubbeln');};

/* Szene 1 – die echte Schneekugel (läuft in der App, außerhalb dieses Rahmens) */
ACTS[5]=h=>{if(window.parent===window)return ACTS.snowLocal(h);let ack=false;
  const onMsg=e=>{const d=e.data;if(!d||typeof d!=='object')return;if(d.type==='scene-ack')ack=true;if(d.type==='scene-done'){removeEventListener('message',onMsg);h.done('Es schneit bei uns',500);}};
  addEventListener('message',onMsg);try{parent.postMessage({type:'scene',id:'snowglobe'},'*');}catch(e){}
  setTimeout(()=>{if(!ack){removeEventListener('message',onMsg);ACTS.snowLocal(h);}},1200);};

/* Finale – Peilsender: Das letzte Türchen ist ein Live-Tracker */
ACTS.last=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 46%,#06240f,#000 75%)';
  const W=L.clientWidth,H=L.clientHeight,S=Math.min(W*.8,H*.4);
  const box=el(`<div style="position:absolute;left:50%;top:36%;width:${S}px;height:${S}px;margin:-${S/2}px 0 0 -${S/2}px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 2px #30d15855,0 0 60px #30d15833 inset">
    <canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>`);L.appendChild(box);
  const info=el(`<div style="position:absolute;left:0;right:0;top:calc(36% + ${S/2+14}px);text-align:center;font-family:ui-monospace,Menlo,monospace;color:#30d158">
    <div class="pst" style="font-size:13px;letter-spacing:.18em">PEILSENDER BEREIT</div><div class="sg" style="margin:10px auto 0;width:180px;height:6px;border-radius:3px;background:#30d15822;overflow:hidden"><i style="display:block;height:100%;width:0;background:#30d158;transition:width .3s"></i></div>
    <div class="co" style="font-size:12px;margin-top:10px;opacity:.7">—</div></div>`);L.appendChild(info);
  const btn=el(`<div style="position:absolute;left:50%;top:36%;width:96px;height:96px;margin:-48px;border-radius:50%;background:#30d158;color:#00210a;display:grid;place-items:center;font-weight:900;font-size:14px;letter-spacing:.06em;text-align:center;line-height:1.1;box-shadow:0 0 0 10px #30d15833,0 0 40px #30d158aa;animation:brt 1.3s infinite;z-index:3">SENDER<br>AN</div>`);L.appendChild(btn);
  const c=box.querySelector('canvas'),k=2;c.width=S*k;c.height=S*k;const g=c.getContext('2d');g.scale(k,k);
  let on=false,t0=0,lock=false,ping=0,blip={a:-.6,r:.62};
  const draw=()=>{if(!h.alive())return;const n=pnow();g.clearRect(0,0,S,S);const cx=S/2,cy=S/2;
    g.strokeStyle='#30d15840';g.lineWidth=1;for(const r of[.2,.4,.6,.8,.98]){g.beginPath();g.arc(cx,cy,r*S/2,0,7);g.stroke();}
    g.beginPath();g.moveTo(cx,0);g.lineTo(cx,S);g.moveTo(0,cy);g.lineTo(S,cy);g.stroke();
    if(on){const a=((n-t0)/1400)*Math.PI*2;const grd=g.createConicGradient?g.createConicGradient(a-Math.PI/2+.0001,cx,cy):null;
      if(grd){grd.addColorStop(0,'#30d15800');grd.addColorStop(.85,'#30d15800');grd.addColorStop(1,'#30d15899');g.fillStyle=grd;g.beginPath();g.arc(cx,cy,S/2,0,7);g.fill();}
      g.strokeStyle='#5dff8a';g.lineWidth=2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a-Math.PI/2)*S/2,cy+Math.sin(a-Math.PI/2)*S/2);g.stroke();
      const sweep=((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2);const ba=(((blip.a+Math.PI/2)%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
      if(Math.abs(sweep-ba)<.08&&n-ping>500){ping=n;tone(lock?1320:990,.12,.07);vib(15);}
      const age=(n-ping)/1400;const bx=cx+Math.cos(blip.a)*blip.r*S/2,by=cy+Math.sin(blip.a)*blip.r*S/2;
      if(lock){blip.r+=(0-blip.r)*.03;}
      g.fillStyle=`rgba(255,59,48,${lock?1:Math.max(0,1-age)})`;g.beginPath();g.arc(bx,by,lock?9:6,0,7);g.fill();
      if(lock){g.strokeStyle=`rgba(255,59,48,${1-(n%1200)/1200})`;g.lineWidth=2;g.beginPath();g.arc(bx,by,9+(n%1200)/1200*30,0,7);g.stroke();
        g.fillStyle='#fff';g.font='700 13px -apple-system,Helvetica';g.textAlign='center';g.fillText('MAXI',bx,by-16);}}
    requestAnimationFrame(draw);};draw();
  const st=info.querySelector('.pst'),sg=info.querySelector('.sg i'),co=info.querySelector('.co');
  const typeTo=(el,txt)=>{el.textContent='';let i=0;const f=()=>{if(i<=txt.length){el.textContent=txt.slice(0,i++);if(i%2)tone(2200,.015,.02,'square');setTimeout(f,28);}};f();};
  tap(btn,async()=>{if(on)return;on=true;t0=pnow();btn.style.transition='all .5s';btn.style.transform='scale(0)';btn.style.opacity=0;noise(.6,800,.2,'lowpass');beat();vib(30);
    h.hint('Suche läuft …');typeTo(st,'SUCHE SIGNAL …');sg.style.width='20%';await wait(1500);if(!h.alive())return;
    sg.style.width='55%';typeTo(co,'48.20° N  ·  8.59° O');await wait(1400);if(!h.alive())return;
    sg.style.width='100%';lock=true;sfx('star',.8);beat();vib([60,60,60]);typeTo(st,'SIGNAL GEFUNDEN: MAXI');await wait(1100);if(!h.alive())return;
    co.style.opacity=1;co.style.color='#fff';co.style.fontFamily='-apple-system,Helvetica';co.style.fontSize='16px';co.style.lineHeight='1.4';co.style.letterSpacing='0';co.style.padding='0 24px';
    co.innerHTML='Das letzte Türchen ist ein Live-Tracker.<br><b>Ab jetzt siehst du immer, wo ich bin –<br>bis ich bei dir lande.</b>';
    chime();h.done('Peilsender aktiv',3600);});
  h.hint('Peilsender einschalten');};

/* Szene 3 – Air Hockey: ein Schuss ins leere Tor */
ACTS[20]=h=>{const{L}=h;L.style.background='radial-gradient(circle at 50% 50%,#13233f,#050a14)';const c=document.createElement('canvas');L.appendChild(c);c.style.touchAction='none';
  const r=L.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1),W=r.width,H=r.height;c.width=W*k;c.height=H*k;const g=c.getContext('2d');g.scale(k,k);
  const X0=16,X1=W-16,Y0=Math.max(96,H*.14),Y1=H-Math.max(110,H*.14),CX=W/2,CY=(Y0+Y1)/2,GW=(X1-X0)*.5,KR=Math.min(18,W*.046);
  let pk={x:CX,y:Y1-90,vx:0,vy:0},state='aim',goalT=0,d0=null,tries=0;const av=new Image();av.src=IMG('ranking/angelina.png');
  const reset=()=>{pk={x:CX,y:Y1-90,vx:0,vy:0};state='aim';};
  const loop=()=>{if(!h.alive())return;
    if(state==='fly'){pk.x+=pk.vx;pk.y+=pk.vy;pk.vx*=.995;pk.vy*=.995;
      if(pk.x<X0+KR){pk.x=X0+KR;pk.vx=Math.abs(pk.vx);tone(520,.04,.04,'square');}if(pk.x>X1-KR){pk.x=X1-KR;pk.vx=-Math.abs(pk.vx);tone(520,.04,.04,'square');}
      if(pk.y<Y0+KR){if(Math.abs(pk.x-CX)<GW/2){state='goal';goalT=pnow();sfx('boom',.8);cheer();confetti(L,150);vib([60,60,60]);h.done('Tor! Ohne Torwart zählt’s trotzdem.',2600);}else{pk.y=Y0+KR;pk.vy=Math.abs(pk.vy)*.8;tone(520,.04,.04,'square');}}
      if(state==='fly'&&(pk.y>Y1-KR||Math.hypot(pk.vx,pk.vy)<.5)){tries++;if(tries>=2){pk.vx=(CX-pk.x)/30;pk.vy=-(pk.y-Y0)/30;}else setTimeout(reset,500);state=tries>=2?'fly':'wait';}}
    g.clearRect(0,0,W,H);g.save();g.beginPath();g.roundRect?g.roundRect(X0,Y0,X1-X0,Y1-Y0,26):g.rect(X0,Y0,X1-X0,Y1-Y0);g.fillStyle='#eef5fd';g.fill();g.lineWidth=4;g.strokeStyle='#0a84ff';g.stroke();g.clip();
    g.strokeStyle='#ff3b3099';g.lineWidth=3;g.beginPath();g.moveTo(X0,CY);g.lineTo(X1,CY);g.stroke();g.beginPath();g.arc(CX,CY,46,0,7);g.stroke();g.restore();
    g.fillStyle='#1c1c1e';g.fillRect(CX-GW/2,Y0-6,GW,8);
    if(state==='aim'&&d0){g.strokeStyle='#0a84ff99';g.setLineDash([6,6]);g.lineWidth=3;g.beginPath();g.moveTo(pk.x,pk.y);g.lineTo(pk.x+(d0.cx-d0.sx)*2,pk.y+(d0.cy-d0.sy)*2);g.stroke();g.setLineDash([]);}
    if(state!=='goal'){g.fillStyle='#111';g.beginPath();g.arc(pk.x,pk.y,KR,0,7);g.fill();}
    g.save();g.beginPath();g.arc(CX,Y1+48,26,0,7);g.fillStyle='#0a84ff';g.fill();g.beginPath();g.arc(CX,Y1+48,22,0,7);g.clip();if(av.complete)g.drawImage(av,CX-22,Y1+26,44,44);g.restore();
    if(state==='goal'){const a=clamp((pnow()-goalT)/250,0,1);g.save();g.globalAlpha=a;g.font=`900 ${W*.16}px -apple-system,Helvetica`;g.textAlign='center';g.fillStyle='#0a84ff';g.fillText('TOR!',CX,CY+W*.05);g.restore();}
    requestAnimationFrame(loop);};loop();
  drag(c,{down:e=>{if(state!=='aim')return;const p=rel(L,e);d0={sx:p.x,sy:p.y,cx:p.x,cy:p.y};},move:e=>{if(!d0)return;const p=rel(L,e);d0.cx=p.x;d0.cy=p.y;},
    up:()=>{if(!d0||state!=='aim'){d0=null;return;}const dx=d0.cx-d0.sx,dy=d0.cy-d0.sy;d0=null;const m=Math.hypot(dx,dy);if(m<15)return;
      const s=Math.min(20,m/7+8);pk.vx=dx/m*s;pk.vy=dy/m*s;if(pk.vy>-4)pk.vy=-6;state='fly';thunk();}});
  h.hint('Nach oben wischen – ab ins Tor!');};

/* Szene 2 – Photobooth: erst unser Streifen, dann zwei neue Fotos von ihr */
window.HER=[];
ACTS[12]=h=>{const{L}=h;L.style.background='#f7a8c0';L.style.color='#1c1c1e';
  const old=el(`<div style="position:absolute;left:50%;top:15%;bottom:18%;transform:translateX(-50%) rotate(-2deg);transition:all .7s cubic-bezier(.5,0,.2,1);box-shadow:0 20px 50px #0005"><img src="strip_old.jpg" style="height:100%;display:block"></div>`);L.appendChild(old);
  const box=el(`<div style="position:absolute;left:7%;right:7%;top:15%;opacity:0;transition:opacity .5s;pointer-events:none">
    <div style="text-align:center;font:800 13px -apple-system,Helvetica;letter-spacing:.18em;color:#7a1033">JETZT ZWEI NEUE – NUR DU</div>
    <div class="fr" style="display:flex;flex-direction:column;gap:10px;margin-top:12px;background:#fff;padding:10px;border-radius:6px;box-shadow:0 14px 34px #0004">
     <div class="f" style="aspect-ratio:4/5;background:#eee;position:relative;overflow:hidden"></div><div class="f" style="aspect-ratio:4/5;background:#eee;position:relative;overflow:hidden"></div></div></div>`);L.appendChild(box);
  const fr=box.querySelectorAll('.f');requestAnimationFrame(()=>{const H=L.clientHeight*.62;fr.forEach(f=>{f.style.height=(H/2-20)+'px';f.style.aspectRatio='auto';});});
  const cnt=el(`<div style="position:absolute;inset:0;display:grid;place-items:center;font:800 110px -apple-system,Helvetica;color:#fff;text-shadow:0 6px 30px #0009;pointer-events:none;z-index:5"></div>`);L.appendChild(cnt);
  const btn=el(`<div style="position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 84px);transform:translateX(-50%);width:70px;height:70px;border-radius:50%;border:5px solid #fff;background:#ff3b30;box-shadow:0 6px 20px #0004;opacity:0;transition:opacity .4s;pointer-events:none"></div>`);L.appendChild(btn);
  setTimeout(()=>{if(!h.alive())return;old.style.transform='translateX(-50%) translateY(-120%) rotate(-8deg)';old.style.opacity=0;box.style.opacity=1;btn.style.opacity=1;btn.style.pointerEvents='auto';h.hint('Auslöser drücken');},2600);
  let busy=false;
  tap(btn,async()=>{if(busy)return;busy=true;btn.style.opacity=.4;let st=null;
    try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:720,height:900},audio:false});CAM=st;}catch(e){st=null;}if(!h.alive()){stopCam();return;}
    const shoot=async(frame,k)=>{let v=null;if(st){v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.srcObject=st;v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)';frame.innerHTML='';frame.appendChild(v);try{await v.play();}catch(e){}}
      for(const n of[3,2,1]){cnt.textContent=n;cnt.classList.remove('pop');void cnt.offsetWidth;cnt.classList.add('pop');tone(880,.12,.06);await wait(750);}cnt.textContent='';
      $('flash').classList.remove('on');void $('flash').offsetWidth;$('flash').classList.add('on');noise(.12,4000,.25);
      let url;if(st&&v){const c=document.createElement('canvas');const vw=v.videoWidth||480,vh=v.videoHeight||600;const tw=vw,th=Math.min(vh,vw*5/4);c.width=tw;c.height=th;const g=c.getContext('2d');g.translate(tw,0);g.scale(-1,1);g.drawImage(v,0,(vh-th)/2,tw,th,0,0,tw,th);url=c.toDataURL('image/jpeg',.85);}
      else url=null;HER[k]=url;
      frame.innerHTML=url?`<img src="${url}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`:`<div style="position:absolute;inset:0;display:grid;place-items:center;font:600 13px -apple-system;color:#999">ohne Kamera</div>`;};
    await shoot(fr[0],0);if(!h.alive()){stopCam();return;}await wait(400);await shoot(fr[1],1);stopCam();btn.style.display='none';
    h.done(HER[0]?'Gespeichert – kommt am Ende in den Streifen':'Ohne Kamera – dann eben unser alter Streifen',2600);});};
