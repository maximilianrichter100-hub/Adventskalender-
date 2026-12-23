/* Rentier-Achterbahn durch den Nachthimmel – three.js */
import * as THREE from './lib/three.module.min.js';

const TL=new THREE.TextureLoader();
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function cover(g,img,x,y,w,h){const s=Math.max(w/img.width,h/img.height),iw=img.width*s,ih=img.height*s;g.drawImage(img,x+(w-iw)/2,y+(h-ih)/2*0.6,iw,ih);}

/* Motiv hinter der Tür */
async function motifTex(d){const img=d.img?await loadImg(d.img):null;
  return canvasTex(512,720,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,d.bg||'#2b1055');gr.addColorStop(1,d.bg2||'#120724');g.fillStyle=gr;g.fillRect(0,0,w,h);
    if(img){g.save();rr(g,24,24,w-48,h-170,28);g.clip();if(d.fit==='contain'){const s=Math.min((w-48)/img.width,(h-170)/img.height);g.drawImage(img,24+(w-48-img.width*s)/2,24+(h-170-img.height*s)/2,img.width*s,img.height*s);}else cover(g,img,24,24,w-48,h-170);g.restore();}
    else if(d.draw)d.draw(g,w,h-150);
    g.fillStyle='#fff';g.textAlign='center';g.font='800 30px -apple-system,Helvetica,Arial';g.fillText(`TÜRCHEN ${d.n}`,w/2,h-96);
    g.font='800 44px -apple-system,Helvetica,Arial';let t=d.title;while(g.measureText(t).width>w-40&&g.font)g.font=g.font.replace(/(\d+)px/,(m,p)=>`${p-2}px`);g.fillText(t,w/2,h-44);});}
function doorTex(n){return canvasTex(512,720,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#c1121f');gr.addColorStop(1,'#7a0a12');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.strokeStyle='#ffd166';g.lineWidth=10;rr(g,40,40,w-80,h/2-60,20);g.stroke();rr(g,40,h/2+20,w-80,h/2-60,20);g.stroke();
  g.fillStyle='#ffd166';g.font='900 200px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#0008';g.shadowBlur=20;g.fillText(n,w/2,h*.3);
  g.shadowBlur=0;g.beginPath();g.arc(w-80,h*.55,16,0,7);g.fill();
  g.font='600 34px -apple-system,Helvetica';g.fillText('✦  ✦  ✦',w/2,h*.78);});}
function glowTex(col){return canvasTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,col);r.addColorStop(.35,col.replace(/[\d.]+\)$/,'0.35)'));r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128);});}

export class Coaster{
  constructor(host,opts={}){this.host=host;this.opts=opts;this.alive=true;
    const W=host.clientWidth,H=host.clientHeight;
    const R=this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
    R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setSize(W,H);R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
    host.appendChild(R.domElement);R.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%';
    const S=this.scene=new THREE.Scene();S.fog=new THREE.FogExp2(0x1a1240,0.0065);
    this.cam=new THREE.PerspectiveCamera(62,W/H,.1,2000);
    this._sky();this._track();this._cart();this._snow();
    S.add(new THREE.HemisphereLight(0x9fb4ff,0x2a1440,1.1));
    const moon=new THREE.DirectionalLight(0xfff1d6,1.6);moon.position.set(-60,120,40);S.add(moon);
    this.doors=[];this.s=0;this.v=0;this.state='idle';this.t0=performance.now();
    this._onResize=()=>{const w=host.clientWidth,h=host.clientHeight;R.setSize(w,h);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();};addEventListener('resize',this._onResize);
    this._loop=this._loop.bind(this);this._last=performance.now();requestAnimationFrame(this._loop);}
  _sky(){const S=this.scene;
    const geo=new THREE.SphereGeometry(900,32,16);const mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{},
      vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 p;void main(){float h=p.y;vec3 top=vec3(.03,.03,.12),mid=vec3(.16,.08,.32),low=vec3(.85,.38,.45);vec3 c=mix(mid,top,smoothstep(.05,.7,h));c=mix(low,c,smoothstep(-.25,.18,h));gl_FragColor=vec4(c,1.);}'});
    S.add(new THREE.Mesh(geo,mat));
    // Sterne
    const n=1800,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*Math.PI*2,r=850;const y=Math.abs(u);pos[i*3]=Math.cos(a)*Math.sqrt(1-y*y)*r;pos[i*3+1]=y*r;pos[i*3+2]=Math.sin(a)*Math.sqrt(1-y*y)*r;}
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
    this.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:.9}));S.add(this.stars);
    // Mond
    const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(255,244,214,1)'),fog:false,depthWrite:false}));moon.position.set(-300,320,-500);moon.scale.set(160,160,1);S.add(moon);
    const md=new THREE.Mesh(new THREE.CircleGeometry(22,32),new THREE.MeshBasicMaterial({color:0xfff6e0,fog:false}));md.position.copy(moon.position);md.lookAt(0,0,0);S.add(md);
    // Wolken
    const ct=canvasTex(256,256,(g)=>{for(let i=0;i<14;i++){const x=40+Math.random()*176,y=90+Math.random()*80,r=30+Math.random()*50;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);}});
    this.clouds=[];for(let i=0;i<70;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,opacity:.35+Math.random()*.35,depthWrite:false,color:new THREE.Color().setHSL(.75+Math.random()*.1,.5,.75)}));
      m.position.set((Math.random()-.5)*700,-40-Math.random()*60,-Math.random()*900+150);const s=80+Math.random()*140;m.scale.set(s,s*.55,1);S.add(m);this.clouds.push(m);}
    // Lichterdörfer unten
    const lt=new Float32Array(900*3);for(let i=0;i<900;i++){lt[i*3]=(Math.random()-.5)*900;lt[i*3+1]=-120;lt[i*3+2]=-Math.random()*1000+200;}
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lt,3));S.add(new THREE.Points(lg,new THREE.PointsMaterial({color:0xffc46b,size:2,sizeAttenuation:false,transparent:true,opacity:.7})));}
  _track(){const S=this.scene;
    const P=[[0,0,30],[0,0,0],[0,2,-20],[0,22,-60],[0,40,-95],[0,44,-112],[4,30,-135],[10,6,-165],[20,-2,-190],[36,4,-215],[44,14,-245],[36,20,-275],[14,16,-300],[-8,6,-325],[-26,-2,-355],[-30,8,-390],[-18,18,-420],[4,10,-450],[18,0,-480],[18,-4,-515],[6,2,-550],[-6,10,-585],[-6,16,-620],[0,12,-655],[0,6,-700],[0,4,-760]];
    const curve=this.curve=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.35);this.L=curve.getLength();
    const N=900,up=new THREE.Vector3(0,1,0);const left=[],right=[];this.frames=[];
    for(let i=0;i<=N;i++){const u=i/N,p=curve.getPointAt(u),t=curve.getTangentAt(u);const side=new THREE.Vector3().crossVectors(t,up).normalize();const nup=new THREE.Vector3().crossVectors(side,t).normalize();
      this.frames.push({p,t,side,up:nup});left.push(p.clone().addScaledVector(side,-.9));right.push(p.clone().addScaledVector(side,.9));}
    const railMat=new THREE.MeshStandardMaterial({color:0xd9dde6,metalness:.9,roughness:.25});
    for(const pts of[left,right]){const c=new THREE.CatmullRomCurve3(pts);S.add(new THREE.Mesh(new THREE.TubeGeometry(c,900,.12,6,false),railMat));}
    const spine=new THREE.CatmullRomCurve3(this.frames.map(f=>f.p.clone().addScaledVector(f.up,-.5)));S.add(new THREE.Mesh(new THREE.TubeGeometry(spine,900,.22,6,false),new THREE.MeshStandardMaterial({color:0xb3122a,metalness:.4,roughness:.5})));
    // Schwellen + Lichter
    const tie=new THREE.BoxGeometry(2.2,.12,.3),tm=new THREE.MeshStandardMaterial({color:0x5b3a1e,roughness:.8});const nt=Math.floor(this.L/1.4);const ti=new THREE.InstancedMesh(tie,tm,nt);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(1,1,1);
    for(let i=0;i<nt;i++){const f=this.frames[Math.round(i/nt*N)];const mm=new THREE.Matrix4().makeBasis(f.side,f.up,f.t.clone().negate());q.setFromRotationMatrix(mm);m4.compose(f.p.clone().addScaledVector(f.up,-.18),q,sc);ti.setMatrixAt(i,m4);}S.add(ti);
    const nl=Math.floor(this.L/3);const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),nl*2);const cols=[0xff3b30,0xffd166,0x34c759,0x5ac8fa];let k=0;
    for(let i=0;i<nl;i++){const f=this.frames[Math.round(i/nl*N)];for(const s of[-1.05,1.05]){m4.makeTranslation(f.p.x+f.side.x*s,f.p.y+f.side.y*s+.05,f.p.z+f.side.z*s);bulbs.setMatrixAt(k,m4);bulbs.setColorAt(k,new THREE.Color(cols[(i+(s>0?2:0))%4]));k++;}}
    S.add(bulbs);this.bulbs=bulbs;
    // Station am Start
    const st=new THREE.Mesh(new THREE.BoxGeometry(8,.6,18),new THREE.MeshStandardMaterial({color:0x3a2a55,roughness:.7}));st.position.set(0,-1,8);S.add(st);
    const arch=new THREE.Mesh(new THREE.TorusGeometry(5,.3,8,24,Math.PI),new THREE.MeshStandardMaterial({color:0xffd166,emissive:0x664400,metalness:.8,roughness:.3}));arch.position.set(0,-.5,-2);}
  _cart(){const S=this.scene;const g=this.cart=new THREE.Group();S.add(g);
    const red=new THREE.MeshStandardMaterial({color:0xd0021b,metalness:.3,roughness:.35}),gold=new THREE.MeshStandardMaterial({color:0xffc94a,metalness:.9,roughness:.25,emissive:0x221100});
    // Schlitten
    const sh=new THREE.Shape();sh.moveTo(-1.6,0);sh.lineTo(1.7,0);sh.quadraticCurveTo(2.4,0,2.3,.9);sh.lineTo(1.6,1.0);sh.lineTo(1.5,.55);sh.lineTo(-1.2,.55);sh.quadraticCurveTo(-1.6,1.6,-2.1,1.7);sh.quadraticCurveTo(-1.9,.2,-1.6,0);
    const body=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:1.7,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2}),red);body.rotation.y=Math.PI/2;body.position.set(-.85,.25,0);g.add(body);
    for(const x of[-.95,.95]){const run=new THREE.Mesh(new THREE.TorusGeometry(1.9,.07,6,24,Math.PI*.55),gold);run.rotation.y=Math.PI/2;run.rotation.z=Math.PI*.72;run.position.set(x,1.55,.2);g.add(run);}
    const seat=new THREE.Mesh(new THREE.BoxGeometry(1.6,.35,1.2),new THREE.MeshStandardMaterial({color:0x2b0b12,roughness:.9}));seat.position.set(0,.8,.4);g.add(seat);
    // Wir zwei
    const mk=(x,col,face)=>{const p=new THREE.Group();p.position.set(x,1.0,.55);g.add(p);
      const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.5,6,12),new THREE.MeshStandardMaterial({color:col,roughness:.7}));torso.position.y=.45;p.add(torso);
      const head=new THREE.Sprite(new THREE.SpriteMaterial({map:TL.load(face,t=>{t.colorSpace=THREE.SRGBColorSpace;})}));head.position.y=1.35;head.scale.set(.95,.95,1);p.add(head);
      const hat=new THREE.Mesh(new THREE.ConeGeometry(.36,.7,16),new THREE.MeshStandardMaterial({color:0xd0021b,roughness:.6}));hat.position.set(0,1.95,.05);hat.rotation.z=x>0?-.35:.35;p.add(hat);
      const brim=new THREE.Mesh(new THREE.TorusGeometry(.33,.09,8,20),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}));brim.rotation.x=Math.PI/2;brim.position.set(0,1.72,.05);p.add(brim);
      const pom=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),brim.material);pom.position.set(x>0?.26:-.26,2.22,.05);p.add(pom);
      const arms=[];for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.35,.75,0);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.55,4,8),torso.material);arm.position.y=.35;a.add(arm);p.add(a);arms.push({a,s});}
      return{p,arms,head};};
    this.people=[mk(-.45,0x16161a,'face_m.png'),mk(.45,0xf2b6c6,'face_a.png')];
    // Rentier
    const rd=this.deer=new THREE.Group();rd.position.set(0,.6,-3.6);g.add(rd);const brown=new THREE.MeshStandardMaterial({color:0x8a5a33,roughness:.8}),dark=new THREE.MeshStandardMaterial({color:0x4a2e1a,roughness:.9});
    const b=new THREE.Mesh(new THREE.CapsuleGeometry(.45,1.2,6,12),brown);b.rotation.x=Math.PI/2;b.position.y=1.1;rd.add(b);
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,.8,10),brown);neck.position.set(0,1.6,-.75);neck.rotation.x=-.6;rd.add(neck);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.32,14,12),brown);hd.position.set(0,2.0,-1.05);hd.scale.set(1,.9,1.25);rd.add(hd);
    const nose=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),new THREE.MeshBasicMaterial({color:0xff2a1a}));nose.position.set(0,1.93,-1.45);rd.add(nose);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(255,60,40,1)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));glow.position.copy(nose.position);glow.scale.set(1.6,1.6,1);rd.add(glow);this.noseGlow=glow;
    const nl=new THREE.PointLight(0xff3020,6,12,2);nl.position.copy(nose.position);rd.add(nl);
    for(const s of[-1,1]){const pts=[new THREE.Vector3(0,0,0),new THREE.Vector3(s*.25,.35,.05),new THREE.Vector3(s*.45,.75,.1),new THREE.Vector3(s*.4,1.0,.25)];const an=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.05,6),dark);an.position.set(s*.12,2.2,-1.0);rd.add(an);
      const br=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s*.3,.55,.07),new THREE.Vector3(s*.55,.6,-.15),new THREE.Vector3(s*.7,.75,-.2)]),8,.04,6),dark);br.position.copy(an.position);rd.add(br);
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.08,.25,8),brown);ear.position.set(s*.28,2.15,-.95);ear.rotation.z=-s*1.1;rd.add(ear);}
    this.legs=[];for(const[x,z]of[[-.25,-.5],[.25,-.5],[-.25,.5],[.25,.5]]){const lg=new THREE.Group();lg.position.set(x,.95,z);const l=new THREE.Mesh(new THREE.CylinderGeometry(.08,.06,.95,8),brown);l.position.y=-.45;lg.add(l);rd.add(lg);this.legs.push(lg);}
    const tail=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshStandardMaterial({color:0xf5efe6}));tail.position.set(0,1.35,.8);rd.add(tail);
    const harness=new THREE.Mesh(new THREE.TorusGeometry(.5,.05,6,20),gold);harness.position.set(0,1.15,-.2);rd.add(harness);
    for(const s of[-1,1]){const rein=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2.6,6),gold);rein.rotation.x=Math.PI/2;rein.position.set(s*.4,1.0,1.8);rein.rotation.z=0;g.add(rein);}
    // Glöckchen-Funken hinter dem Schlitten
    this.trail=[];const tt=glowTex('rgba(255,214,102,1)');for(let i=0;i<40;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.set(.6,.6,1);sp.visible=false;S.add(sp);this.trail.push({sp,life:0});}}
  _snow(){const n=1400,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*120;pos[i*3+1]=Math.random()*80-20;pos[i*3+2]=(Math.random()-.5)*120;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const t=glowTex('rgba(255,255,255,1)');
    this.snow=new THREE.Points(g,new THREE.PointsMaterial({map:t,size:.6,transparent:true,depthWrite:false,opacity:.85}));this.scene.add(this.snow);}
  async setDoors(list){const S=this.scene;this.doors.forEach(d=>S.remove(d.g));this.doors=[];
    const spots=[.34,.56,.78,.9].slice(0,list.length);if(list.length===2)spots.splice(0,2,.4,.68);
    for(let i=0;i<list.length;i++){const d=list[i];const u=spots[i];const f=this.frames[Math.round(u*(this.frames.length-1))];const side=(i%2?-1:1);
      const g=new THREE.Group();const pos=f.p.clone().addScaledVector(f.side,side*1.2).addScaledVector(f.up,14);g.position.copy(pos);
      const fb=this.frames[Math.max(0,Math.round(u*(this.frames.length-1))-60)];const look=fb.p.clone().addScaledVector(fb.up,7);g.lookAt(look);S.add(g);
      const W=8.6,H=12.1;const frame=new THREE.Mesh(new THREE.BoxGeometry(W+.5,H+.5,.35),new THREE.MeshStandardMaterial({color:0xffc94a,metalness:.85,roughness:.25,emissive:0x2a1800}));frame.position.z=-.25;g.add(frame);
      const mt=await motifTex(d);const motif=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:mt,toneMapped:false}));motif.position.z=-.06;g.add(motif);
      const hinge=new THREE.Group();hinge.position.set(-W/2,0,.02);g.add(hinge);const leaf=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:doorTex(d.n),roughness:.5,side:THREE.DoubleSide}));leaf.position.x=W/2;hinge.add(leaf);
      const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(255,209,102,1)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));halo.scale.set(16,16,1);halo.position.z=-.6;g.add(halo);
      this.doors.push({g,hinge,halo,u,d,open:0,fired:false});}}
  reset(){this.state='idle';this.s=this.L*.004;this.v=0;this._cp=null;this._lk=null;this.focus=null;}
  ride(cb){this.state='lift';this.s=this.L*.004;this.v=0;this.cb=cb||{};this.rideT=performance.now();}
  _loop(now){if(!this.alive)return;requestAnimationFrame(this._loop);const rdt=Math.min(.05,(now-this._last)/1000)*(this.ts||1);this._last=now;let fw=0;if(this.focus){const ft=(now-this.focus.t0)/1000*(this.ts||1);fw=ft<.5?ft/.5:ft<2.3?1:ft<2.9?1-(ft-2.3)/.6:0;if(ft>2.9)this.focus=null;}const dt=rdt*(1-fw*.85);
    const L=this.L;this._T=(this._T||0)+rdt;const T=this._T;
    // Fahrphysik
    if(this.state==='lift'){const uLift=0.15;this.v=7;this.s+=this.v*dt;if(this.cb.onClick&&Math.floor(this.s*1.4)!==this._lc){this._lc=Math.floor(this.s*1.4);this.cb.onClick();}
      if(this.s/L>=uLift){this.state='ride';this.cb.onDrop&&this.cb.onDrop();}}
    else if(this.state==='ride'){const f=this.frames[Math.min(this.frames.length-1,Math.round(this.s/L*(this.frames.length-1)))];const hTop=46;const v=Math.sqrt(Math.max(64,2*9.81*(hTop-f.p.y)))*.95;this.v+=(v-this.v)*Math.min(1,dt*3);this.s+=this.v*dt;
      if(this.s/L>=.985){this.state='end';this.cb.onEnd&&this.cb.onEnd();}}
    const u=Math.min(.999,this.s/L);const fi=u*(this.frames.length-1),i0=Math.floor(fi),i1=Math.min(this.frames.length-1,i0+1),a=fi-i0;const F0=this.frames[i0],F1=this.frames[i1];
    const p=F0.p.clone().lerp(F1.p,a),t=F0.t.clone().lerp(F1.t,a).normalize(),upv=F0.up.clone().lerp(F1.up,a).normalize();
    // Wagen
    const m=new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(upv,t.clone().negate()).normalize(),upv,t.clone().negate());this.cart.quaternion.setFromRotationMatrix(m);this.cart.position.copy(p).addScaledVector(upv,.35);
    const steep=t.y;const thrill=this.state==='ride'?clamp01(-steep*2.5+.2):0;
    for(const pp of this.people){for(const{a:arm,s}of pp.arms){const target=thrill>.3?-2.6:-.3;arm.rotation.z=s*(Math.abs(target)*(arm===pp.arms[0].a?1:1))*( -1)*(thrill>.3?1:.4);arm.rotation.x=thrill>.3?-.2:.3;}
      pp.p.position.y=1.0+Math.sin(T*9+pp.p.position.x)*.03*(1+this.v*.05);}
    this.legs.forEach((l,k)=>l.rotation.x=Math.sin(T*10+(k%2?Math.PI:0)+(k>1?1:0))*(.25+this.v*.04));
    this.noseGlow.scale.setScalar(1.4+Math.sin(T*6)*.3);
    // Kamera: Verfolgung, leicht seitlich, bei Abfahrt näher
    const back=this.state==='idle'?12:11-thrill*1.5,upOff=5.2+thrill*.8;const camPos=p.clone().addScaledVector(t,-back).addScaledVector(upv,upOff).addScaledVector(new THREE.Vector3().crossVectors(t,upv),2.2);
    if(!this._cp)this._cp=camPos.clone();this._cp.lerp(camPos,Math.min(1,rdt*5));this.cam.position.copy(this._cp);
    let look=p.clone().addScaledVector(t,10).addScaledVector(upv,1.6);if(this.focus&&fw>0){const dp=new THREE.Vector3();this.focus.d.g.getWorldPosition(dp);look=look.lerp(dp,fw*.9);}if(!this._lk)this._lk=look.clone();this._lk.lerp(look,Math.min(1,rdt*6));this.cam.lookAt(this._lk);
    const fov=62+Math.min(16,this.v*.45)*(this.state==='ride'?1:0)-fw*26;this.cam.fov+= (fov-this.cam.fov)*Math.min(1,rdt*3);this.cam.updateProjectionMatrix();
    if(this.state==='ride'){this.cam.position.x+=(Math.random()-.5)*.03*this.v*.05;this.cam.position.y+=(Math.random()-.5)*.03*this.v*.05;}
    // Türen
    for(const d of this.doors){const dist=(d.u*L)-this.s;if(dist<46&&!d.fired){d.fired=true;this.focus={d,t0:now};this.cb.onDoor&&this.cb.onDoor(d.d);}if(d.fired)d.open=Math.min(1,d.open+rdt*1.4);
      const e=1-Math.pow(1-d.open,3);d.hinge.rotation.y=-e*1.9;d.halo.material.opacity=e*.9;d.halo.scale.setScalar(12+Math.sin(T*3)*.8);d.g.position.y+=Math.sin(T*1.3+d.u*10)*.004;}
    // Funken
    if(this.state!=='idle'&&Math.random()<.8){const sp=this.trail.find(x=>x.life<=0);if(sp){sp.life=1;sp.sp.visible=true;sp.sp.position.copy(p).addScaledVector(t,2.6).add(new THREE.Vector3((Math.random()-.5)*1.6,Math.random()*1.2,(Math.random()-.5)*1.6));}}
    for(const x of this.trail){if(x.life>0){x.life-=dt*1.3;x.sp.material.opacity=Math.max(0,x.life);x.sp.scale.setScalar(.2+x.life*.6);if(x.life<=0)x.sp.visible=false;}}
    // Schnee um Kamera
    this.snow.position.copy(this.cam.position);const sp=this.snow.geometry.attributes.position;for(let i=0;i<sp.count;i++){let y=sp.getY(i)-dt*(3+this.v*.15);if(y<-20)y+=80;sp.setY(i,y);}sp.needsUpdate=true;
    this.stars.rotation.y=T*.003;
    this.renderer.render(this.scene,this.cam);}
  dispose(){this.alive=false;removeEventListener('resize',this._onResize);try{this.renderer.dispose();this.renderer.forceContextLoss();}catch(e){}this.renderer.domElement.remove();}
}
function clamp01(x){return Math.max(0,Math.min(1,x));}
window.Coaster=Coaster;
