import * as THREE from 'three';
import {makeWorld,H,setT,U,front,ss} from './world.js';
import {Fire} from './fire.js';
import {Actor,mesh,toon} from './actor.js';
import {SHOTS} from './shots.js';
const q=new URLSearchParams(location.search),W=+(q.get('w')||540),HH=Math.round(W*16/9);
const cv=document.getElementById('c');cv.width=W;cv.height=HH;const ctx=cv.getContext('2d');
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,HH,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,9/16,.05,2000);
const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xffffff,0x886644,1);scene.add(hemi);
const fl=[0,1].map(()=>{const l=new THREE.PointLight(0xff6a1a,0,0,1.3);scene.add(l);return l});
const LI=.42;scene.fog=new THREE.FogExp2(0,.004);
const world=makeWorld(scene),fire=new Fire(scene);
const mk=o=>new Actor(scene,o);
const dodge=mk({shirt:0xb5321f,pants:0x3f4a63,hat:0x9b6a3a,kind:'brim',hair:0x4a2a16,stache:true,scarf:0xe8c14a,glove:0xd2a565});
const SH=[0xc9a227,0x5d7d4a,0x3f7f8c,0xd17a3a,0x8a8f55,0x6c6fa0],HT=[0xd8d4c8,0x8b5e34,0xd9b13b,0x5f6b4a,0xcfcac0],KD=['hard','cap','hard','cap','hard'];
const crew=[...Array(15)].map((_,i)=>mk({shirt:SH[i%6],pants:[0x55606e,0x6a5a45,0x474f45][i%3],hat:HT[(i*2+1)%5],kind:KD[(i*2+1)%5],hair:[0x2a1a10,0x6b4423,0xa8713a,0x1b1512][i%4],pack:i%2==0,size:[1,.96,1.04,.98,1.02][i%5]}));
// alat
const tool=()=>{const g=new THREE.Group(),w=toon(0xb98a52),s=toon(0x8d949c);const a=mesh(new THREE.CylinderGeometry(.018,.018,1.15,8),w);const b=mesh(new THREE.SphereGeometry(.12,14,8),s);b.scale.set(.16,1.35,.95);b.position.y=.68;g.add(a,b);scene.add(g);return g};
const tools=[...Array(9)].map(tool);
const book=new THREE.Group();{const a=mesh(new THREE.BoxGeometry(.012,.075,.06),toon(0xf2e6c8));const b=mesh(new THREE.BoxGeometry(.014,.016,.061),toon(0x3a1a12),false);b.position.y=-.028;const c=new THREE.Mesh(new THREE.BoxGeometry(.0135,.03,.045),toon(0xc22a1c));c.position.y=.01;book.add(a,b,c);scene.add(book)}
const match=new THREE.Group();{const a=mesh(new THREE.CylinderGeometry(.0045,.0045,.09,6),toon(0xe9cf9b),false);const b=new THREE.Mesh(new THREE.SphereGeometry(.009,8,6),toon(0x5a1a10));b.position.y=.047;match.add(a,b);scene.add(match)}
const crosses=[...Array(13)].map((_,i)=>{const g=new THREE.Group(),m=toon(0xf4f0e6);const a=mesh(new THREE.BoxGeometry(.12,1.15,.07),m);a.position.y=.5;const b=mesh(new THREE.BoxGeometry(.1,.12,.62),m);b.position.y=.76;b.rotation.x=0;g.add(a,b);scene.add(g);return g});
// pasca-proses
const rt=(w,h,s)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s||0});const A=rt(W,HH,4),b1=rt(W>>2,HH>>2),b2=rt(W>>2,HH>>2);
const ps=new THREE.Scene(),pc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pq=new THREE.Mesh(new THREE.PlaneGeometry(2,2));ps.add(pq);
const pm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f,depthTest:false});
const blur=pm({t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},`uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/32.);vec3 s=min(texture2D(t,v+d*float(i)).rgb,vec3(4.));c+=k*max(s-th,0.);w+=k;}gl_FragColor=vec4(c/w,1.);}`);
const comp=pm({t:{value:null},b:{value:null},uBl:{value:.7},uTint:{value:new THREE.Color(1,1,1)},uSat:{value:1.12},uVig:{value:.55},uTime:{value:0},uEx:{value:1},uHeat:{value:0},uFade:{value:0}},`uniform sampler2D t,b;uniform float uBl,uSat,uVig,uTime,uEx,uHeat,uFade;uniform vec3 uTint;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 p=v+uHeat*vec2(sin(v.y*46.+uTime*9.)*.0011+sin(v.y*21.-uTime*6.)*.0014,0.)*smoothstep(.25,.6,v.y);vec3 c=texture2D(t,p).rgb+texture2D(b,p).rgb*uBl;c*=uEx*uTint;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c=aces(max(c,0.)*.82);vec2 q=(v-.5)*vec2(.85,1.);c*=1.-uVig*smoothstep(.28,.85,length(q)*1.25);c=pow(c,vec3(1./2.2));gl_FragColor=vec4(c*(1.-uFade),1.);}`);
let TM=null;
// Cuaca/cahaya: satu setelan per babak supaya konsisten antar-shot
const LOOK={
 day:{top:0x4f93c9,hor:0xf3d9a6,smk:0x6b4a38,sm:.25,sun:0xffe2ad,si:2.7,hs:0xbfd9f2,hg:0xa37a3c,hi:1.05,fog:0xe3c999,fd:.0030,far:[0x9fae9a,0xb4bda9,0xc9ccb6],tint:[1,1,1],ex:.92},
 smoke:{top:0x4d5f78,hor:0xf0a35c,smk:0x59301c,sm:1,sun:0xffbf7a,si:2.35,hs:0x9aa3c4,hg:0x8a4a1e,hi:.9,fog:0xc77f45,fd:.0052,far:[0xbd7746,0xc27b48,0xc67f4a],tint:[1.03,.99,.95],ex:.95},
 inferno:{top:0x8b8d98,hor:0xefb07a,smk:0x3d2119,sm:1,sun:0xffbd86,si:1.75,hs:0x93a4dc,hg:0x8a5a3a,hi:1.15,fog:0x8a5f55,fd:.0062,far:[0x54434f,0x6e5355,0x8b655a],tint:[1.01,.99,.99],ex:.95},
 ash:{top:0x8d97a6,hor:0xe0cdb8,smk:0x8a7d75,sm:.5,sun:0xffe6c8,si:1.7,hs:0xb8c4d6,hg:0x6a5f58,hi:1.1,fog:0xbfb3a8,fd:.0075,far:[0x8f8d8d,0xa3a09d,0xb8b3ad],tint:[1,.99,.98],ex:.95},
 dawn:{top:0x5c86bd,hor:0xffc79a,smk:0xffb98a,sm:.0,sun:0xffcf9a,si:2.5,hs:0xaebfe6,hg:0x7a6a5a,hi:.95,fog:0xf0c3a0,fd:.0048,far:[0x8b86a5,0xb098a6,0xd4aea2],tint:[1.02,.99,1],ex:.95}};
const hx=(c,h)=>c.set(h);
function look(n){const L=LOOK[n],s=world.sky.material.uniforms;hx(s.cT.value,L.top);hx(s.cH.value,L.hor);hx(s.cS.value,L.smk);s.uSm.value=L.sm;sun.color.set(L.sun);sun.intensity=L.si;hemi.color.set(L.hs);hemi.groundColor.set(L.hg);hemi.intensity=L.hi;scene.fog.color.set(L.fog);scene.fog.density=L.fd;world.far.forEach((m,i)=>m.material.color.set(L.far[i]));world.water.material.uniforms.fogColor.value.set(L.fog);world.water.material.uniforms.fd.value=L.fd;for(const k of[fire.f,fire.s]){k.m.uniforms.uFog.value.set(L.fog);k.m.uniforms.uFd.value=L.fd*.6}comp.uniforms.uTint.value.setRGB(...L.tint);comp.uniforms.uEx.value=L.ex;return L}
const S={THREE,scene,cam,dodge,crew,tools,book,match,crosses,fire,world,H,U,front,ss,fl};
function caption(t){if(!TM)return;const g=TM.caps.find(c=>t>=c.s&&t<c.e);if(!g)return;const pop=Math.min(1,(t-g.s)/.09),sc=.82+.18*(1-(1-pop)**3);let fs=W*.098;ctx.save();ctx.translate(W/2,HH*.775);ctx.scale(sc,sc);ctx.font=`900 ${fs}px "Inter"`;let m=ctx.measureText(g.w).width;if(m>W*.86){fs*=W*.86/m;ctx.font=`900 ${fs}px "Inter"`}ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=fs*.24;ctx.strokeStyle='#0d0806';ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=fs*.12;ctx.shadowOffsetY=fs*.06;ctx.strokeText(g.w,0,0);ctx.shadowColor='transparent';ctx.fillStyle=g.hot?'#ffb02e':'#fff';ctx.fillText(g.w,0,0);ctx.restore()}
export function draw(t,opt={}){const i=Math.max(0,SHOTS.findIndex((s,k)=>t<(SHOTS[k+1]?.at??1e9)));const sh=SHOTS[i],u=t-sh.at,d=(SHOTS[i+1]?.at??TM.dur)-sh.at;
 dodge.show(false);crew.forEach(c=>c.show(false));tools.forEach(o=>o.visible=false);book.visible=match.visible=false;crosses.forEach(o=>o.visible=false);U.uGreen.value=0;U.uWind.value=1;cam.up.set(0,1,0);fl.forEach(l=>l.intensity=0);
 const f={big:1.6};const T=sh.T?sh.T(u,d):0;setT(T,t);const L=look(sh.look);const ov=[];
 const r=sh.run({...S,u,d,k:u/d,T,t,f,ov})||{};
 const cp=r.cam,ca=r.at;cam.fov=r.fov||40;cam.position.set(...cp);cam.position.y=Math.max(cam.position.y,H(cp[0],cp[2])+.12);
 const shk=r.shake||0;if(shk){cam.position.y+=shk*Math.sin(t*31)*.5;cam.position.z+=shk*Math.sin(t*23+1)*.6}
 if(r.up)cam.up.set(...r.up);cam.lookAt(...ca);if(r.roll)cam.rotateZ(r.roll);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const fo=r.focus||[ca[0],ca[2]];U.uFocus.value.set(r.nograss?500:fo[0],fo[1]);
 const sd=r.sun||[-.35,.75,.65];const c=new THREE.Vector3(fo[0],H(fo[0],fo[1]),fo[1]);sun.target.position.copy(c);sun.position.copy(c).add(new THREE.Vector3(...sd).multiplyScalar(70));const e=r.sr||16,sc=sun.shadow.camera;sc.left=sc.bottom=-e;sc.right=sc.top=e;sc.near=1;sc.far=160;sc.updateProjectionMatrix();
 (r.lights||[]).forEach((l,k)=>{fl[k].position.set(...l.p);fl[k].intensity=LI*l.i*(.85+.12*Math.sin(t*17+k)+.08*Math.sin(t*29+k*2))});
 fire.update({T,time:t,cam:cam.position,...f});
 R.setRenderTarget(A);R.setClearColor(0);R.clear();R.render(scene,cam);
 pq.material=blur;blur.uniforms.t.value=A.texture;blur.uniforms.th.value=.95;blur.uniforms.d.value.set(3/W,0);R.setRenderTarget(b1);R.render(ps,pc);blur.uniforms.t.value=b1.texture;blur.uniforms.th.value=0;blur.uniforms.d.value.set(0,3/HH);R.setRenderTarget(b2);R.render(ps,pc);
 pq.material=comp;comp.uniforms.t.value=A.texture;comp.uniforms.b.value=b2.texture;comp.uniforms.uTime.value=t;comp.uniforms.uHeat.value=r.heat||0;R.setRenderTarget(null);R.render(ps,pc);
 ctx.drawImage(R.domElement,0,0);
 for(const o of ov)o(ctx,W,HH,v=>{const p=new THREE.Vector3(...v).project(cam);return[(p.x+1)/2*W,(1-p.y)/2*HH]});
 if(!opt.nocap)caption(t);return i}
window.ready=(async()=>{TM=await(await fetch('/timing.json')).json();await document.fonts.load('900 60px Inter');window.SH=SHOTS.map(s=>s.at);window.DUR=TM.dur;return true})();
window.frame=(t,type='image/jpeg',ql=.92)=>{const i=draw(t);return[cv.toDataURL(type,ql),i]};
