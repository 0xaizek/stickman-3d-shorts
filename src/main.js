// Mesin Short kantor. Setiap frame fungsi murni dari waktu video. (Versi luar ruangan: commit afe566e.)
import * as THREE from 'three';
import {makeOffice} from './office.js';
import {Actor,mesh,toon,setGround} from './actor.js';
import {SHOTS,build} from './shots.js';
setGround(()=>0);
const q=new URLSearchParams(location.search),W=+(q.get('w')||540),HH=Math.round(W*16/9);
const cv=document.getElementById('c');cv.width=W;cv.height=HH;const ctx=cv.getContext('2d');
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,HH,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,9/16,.05,400);
const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xffffff,0x886644,1);scene.add(hemi);
await document.fonts.load('900 60px Inter');
const mk=o=>new Actor(scene,{office:true,...o});
const A_={
 raka:mk({shirt:0xf08a24,pants:0x3b4a63,hair:0x2a1a12,style:'messy',shoe:0xf3efe6}),
 budi:mk({shirt:0x5aa0dc,pants:0x3a3f4c,hair:0x17120f,style:'side',glasses:true,tie:0x1f3f7a,shoe:0x2a1c14}),
 hrd:mk({shirt:0xb03350,pants:0x3a2a3c,hair:0x4a2314,style:'bun',inner:0xfff6e6,badge:true,shoe:0x2a1c14}),
 x:[[0x57a55c,0x6b4423,'crop'],[0x8a63b8,0x1b1512,'side'],[0xe5b43c,0x3a2415,'bun'],[0x3f9c98,0x1b1512,'messy'],[0xd8573f,0x4a2a16,'crop'],[0xeee3cc,0x17120f,'side'],[0x57a55c,0x2a1a10,'bun'],[0x8a63b8,0x6b4423,'messy'],[0xe5b43c,0x17120f,'crop'],[0x3f9c98,0x4a2314,'bun'],[0xd8573f,0x1b1512,'side'],[0xeee3cc,0x3a2415,'messy']].map(([s,h,t],i)=>mk({shirt:s,hair:h,style:t,pants:[0x3b4a63,0x4b4038,0x39424a][i%3],size:[1,.97,.95,1.02][i%4],shoe:0x2a1c14}))};
const office=makeOffice(scene),props=build(scene);
// pasca-proses
const rt=(w,h,s)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s||0});const A=rt(W,HH,4),b1=rt(W>>2,HH>>2),b2=rt(W>>2,HH>>2);
const ps=new THREE.Scene(),pc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pq=new THREE.Mesh(new THREE.PlaneGeometry(2,2));ps.add(pq);
const pm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f,depthTest:false});
const blur=pm({t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},`uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/32.);vec3 s=min(texture2D(t,v+d*float(i)).rgb,vec3(4.));c+=k*max(s-th,0.);w+=k;}gl_FragColor=vec4(c/w,1.);}`);
const comp=pm({t:{value:null},b:{value:null},uBl:{value:.7},uTint:{value:new THREE.Color(1,1,1)},uSat:{value:1.12},uVig:{value:.55},uTime:{value:0},uEx:{value:1},uHeat:{value:0},uFade:{value:0}},`uniform sampler2D t,b;uniform float uBl,uSat,uVig,uTime,uEx,uHeat,uFade;uniform vec3 uTint;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 p=v+uHeat*vec2(sin(v.y*46.+uTime*9.)*.0011+sin(v.y*21.-uTime*6.)*.0014,0.)*smoothstep(.25,.6,v.y);vec3 c=texture2D(t,p).rgb+texture2D(b,p).rgb*uBl;c*=uEx*uTint;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c=aces(max(c,0.)*.82);vec2 q=(v-.5)*vec2(.85,1.);c*=1.-uVig*smoothstep(.28,.85,length(q)*1.25);c=pow(c,vec3(1./2.2));gl_FragColor=vec4(c*(1.-uFade),1.);}`);
const LOOK={
 // pagi di kantor: matahari dari jendela di belakang HRD (+x), sama di semua shot kantor
 kantor:{sun:0xffe3b8,si:1.9,d:[.55,.95,.45],hs:0xe4efff,hg:0xb08a66,hi:2.1,tint:[1,1,1],ex:1.12,bg:0xbfd6ca},
 pikiran:{sun:0xfff0d0,si:2.1,d:[-.35,.95,.65],hs:0xa9b2ff,hg:0x4a4aa8,hi:1.9,tint:[1,1,1],ex:1.1,bg:0x23265a}};
const S={THREE,scene,cam,office,props,...A_,W,HH};
let TM=null;
function caption(t){if(!TM)return;const g=TM.caps.find(c=>t>=c.s&&t<c.e);if(!g)return;const pop=Math.min(1,(t-g.s)/.09),sc=.82+.18*(1-(1-pop)**3);let fs=W*.098;ctx.save();ctx.translate(W/2,HH*.775);ctx.scale(sc,sc);ctx.font=`900 ${fs}px "Inter"`;let m=ctx.measureText(g.w).width;if(m>W*.86){fs*=W*.86/m;ctx.font=`900 ${fs}px "Inter"`}ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=fs*.24;ctx.strokeStyle='#0d0806';ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=fs*.12;ctx.shadowOffsetY=fs*.06;ctx.strokeText(g.w,0,0);ctx.shadowColor='transparent';ctx.fillStyle=g.hot?'#ffb02e':'#fff';ctx.fillText(g.w,0,0);ctx.restore()}
// at: [id kalimat, geser detik] -> detik video
const resolve=()=>SHOTS.forEach(s=>{if(Array.isArray(s.at)){const l=TM.lines.find(l=>l.id==s.at[0]);s.at=Math.max(0,l.s+(s.at[1]||0))}});
export function draw(t,opt={}){let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1].at)i++;const sh=SHOTS[i],u=t-sh.at,d=(SHOTS[i+1]?.at??TM.dur)-sh.at;
 for(const a of[A_.raka,A_.budi,A_.hrd,...A_.x]){a.show(false);a.h.visible=true}props.reset();
 const L=LOOK[sh.look||'kantor'],mind=sh.look=='pikiran';office.room.visible=!mind;office.mind.visible=mind;office.setClock(sh.clk||570);[office.ch1,office.ch2,office.desk,office.laptop].forEach(o=>o.visible=true);
 const ov=[],r=sh.run({...S,u,d,k:u/d,t,ov});
 cam.fov=r.fov||36;cam.position.set(...r.cam);const sk=r.shake||0;if(sk){cam.position.y+=sk*Math.sin(t*41);cam.position.z+=sk*Math.sin(t*33+1)}cam.up.set(...(r.up||[0,1,0]));cam.lookAt(...r.at);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 scene.background=new THREE.Color(L.bg);scene.fog=mind?new THREE.Fog(L.bg,14,46):null;
 sun.color.set(L.sun);sun.intensity=L.si;hemi.color.set(L.hs);hemi.groundColor.set(L.hg);hemi.intensity=L.hi;comp.uniforms.uTint.value.setRGB(...L.tint);comp.uniforms.uEx.value=L.ex;comp.uniforms.uBl.value=.25;comp.uniforms.uVig.value=.38;
 const fo=r.focus||[r.at[0],0,r.at[2]],e=r.sr||3.2,sc=sun.shadow.camera;sun.target.position.set(...fo);sun.position.set(...fo).add(new THREE.Vector3(...L.d).multiplyScalar(20));sc.left=sc.bottom=-e;sc.right=sc.top=e;sc.near=1;sc.far=60;sc.updateProjectionMatrix();
 R.setRenderTarget(A);R.setClearColor(0);R.clear();R.render(scene,cam);
 pq.material=blur;blur.uniforms.t.value=A.texture;blur.uniforms.th.value=.95;blur.uniforms.d.value.set(3/W,0);R.setRenderTarget(b1);R.render(ps,pc);blur.uniforms.t.value=b1.texture;blur.uniforms.th.value=0;blur.uniforms.d.value.set(0,3/HH);R.setRenderTarget(b2);R.render(ps,pc);
 pq.material=comp;comp.uniforms.t.value=A.texture;comp.uniforms.b.value=b2.texture;R.setRenderTarget(null);R.render(ps,pc);
 ctx.drawImage(R.domElement,0,0);
 const pr=v=>{const p=new THREE.Vector3(...v).project(cam);return[(p.x+1)/2*W,(1-p.y)/2*HH]};for(const o of ov)o(ctx,W,HH,pr);
 if(!opt.nocap)caption(t);return i}
window.ready=(async()=>{TM=await(await fetch('/timing.json')).json();resolve();window.SH=SHOTS.map(s=>s.at);window.DUR=TM.dur;return true})();
window.frame=(t,type='image/jpeg',ql=.92)=>{const i=draw(t);return[cv.toDataURL(type,ql),i]};
