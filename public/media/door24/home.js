/* Countdown-Zuhause: helle Karte im Apple-Stil, Live-Status, Zeitplan */
const NOWOFF=Q.has('t')?(Date.parse(Q.get('t'))-Date.now()):0;
const now=()=>Date.now()+NOWOFF;
const T={leave:Date.UTC(2026,11,25,3,30),fra:Date.UTC(2026,11,25,6,15),dep:Date.UTC(2026,11,25,10,0),arr:Date.UTC(2026,11,25,18,35)};
const PL={vil:[48.205,8.595],fra:[50.037,8.562],jfk:[40.641,-73.778]};
// Autobahn grob: A81 → Stuttgart → A6/A5 → Frankfurt (lat,lon)
const CAR=[[48.205,8.595],[48.30,8.70],[48.53,8.86],[48.69,8.98],[48.80,9.02],[49.00,9.15],[49.15,9.27],[49.27,8.98],[49.30,8.65],[49.55,8.62],[49.87,8.65],[50.037,8.562]];
const ny=t=>new Date(t).toLocaleTimeString('de-DE',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit'});
const de=t=>new Date(t).toLocaleTimeString('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'});
const nyDay=t=>new Date(t).toLocaleDateString('de-DE',{timeZone:'America/New_York',weekday:'short',day:'numeric',month:'short'});
const EV=[['leave','Abfahrt in Villingendorf','Mit dem Auto Richtung Frankfurt'],['fra','Ankunft Flughafen Frankfurt','Check-in, Kontrolle, Gate'],['dep','Abflug LH 400','Frankfurt → New York JFK'],['arr','Landung in New York','JFK Terminal 1']];
function gc(a,b,t){const r=Math.PI/180;const[la1,lo1]=[a[0]*r,a[1]*r],[la2,lo2]=[b[0]*r,b[1]*r];const d=2*Math.asin(Math.sqrt(Math.sin((la2-la1)/2)**2+Math.cos(la1)*Math.cos(la2)*Math.sin((lo2-lo1)/2)**2));const A=Math.sin((1-t)*d)/Math.sin(d),B=Math.sin(t*d)/Math.sin(d);const x=A*Math.cos(la1)*Math.cos(lo1)+B*Math.cos(la2)*Math.cos(lo2),y=A*Math.cos(la1)*Math.sin(lo1)+B*Math.cos(la2)*Math.sin(lo2),z=A*Math.sin(la1)+B*Math.sin(la2);return[Math.atan2(z,Math.hypot(x,y))/r,Math.atan2(y,x)/r];}
function along(pts,f){const seg=[];let tot=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);tot+=d;}let x=f*tot;for(let i=0;i<seg.length;i++){if(x<=seg[i]){const t=x/seg[i];return[pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t];}x-=seg[i];}return pts[pts.length-1];}
function kmTo(p,q){const r=Math.PI/180;return 6371*2*Math.asin(Math.sqrt(Math.sin((q[0]-p[0])*r/2)**2+Math.cos(p[0]*r)*Math.cos(q[0]*r)*Math.sin((q[1]-p[1])*r/2)**2));}
function where(lon,lat){if(lon>6)return['über Deutschland','Deutschland'];if(lon>2.5)return['über Belgien','Belgien'];if(lon>-5.5)return['über England','England'];if(lon>-10.5)return['über Irland','Irland'];if(lon>-52)return['über dem Atlantik','Atlantik'];if(lon>-60)return['über Neufundland','Neufundland'];if(lon>-67)return['über Kanada','Kanada'];return['über Neuengland – fast da','Neuengland'];}
function state(t){
  if(t<T.leave)return{k:'home',b:t<Date.UTC(2026,11,24,21,0)?'Maxi packt noch seinen Koffer':'Maxi schläft noch',s:t<Date.UTC(2026,11,24,21,0)?`Er ist noch zuhause. Losfahren tut er um ${ny(T.leave)} deiner Zeit.`:`Hoffentlich. Um ${ny(T.leave)} deiner Zeit fährt er los.`,p:0,pos:PL.vil,w:'Villingendorf, Deutschland',chip:'Zuhause'};
  if(t<T.fra){const f=(t-T.leave)/(T.fra-T.leave);return{k:'car',b:'Maxi ist auf der Autobahn',s:`Unterwegs zum Flughafen Frankfurt · Ankunft ca. ${ny(T.fra)} deiner Zeit`,p:f*.12,pos:along(CAR,f),w:'Autobahn Richtung Frankfurt',chip:'Auf der Autobahn'};}
  if(t<T.dep){const f=(t-T.fra)/(T.dep-T.fra);return{k:'gate',b:'Maxi ist am Flughafen Frankfurt',s:`Check-in, Kontrolle, Gate · Abflug ${ny(T.dep)} deiner Zeit`,p:.12+f*.08,pos:PL.fra,w:'Flughafen Frankfurt',chip:'Am Flughafen'};}
  if(t<T.arr){const f=(t-T.dep)/(T.arr-T.dep);const q=gc(PL.fra,PL.jfk,f);const left=T.arr-t;const h=Math.floor(left/36e5),m=Math.floor(left/6e4)%60;const wh=where(q[1],q[0]);
    return{k:'fly',f,b:`Maxi fliegt gerade ${wh[0]}`,s:`Noch ${h} Std ${m} Min in der Luft`,p:.2+f*.8,pos:q,w:`LH 400 · ${wh[1]}`,chip:'In der Luft'};}
  return{k:'there',b:'Maxi ist gelandet',s:'Er ist in New York. Gleich hast du ihn.',p:1,pos:PL.jfk,w:'New York JFK',chip:'Gelandet'};}
const ICON={home:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 3a9 9 0 1 0 9 9c0-.5 0-1-.1-1.4A6 6 0 0 1 12.4 3H12z"/></svg>',
 car:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11v7h-2v-2H7v2H5zm2.2-1h9.6l-1-3H8.2zM7.5 14a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6zm9 0a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6z"/></svg>',
 gate:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M6 3h12v2H6zm1 4h10l1 14H6zm3 3v8h4v-8z"/></svg>',
 fly:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>',
 there:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.1-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>'};
const ICOL={home:'#5856d6',car:'#34c759',gate:'#ff9500',fly:'#007aff',there:'#ff3b30'};

let homeOn=false,S=null,lastK='',lastSec=-1,landedShown=false;
function tick(){const t=now();const left=Math.max(0,T.arr-t);const hh=Math.floor(left/36e5),mm=Math.floor(left/6e4)%60,ss=Math.floor(left/1e3)%60;
  const set=(id,v)=>{const e=$(id);if(e.textContent!==v){e.textContent=v;e.classList.remove('tick');void e.offsetWidth;e.classList.add('tick');}};
  set('ch',String(hh).padStart(2,'0'));set('cm',String(mm).padStart(2,'0'));set('cs',String(ss).padStart(2,'0'));
  if(homeOn&&ss!==lastSec&&left>0&&left<60e3)tone(880,.06,.03);lastSec=ss;
  S=state(t);
  {const P0=Date.UTC(2026,10,30,23,0);const pr=clamp((t-P0)/(T.arr-P0),0,1);$('wpi').style.width=(pr*100).toFixed(2)+'%';$('wpt').textContent=pr>=1?'Geschafft':`${Math.floor(pr*100)} % geschafft`;
   $('hk').textContent=left<=0?'Das Warten ist vorbei':left<36e5?'Gleich ist es so weit':'Das Warten ist vorbei in';}
  if(S.k!==lastK){$('sic').innerHTML=ICON[S.k];$('sic').style.background=ICOL[S.k];lastK=S.k;camGoal(true);}
  $('sb').textContent=S.b;$('ss').textContent=S.s;$('sbar').style.width=(S.p*100).toFixed(1)+'%';$('wl').textContent=S.w;$('chipwhere').textContent='Maxi · '+S.chip;
  const km=Math.round(kmTo(S.pos,PL.jfk));$('dist').innerHTML=km>5?`${km.toLocaleString('de-DE')} km<br><span style="font-size:12px">bis zu dir</span>`:'bei dir';
  const nextK=(EV.find(e=>t<T[e[0]])||[])[0];
  $('tl').innerHTML=EV.map(([k,a,b])=>`<div class="e ${t>=T[k]?'done':(nextK===k?'now':'')}"><div class="dot"></div><div><b>${a}</b><span>${b}</span></div><div class="tm"><b>${ny(T[k])}</b><span>${nyDay(T[k])}<br>DE ${de(T[k])}</span></div></div>`).join('');
  if(left===0){$('hk').textContent='Ich bin da';if(!landedShown&&homeOn){landedShown=true;$('landed').classList.add('on');beat();vib([60,100,60]);setTimeout(()=>$('landed').classList.remove('on'),7000);}}}

/* ---------- Karte ---------- */
const cv=$('map'),g=cv.getContext('2d');let W=0,H=0,K=2;let land=null,borders=null;
fetch('world.json').then(r=>r.json()).then(w=>{const all=topojson.feature(w,w.objects.countries).features;
  land={type:'FeatureCollection',features:all.filter(f=>{const b=d3.geoBounds(f);if(b[0][0]>b[1][0])return b[1][1]>15;return b[1][0]>-135&&b[0][0]<45&&b[1][1]>15;})};
  borders=topojson.mesh(w,w.objects.countries,(a,b)=>a!==b);baseDirty=true;}).catch(()=>{});
function fit(){K=Math.min(2,devicePixelRatio||1);const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*K;cv.height=H*K;baseDirty=true;}
addEventListener('resize',fit);
const proj=d3.geoMercator();const path=d3.geoPath(proj,g);
let cam={lon:-30,lat:48,z:1},camT=null,baseDirty=true;const base=document.createElement('canvas');const bg=base.getContext('2d');const bpath=d3.geoPath(proj,bg);
function camFor(s){if(!s)return{lon:-30,lat:48,z:1};
  if(s.k==='home'||s.k==='gate')return{lon:s.pos[1],lat:s.pos[0]-.15,z:110};
  if(s.k==='car')return{lon:8.85,lat:49.1,z:70};
  if(s.k==='fly')return{lon:s.pos[1],lat:s.pos[0]-2,z:5};
  return{lon:-73.85,lat:40.66,z:110};}
function camGoal(anim){const to=camFor(S);if(!anim){cam=to;baseDirty=true;return;}camT={from:{...cam},to,t0:pnow(),dur:3200};}
function applyCam(){const sc=W*1.15/(2*Math.PI)*cam.z*1.0;proj.scale(sc).center([cam.lon,cam.lat]).translate([W/2,H*.52]);}
const CITIES=[['Rottweil',48.168,8.627],['Stuttgart',48.78,9.18],['Frankfurt',50.11,8.68],['Paris',48.86,2.35],['London',51.51,-.13],['Dublin',53.35,-6.26],['Reykjavík',64.15,-21.94],['St. John’s',47.56,-52.71],['Halifax',44.65,-63.57],['Boston',42.36,-71.06],['New York',40.71,-74.0],['München',48.14,11.58],['Zürich',47.37,8.54],['Karlsruhe',49.01,8.40],['Mannheim',49.49,8.47]];
function drawBase(){applyCam();base.width=W*K;base.height=H*K;bg.setTransform(K,0,0,K,0,0);
  bg.fillStyle='#aad4f6';bg.fillRect(0,0,W,H);
  if(land){bg.beginPath();bpath(land);bg.fillStyle='#f5f3ee';bg.fill();bg.strokeStyle='#e6e1d8';bg.lineWidth=1;bg.stroke();
    bg.beginPath();bpath(borders);bg.strokeStyle='#cfc8bd';bg.lineWidth=.8;bg.setLineDash([3,2]);bg.stroke();bg.setLineDash([]);}
  // Graticule leicht
  bg.font='500 11px -apple-system,Helvetica';bg.textAlign='center';
  for(const[n,la,lo]of CITIES){const p=proj([lo,la]);if(!p||p[0]<-20||p[0]>W+20||p[1]<-20||p[1]>H+20)continue;if(cam.z<6&&['Stuttgart','München','Zürich','Karlsruhe','Mannheim','Rottweil'].includes(n))continue;
    bg.fillStyle='#8e8e93';bg.beginPath();bg.arc(p[0],p[1],2.4,0,7);bg.fill();bg.lineWidth=3;bg.strokeStyle='#ffffffd0';bg.strokeText(n,p[0],p[1]-7);bg.fillStyle='#48484a';bg.fillText(n,p[0],p[1]-7);}
  baseDirty=false;}
const avatar=new Image();avatar.src='face_m.png';
const flightPts=[];for(let i=0;i<=200;i++)flightPts.push(gc(PL.fra,PL.jfk,i/200));
function line(pts,col,w,dash,casing){g.beginPath();pts.forEach((p,i)=>{const q=proj([p[1],p[0]]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.lineJoin='round';g.lineCap='round';
  if(casing){g.strokeStyle='#fff';g.lineWidth=w+4;g.setLineDash(dash||[]);g.stroke();}g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.stroke();g.setLineDash([]);}
/* Herz-Fahrt: Rottweil → Frankfurt (Auto) → New York (Flug), Kamera fliegt mit; Ankunft genau auf dem Drop von „Roses“ */
let HR=null;const HP=[];const DROPS=[87.4,109.0,128.0,183.4,205.0];
const ROUTE=CAR.concat(flightPts.slice(1));
function heartP(x,y,s){const p=new Path2D();p.moveTo(x,y+s*.35);p.bezierCurveTo(x-s*1.1,y-s*.35,x-s*.55,y-s*1.05,x,y-s*.45);p.bezierCurveTo(x+s*.55,y-s*1.05,x+s*1.1,y-s*.35,x,y+s*.35);return p;}
const eIO=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,lz=(a,b,t)=>Math.exp(Math.log(a)+(Math.log(b)-Math.log(a))*t);
function hrAt(p){const A=.2;if(p<A){const f=eIO(p/A);return{pos:along(CAR,f),z:lz(70,48,f),car:f,fly:0};}
  const f=eIO((p-A)/(1-A));const pos=gc(PL.fra,PL.jfk,f);
  const z=f<.22?lz(48,2.5,eIO(f/.22)):f<.72?2.5:lz(2.5,34,eIO((f-.72)/.28));return{pos,z,car:1,fly:f};}
function startHR(fin){let D=12000;
  if(fin){const p=window.rosesPos?rosesPos():-1;
    if(p>0){const g=DROPS.map(d=>d-p).filter(x=>x>=9.5&&x<=17)[0];if(g)D=g*1000;else{rosesSeek(109.0-12-.45);D=12000;}}}
  HR={t0:pnow(),dur:D,fin:!!fin};HP.length=0;tone(660,.08,.04);}
function trail(st,col,w){g.beginPath();st.forEach((p,i)=>{const q=proj([p[1],p[0]]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.lineJoin='round';g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=w+5;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke();}
function drawHearts(n){if(!HR)return;const p=clamp((n-HR.t0)/HR.dur,0,1),s=hrAt(p);
  // Spur bis zum Herz
  const carPts=CAR.slice(0,Math.max(1,Math.ceil(s.car*(CAR.length-1)))).concat([s.car<1?s.pos:PL.fra]);
  const flyPts=s.fly>0?flightPts.slice(0,Math.max(1,Math.round(s.fly*200))).concat([s.pos]):[];
  g.save();g.shadowColor='#ff2d5588';g.shadowBlur=12;trail(carPts.concat(flyPts),'#ff2d55',4.5);g.restore();
  const q=proj([s.pos[1],s.pos[0]]);
  // kleine Herzen steigen aus der Spur
  if(p<1&&HP.length<140&&Math.random()<.75)HP.push({x:q[0],y:q[1],vx:(Math.random()-.5)*1.4,vy:-.6-Math.random()*1.2,s:3+Math.random()*4,l:1,c:Math.random()<.5?'#ff2d55':'#ff6b8a'});
  for(let i=HP.length-1;i>=0;i--){const h=HP[i];h.x+=h.vx;h.y+=h.vy;h.vy*=.985;h.l-=.018;if(h.l<=0){HP.splice(i,1);continue;}g.globalAlpha=h.l*.9;g.fillStyle=h.c;g.fill(heartP(h.x,h.y,h.s));}
  g.globalAlpha=1;
  // Herz mit Puls-Ring
  const pr=(n%900)/900;g.strokeStyle=`rgba(255,45,85,${.5*(1-pr)})`;g.lineWidth=2;g.beginPath();g.arc(q[0],q[1]-4,16+pr*26,0,7);g.stroke();
  const b=1+Math.sin(n/120)*.1;g.save();g.shadowColor='#ff2d55aa';g.shadowBlur=18;g.fillStyle='#fff';g.fill(heartP(q[0],q[1]+1,17*b));g.fillStyle='#ff2d55';g.fill(heartP(q[0],q[1],13.5*b));g.restore();
  if(p>=1){if(!HR.end){HR.end=n;tone(1046,.18,.06);setTimeout(()=>tone(1318,.25,.06),140);vib([30,40,30]);HR.burst=[...Array(26)].map((_,i)=>({a:i/26*Math.PI*2+Math.random()*.3,v:50+Math.random()*70,s:4+Math.random()*6}));if(HR.fin)endShow();}
    const t=(n-HR.end)/1400;if(t<1){g.strokeStyle=`rgba(255,45,85,${1-t})`;g.lineWidth=3;g.beginPath();g.arc(q[0],q[1],20+t*120,0,7);g.stroke();
      HR.burst.forEach(o=>{g.globalAlpha=1-t;g.fillStyle='#ff2d55';g.fill(heartP(q[0]+Math.cos(o.a)*o.v*t,q[1]+Math.sin(o.a)*o.v*t-20*t*t,o.s));});g.globalAlpha=1;}
    else{HR=null;camT={from:{...cam},to:camFor(S),t0:pnow(),dur:3400};}}}
function hrCam(n){if(!HR||HR.end)return false;const p=clamp((n-HR.t0)/HR.dur,0,1),s=hrAt(p);cam={lon:s.pos[1],lat:s.pos[0]-9/s.z,z:s.z};baseDirty=true;return true;}
let lastF=0,lastFollow=0;function frame(ts){requestAnimationFrame(frame);if(!homeOn||!W||document.hidden)return;if(!camT&&!HR&&ts-lastF<33)return;const hrc=hrCam(pnow());lastF=ts;
  if(camT&&!hrc){const p=clamp((pnow()-camT.t0)/camT.dur,0,1),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;const lz=Math.log(camT.from.z)+(Math.log(camT.to.z)-Math.log(camT.from.z))*e;cam={lon:camT.from.lon+(camT.to.lon-camT.from.lon)*e,lat:camT.from.lat+(camT.to.lat-camT.from.lat)*e,z:Math.exp(lz)};baseDirty=true;if(p>=1)camT=null;}
  if(S&&S.k==='fly'&&!camT&&ts-lastFollow>30000){lastFollow=ts;const to=camFor(S);if(Math.abs(to.lon-cam.lon)>.05)camT={from:{...cam},to,t0:pnow(),dur:1500};}
  if(baseDirty)drawBase();applyCam();
  g.setTransform(K,0,0,K,0,0);g.drawImage(base,0,0,W,H);
  if(!S)return;const n=pnow();
  // Routen
  const tNow=now();const carF=clamp((tNow-T.leave)/(T.fra-T.leave),0,1);const flyF=clamp((tNow-T.dep)/(T.arr-T.dep),0,1);
  line(CAR,'#9fc5f8',5,null,true);if(carF>0)line(CAR.slice(0,Math.max(2,Math.ceil(carF*(CAR.length-1))+1)).map((p,i,a)=>i===a.length-1?along(CAR,carF):p),'#007aff',5,null,false);
  line(flightPts,'#8e8e93',2.2,[2,7],false);
  if(flyF>0){line(flightPts.slice(0,Math.max(2,Math.round(flyF*200)+1)),'#007aff',3.5,null,true);}
  drawHearts(n);
  // Maxi
  const q=proj([S.pos[1],S.pos[0]]);const pu=(n%2000)/2000;
  g.fillStyle=`rgba(0,122,255,${.25*(1-pu)})`;g.beginPath();g.arc(q[0],q[1],14+pu*30,0,7);g.fill();
  if(S.k==='fly'){const a=gc(PL.fra,PL.jfk,Math.min(1,S.f+.002));const qa=proj([a[1],a[0]]);const ang=Math.atan2(qa[1]-q[1],qa[0]-q[0]);
    g.save();g.translate(q[0],q[1]);g.rotate(ang+Math.PI/2);g.fillStyle='#fff';g.beginPath();g.arc(0,0,17,0,7);g.fill();g.shadowColor='#0003';g.shadowBlur=6;
    g.fillStyle='#007aff';g.scale(1.05,1.05);g.translate(-12,-12);g.fill(new Path2D('M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z'));g.restore();
    q[1]-=34;}
  // Avatar-Pin (wie „Wo ist?“)
  g.save();g.shadowColor='#0004';g.shadowBlur=10;g.shadowOffsetY=3;g.fillStyle='#fff';g.beginPath();g.arc(q[0],q[1]-(S.k==='fly'?0:24),22,0,7);g.fill();
  if(S.k!=='fly'){g.beginPath();g.moveTo(q[0]-7,q[1]-6);g.lineTo(q[0],q[1]+1);g.lineTo(q[0]+7,q[1]-6);g.fill();}g.restore();
  const ay=q[1]-(S.k==='fly'?0:24);g.save();g.beginPath();g.arc(q[0],ay,19,0,7);g.clip();g.fillStyle='#ffd8a8';g.fillRect(q[0]-19,ay-19,38,38);if(avatar.complete)g.drawImage(avatar,q[0]-19,ay-19,38,38);g.restore();
  // Ziel-Pin New York (Angelina)
  const jq=proj([PL.jfk[1],PL.jfk[0]]);if(S.k!=='there'&&jq[0]>-30&&jq[0]<W+30){g.fillStyle='#ff3b30';g.beginPath();g.arc(jq[0],jq[1],6,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();}}
requestAnimationFrame(frame);

function goHome(fromFinale){homeOn=true;show('home');document.body.style.background='#f2f2f7';$('home').scrollTop=0;fit();S=state(now());lastK=S.k;camT=null;cam={lon:8.6,lat:48.1,z:70};baseDirty=true;tick();lastK=S.k;$('sic').innerHTML=ICON[S.k];$('sic').style.background=ICOL[S.k];
  HR=null;setTimeout(()=>startHR(fromFinale),700);
  if(fromFinale){beat();vib(30);}}
setInterval(()=>{if(homeOn)tick();},1000);
$('again').addEventListener('click',()=>{homeOn=false;started=false;document.body.style.background='#000';show('start');});
if(Q.has('home'))lockedHome();else if(Q.has('stats')){started=true;ac();runStats();}else if(Q.has('scene')){started=true;ac();loadSfx();show('story');buildBars();const d=Q.get('scene');setSlide(d==='last'?22:(+d-1));runScene(d==='last'?'last':+d,++seqTok,d==='last'?23:+d);}else if(Q.has('slide')){started=true;ac();loadSfx();show('story');buildBars();setSlide(+Q.get('slide')-1);}else if(Q.has('flow')){started=true;ac();loadSfx();musicInit();runFlow();}else if(Q.has('fbx')){started=true;ac();runFotobox();}else if(Q.has('coast')){started=true;ac();loadSfx();musicInit();coaster([4,5,6],40,'Test').then(()=>show('count'));}else show('start');
$('home').addEventListener('scroll',()=>{document.querySelector('.mtop').style.opacity=$('home').scrollTop>80?0:1;},{passive:true});

/* ---------- Schluss: „Das war’s“, Feuerwerk, Bewertung ---------- */
function endShow(){if($('endfx'))return;if(SFXG)SFXG.gain.value=1;
  const o=document.createElement('div');o.id='endfx';o.innerHTML=`<canvas></canvas><div class="ewt"><small>24 von 24</small>Das war’s.</div>`;document.body.appendChild(o);
  const c=o.querySelector('canvas'),g=c.getContext('2d'),k=Math.min(1.5,devicePixelRatio||1);let W=innerWidth,H=innerHeight;c.width=W*k;c.height=H*k;g.scale(k,k);
  requestAnimationFrame(()=>o.classList.add('on'));setTimeout(()=>o.querySelector('.ewt').classList.add('on'),500);
  const COL=['#ff2d55','#ffd60a','#30d158','#64d2ff','#bf5af2','#ff9f0a','#ffffff'];const R=[],P=[];const MAXP=1700;let t0=pnow(),last=t0,live=true,nextL=0;
  const launch=()=>{R.push({x:W*(.15+Math.random()*.7),y:H+10,vx:(Math.random()-.5)*1.2,vy:-(9+Math.random()*4.5),c:COL[Math.random()*COL.length|0],ty:H*(.12+Math.random()*.35)});if(Math.random()<.5)tone(300+Math.random()*200,.25,.015,'triangle');};
  const burst=r=>{const n=Math.min(120,MAXP-P.length);g.globalCompositeOperation='lighter';const fg=g.createRadialGradient(r.x,r.y,0,r.x,r.y,90);fg.addColorStop(0,r.c+'aa');fg.addColorStop(1,r.c+'00');g.fillStyle=fg;g.fillRect(r.x-90,r.y-90,180,180);const heart=Math.random()<.3;const sp=3.6+Math.random()*3;
    for(let i=0;i<n;i++){let vx,vy;const a=i/n*Math.PI*2;if(heart){const tt=a;vx=16*Math.pow(Math.sin(tt),3)/16*sp;vy=-(13*Math.cos(tt)-5*Math.cos(2*tt)-2*Math.cos(3*tt)-Math.cos(4*tt))/16*sp;}else{const s=sp*(.35+Math.random()*.65);vx=Math.cos(a)*s;vy=Math.sin(a)*s;}
      P.push({x:r.x,y:r.y,vx,vy,l:1,d:.007+Math.random()*.007,c:Math.random()<.15?'#fff':r.c});}
    noise(.35,1800+Math.random()*1500,.12);tone(90,.3,.08);vib(15);};
  const step=()=>{if(!live)return;const n=pnow(),dt=Math.min(2,(n-last)/16.7);last=n;const el=n-t0;
    if(el<15000&&n>nextL){const m=el<600?4:el<7000?1+(Math.random()*2.4|0):1;for(let q=0;q<m;q++)launch();nextL=n+(el<7000?170:420)+Math.random()*220;}
    g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
    for(let i=R.length-1;i>=0;i--){const r=R[i];r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=.16*dt;g.fillStyle=r.c;g.beginPath();g.arc(r.x,r.y,2.2,0,7);g.fill();if(r.vy>-1.2||r.y<r.ty){burst(r);R.splice(i,1);}}
    for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.985,dt);p.vy=p.vy*Math.pow(.985,dt)+.045*dt;p.l-=p.d*dt;if(p.l<=0){P.splice(i,1);continue;}g.globalAlpha=Math.min(1,p.l*1.4);g.fillStyle=p.c;g.fillRect(p.x-1.7,p.y-1.7,3.4,3.4);}
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
    if(el>15500&&!R.length&&!P.length){live=false;return;}requestAnimationFrame(step);};
  requestAnimationFrame(step);beat();vib([40,60,40]);
  setTimeout(()=>{o.querySelector('.ewt').classList.add('up');rateBox(o,()=>{live=false;o.classList.remove('on');setTimeout(()=>o.remove(),600);});},6400);}

function rateBox(o,close){const b=document.createElement('div');b.className='rbox';
  b.innerHTML=`<button class="rx" aria-label="Schließen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
    <small>Kurze Frage</small><b>Wie viele Sterne gibst du dem Kalender?</b>
    <div class="rst">${[...Array(10)].map(()=>'<i><svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg></i>').join('')}</div>
    <div class="rnum"><span>10</span> / 10</div>
    <input type="range" min="1" max="10" step="1" value="10" class="rsl">
    <button class="rgo">Bewerten</button>`;
  o.appendChild(b);requestAnimationFrame(()=>b.classList.add('on'));
  const sl=b.querySelector('.rsl'),stars=[...b.querySelectorAll('.rst i')],num=b.querySelector('.rnum span');
  const upd=()=>{const v=+sl.value;stars.forEach((s,i)=>s.classList.toggle('on',i<v));num.textContent=v;sl.style.setProperty('--p',((v-1)/9*100)+'%');};
  let lastV=10;sl.addEventListener('input',()=>{upd();if(+sl.value!==lastV){lastV=+sl.value;tone(500+lastV*70,.05,.04);vib(8);}});upd();
  stars.forEach((s,i)=>s.addEventListener('click',()=>{sl.value=i+1;sl.dispatchEvent(new Event('input'));}));
  b.querySelector('.rx').onclick=close;
  b.querySelector('.rgo').onclick=()=>{const v=+sl.value;try{fetch('https://ntfy.sh/maxis-koffer-angelina-2512',{method:'POST',body:`Angelina hat den Adventskalender bewertet: ${v} von 10 Sternen`,headers:{Title:`Bewertung: ${v}/10`,Tags:'star'}}).catch(()=>{});}catch(e){}
    b.innerHTML=`<b style="margin-top:6px">${v===10?'10 von 10 – das freut mich riesig.':v>=8?`${v} von 10 – danke dir, das freut mich.`:`${v} von 10 – danke für deine Ehrlichkeit.`}</b><small style="margin-top:8px">Danke, mein Schatz ♥</small>`;chime();setTimeout(close,2600);};}
