import * as THREE from 'three';
import {H as HW} from './world.js';
let H=HW;export const setGround=f=>H=f; // lantai datar untuk adegan dalam ruangan
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const gt=new THREE.DataTexture(new Uint8Array([105,105,105,255,190,190,190,255,255,255,255,255]),3,1);gt.minFilter=gt.magFilter=THREE.NearestFilter;gt.needsUpdate=true;
export const toon=(c)=>new THREE.MeshToonMaterial({color:c,gradientMap:gt});
const om=new THREE.MeshBasicMaterial({color:0x120c0a,side:THREE.BackSide});
om.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vec4 wp=modelMatrix*vec4(transformed,1.);vec3 wn=normalize(mat3(modelMatrix)*normal);float d=distance(wp.xyz,cameraPosition);wp.xyz+=wn*clamp(d*.0088/projectionMatrix[1][1],.004,.05);vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`)};
export const mesh=(g,m,out=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;if(out){const b=new THREE.Mesh(g,om);b.isOutline=true;o.add(b)}return o};
const cyl=new THREE.CylinderGeometry(1,1,1,12),sph=new THREE.SphereGeometry(1,24,18),sphS=new THREE.SphereGeometry(1,12,9);
const Y=V(0,1,0);
const between=(o,a,b,r)=>{const d=V().subVectors(b,a),l=d.length()||1e-4;o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(Y,d.multiplyScalar(1/l));o.scale.set(r,l,r)};
function ik(a,t,l1,l2,hint){const d=V().subVectors(t,a);let l=d.length();const mx=(l1+l2)*.998;if(l>mx){d.multiplyScalar(mx/l);l=mx;t=a.clone().add(d)}if(l<.05){l=.05}const n=d.clone().normalize();const c=(l1*l1+l*l-l2*l2)/(2*l*l1),A=Math.acos(Math.max(-1,Math.min(1,c)));const p=hint.clone().addScaledVector(n,-hint.dot(n)).normalize();return[a.clone().addScaledVector(n,Math.cos(A)*l1).addScaledVector(p,Math.sin(A)*l1),t]}
export const SK={thigh:.43,shin:.43,up:.30,fore:.30,hipY:.86};
export class Actor{
 constructor(scene,o){this.o=o;const lm=toon(o.office?o.shirt:0x2b2320),shirt=toon(o.shirt),skin=toon(o.office?0xffeccf:0xf6dfbd),boot=toon(o.shoe||0x6b3f22),glove=toon(o.glove||(o.office?0xffeccf:0xc79a5b));const dark=new THREE.MeshBasicMaterial({color:0x1a1210});
  this.root=new THREE.Group();scene.add(this.root);this.t=new THREE.Group();this.root.add(this.t);
  const prof=[[0,-.1],[.13,-.1],[.155,-.02],[.15,.12],[.175,.36],[.17,.5],[.11,.6],[0,.62]].map(p=>new THREE.Vector2(...p));const tb=mesh(new THREE.LatheGeometry(prof,20),shirt);tb.scale.x=.82;this.t.add(tb);
  const belt=mesh(new THREE.CylinderGeometry(.162,.162,.06,20),toon(0x3b2414),false);belt.scale.x=.84;belt.position.y=.02;this.t.add(belt);
  const pants=mesh(new THREE.SphereGeometry(.155,16,12),toon(o.pants||0x4d5a6b));pants.scale.set(.84,.62,1);pants.position.y=-.06;this.t.add(pants);
  if(o.pack){const p=mesh(new THREE.BoxGeometry(.17,.36,.3),toon(0x7a7440));p.position.set(-.21,.33,0);this.t.add(p);this.pack=p}
  if(!o.office)for(const s of [-1,1]){const st=mesh(new THREE.TorusGeometry(.215,.014,6,20,Math.PI),toon(0x3b2414),false);st.scale.set(.66,1.12,1);st.position.set(0,.33,s*.085);this.t.add(st)}
  this.h=new THREE.Group();this.t.add(this.h);const hd=mesh(sph,skin);hd.scale.set(.225,.25,.235);this.h.add(hd);
  // wajah (sisi +x)
  this.eyes=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(.185,.035,s*.088);const w=mesh(sphS,new THREE.MeshBasicMaterial({color:0xfffdf6}),true);w.scale.set(.034,.062,.054);const p=new THREE.Mesh(sphS,dark);p.scale.set(.016,.03,.026);p.position.set(.028,0,0);g.add(w,p);this.h.add(g);return{g,w,p,s}});
  this.brow=[-1,1].map(s=>{const b=new THREE.Mesh(new THREE.CapsuleGeometry(.0165,.085,4,8),new THREE.MeshBasicMaterial({color:o.hair||0x3a2415}));this.h.add(b);return{b,s}});
  this.mo=new THREE.Mesh(sphS,new THREE.MeshBasicMaterial({color:0x4a0f10}));this.h.add(this.mo);this.te=new THREE.Mesh(sphS,new THREE.MeshBasicMaterial({color:0xfffdf6}));this.h.add(this.te);
  if(o.stache){for(const s of[-1,1]){const m=mesh(new THREE.CapsuleGeometry(.02,.055,4,8),toon(o.hair),false);m.position.set(.222,-.062,s*.04);m.rotation.x=s*1.2;this.h.add(m)}}
  // topi
  this.hat=new THREE.Group();this.h.add(this.hat);const hm=toon(o.hat||0x333333);if(o.office)this.office(o);
  if(o.office){}else if(o.kind=='brim'){const b=mesh(new THREE.CylinderGeometry(.37,.40,.028,28),hm);b.position.y=.125;b.scale.z=.92;const c=mesh(new THREE.CylinderGeometry(.165,.225,.21,20),hm);c.position.y=.235;const r=mesh(new THREE.CylinderGeometry(.226,.231,.05,20),toon(0x35190f),false);r.position.y=.155;this.hat.add(b,c,r);this.hat.rotation.z=.10}
  else if(o.kind=='hard'){const c=mesh(new THREE.SphereGeometry(.262,22,12,0,6.3,0,1.45),hm);c.position.y=.075;const b=mesh(new THREE.CylinderGeometry(.31,.32,.022,26),hm);b.position.y=.125;this.hat.add(c,b);this.hat.rotation.z=.12}
  else{const c=mesh(new THREE.SphereGeometry(.25,20,12,0,6.3,0,1.35),hm);c.position.y=.07;const b=mesh(new THREE.CylinderGeometry(.17,.17,.02,20),hm);b.position.set(.17,.15,0);this.hat.add(c,b);this.hat.rotation.z=.12}
  const nk=mesh(new THREE.TorusGeometry(o.office?.095:.115,o.office?.026:.035,8,18),toon(o.scarf||o.shirt),true);nk.rotation.x=Math.PI/2;nk.position.y=.6;this.t.add(nk);
  this.L={};for(const s of['L','R']){const pt=toon(o.pants||0x4d5a6b);this.L[s]={th:mesh(cyl,pt),sh:mesh(cyl,pt),kn:mesh(sphS,pt),ua:mesh(cyl,shirt),fa:mesh(cyl,lm),el:mesh(sphS,shirt),ha:mesh(sphS,glove),tb:mesh(sphS,glove),bt:new THREE.Group()};const bt=mesh(new THREE.CapsuleGeometry(.062,.13,6,12),boot);bt.rotation.z=Math.PI/2;bt.position.set(.045,.062,0);const an=mesh(new THREE.CylinderGeometry(.06,.066,.13,12),boot);an.position.set(-.02,.13,0);const so=mesh(new THREE.BoxGeometry(.25,.03,.115),toon(0x24150d));so.position.set(.045,.012,0);this.L[s].bt.add(bt,an,so);for(const k in this.L[s])this.root.add(this.L[s][k])}
 }
 // rambut, dasi, kacamata, blazer untuk tokoh kantor (hair: style 'side'|'messy'|'bun'|'crop')
 office(o){const h=toon(o.hair),G=this.hat;const cap=(th,y=.03,s=1)=>{const c=mesh(new THREE.SphereGeometry(.25,22,14,0,6.3,0,th),h);c.position.set(-.022,y,0);c.scale.set(1*s,1.06,1*s);G.add(c);return c};const lump=(x,y,z,r,sx=1,sy=1,sz=1)=>{const m=mesh(sphS,h);m.position.set(x,y,z);m.scale.set(r*sx,r*sy,r*sz);G.add(m)};
  if(o.style=='side'){cap(1.35).rotation.z=.32;lump(.10,.215,.06,.10,1.1,.6,1.5);lump(.12,.20,-.10,.07,1,.6,1.1)}
  else if(o.style=='messy'){cap(1.4).rotation.z=.36;for(const[x,y,z,r]of[[.13,.21,.02,.075],[.08,.26,-.09,.08],[.04,.28,.08,.085],[-.08,.29,0,.09],[-.14,.22,.12,.08],[-.14,.22,-.12,.08],[.14,.18,.12,.06]])lump(x,y,z,r,1,1.15,1)}
  else if(o.style=='bun'){cap(1.45,.03,1.03).rotation.z=.42;lump(-.17,.24,0,.115);for(const s of[-1,1]){lump(-.02,-.03,s*.225,.075,1.3,2.0,.6)}lump(-.17,-.02,0,.14,.8,1.4,1.5);const e=toon(0xf2c14e);for(const s of[-1,1]){const m=mesh(sphS,e);m.position.set(.02,-.13,s*.235);m.scale.setScalar(.022);this.h.add(m)}}
  else cap(1.25,.02,1.01).rotation.z=.3;
  if(o.glasses){const m=new THREE.MeshBasicMaterial({color:0x1a1210});for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.TorusGeometry(.068,.009,8,22),m);t.rotation.y=Math.PI/2;t.position.set(.232,.03,s*.092);this.h.add(t)}const b=new THREE.Mesh(new THREE.BoxGeometry(.01,.012,.05),m);b.position.set(.24,.04,0);this.h.add(b)}
  if(o.tie){const m=toon(o.tie);const k=mesh(new THREE.BoxGeometry(.03,.05,.055),m);k.position.set(.115,.535,0);k.rotation.z=.3;const b=mesh(new THREE.BoxGeometry(.018,.30,.07),m);b.position.set(.152,.35,0);b.rotation.z=.04;this.t.add(k,b)}
  if(o.inner){const i=mesh(sphS,toon(o.inner),false);i.position.set(.085,.44,0);i.scale.set(.065,.14,.06);this.t.add(i)}
  if(o.badge){const b=mesh(new THREE.BoxGeometry(.012,.10,.075),toon(0xffffff));b.position.set(.158,.24,.0);const c=new THREE.Mesh(new THREE.BoxGeometry(.014,.03,.076),new THREE.MeshBasicMaterial({color:0x2f7fd1}));c.position.set(.158,.275,0);this.t.add(b,c);for(const s of[-1,1]){const l=mesh(cyl,toon(0x2f7fd1),false);between(l,V(.158,.29,s*.01),V(.07,.59,s*.09),.008);this.t.add(l)}}
  // mulut tertawa: setengah lingkaran, rata di atas, dengan gigi
  const hs=new THREE.SphereGeometry(1,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2);this.gr=new THREE.Mesh(hs,new THREE.MeshBasicMaterial({color:0x4a0f10,side:THREE.DoubleSide}));this.gt=new THREE.Mesh(hs,new THREE.MeshBasicMaterial({color:0xfffdf6,side:THREE.DoubleSide}));this.gu=new THREE.Mesh(sphS,new THREE.MeshBasicMaterial({color:0xe0605a}));this.h.add(this.gr,this.gt,this.gu);
  // senyum melengkung
  this.sm=new THREE.Mesh(new THREE.TorusGeometry(.062,.0105,8,18,Math.PI*.8),new THREE.MeshBasicMaterial({color:0x4a0f10}));this.sm.rotation.set(0,Math.PI/2,0);this.sg=new THREE.Group();this.sg.add(this.sm);this.h.add(this.sg);this.sm.rotation.z=0;
 }
 show(v){this.root.visible=v}
 // p: x,z,y?,yaw,lean,roll,hip(tinggi pinggul),head:[yaw,pitch],hL,hR (lokal badan: maju,atas,kanan dari pinggul, tanpa condong), fL,fR (dunia [x,y,z,pitch]), face
 pose(p){this.root.visible=true;const s=this.o.size||1,yaw=p.yaw||0,F=V(Math.cos(yaw),0,Math.sin(yaw)),Rr=V(-Math.sin(yaw),0,Math.cos(yaw));const gy=p.y??H(p.x,p.z);const hip=V(p.x,gy+(p.hip??SK.hipY)*s,p.z);this.hipW=hip;
  this.t.position.copy(hip);this.t.scale.setScalar(s);const qy=new THREE.Quaternion().setFromAxisAngle(Y,-yaw),ql=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-(p.lean||0)),qr=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),p.roll||0),qt=new THREE.Quaternion().setFromAxisAngle(Y,-(p.twist||0));this.t.quaternion.copy(qy).multiply(ql).multiply(qr).multiply(qt);this.t.updateMatrixWorld(true);
  const hd=p.head||[0,0];this.h.position.set(.035,.835,0);this.h.rotation.set(0,0,0);this.h.quaternion.setFromAxisAngle(Y,-hd[0]).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),hd[1]+(p.lean||0)*(p.lie?0:.75)));
  const w=(f,u,r)=>V(hip.x,hip.y,hip.z).addScaledVector(F,f*s).addScaledVector(Y,u*s).addScaledVector(Rr,r*s);this.w=w;
  for(const k of['L','R']){const L=this.L[k],sg=k=='L'?-1:1;const ha=V(0,-.04,sg*.085).applyMatrix4(this.t.matrixWorld),sh=V(0,.52,sg*.175).applyMatrix4(this.t.matrixWorld);
   const f=p['f'+k]||[hip.x-Rr.x*-sg*.11*s,null,hip.z+Rr.z*sg*.11*s,0];const fy=f[1]??H(f[0],f[2]);const sl=(H(f[0]+F.x*.15,f[2]+F.z*.15)-H(f[0]-F.x*.15,f[2]-F.z*.15))/.3;const pitch=(f[3]||0)+(f[4]?0:Math.atan(sl));
   L.bt.position.set(f[0],fy,f[2]);L.bt.quaternion.copy(qy).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),pitch));L.bt.scale.setScalar(s);
   const ank=V(-.02,.17,0).multiplyScalar(s).applyQuaternion(L.bt.quaternion).add(L.bt.position);
   const kh=(p.knee?V().addScaledVector(F,p.knee[0]).addScaledVector(Y,p.knee[1]).addScaledVector(Rr,sg*(p.knee[2]||0)):F.clone().addScaledVector(Y,.15).addScaledVector(Rr,sg*.12));const[kn,at]=ik(ha,ank,SK.thigh*s,SK.shin*s,kh);
   between(L.th,ha,kn,.052*s);between(L.sh,kn,at,.043*s);L.kn.position.copy(kn);L.kn.scale.setScalar(.05*s);if(at.distanceTo(ank)>.02){L.bt.position.add(at).sub(ank)}
   const hl=p['h'+k]||[.05,-.02,sg*.27];const ht=hl.isVector3?hl.clone():w(...hl);const eh=p['e'+k]?V().addScaledVector(F,p['e'+k][0]).addScaledVector(Y,p['e'+k][1]).addScaledVector(Rr,p['e'+k][2]):F.clone().multiplyScalar(-1).addScaledVector(Y,-.5).addScaledVector(Rr,sg*.5);
   const[el,hh]=ik(sh,ht,SK.up*s,SK.fore*s,eh);between(L.ua,sh,el,.043*s);between(L.fa,el,hh,.03*s);L.el.position.copy(el);L.el.scale.setScalar(.043*s);L.ha.position.copy(hh);L.ha.scale.set(.068*s,.068*s,.058*s);const fd=V().subVectors(hh,el).normalize();L.tb.position.copy(hh).addScaledVector(Y,.045*s).addScaledVector(fd,.02*s);L.tb.scale.setScalar(.03*s);this['H'+k]=hh.clone().addScaledVector(fd,.03*s);this['D'+k]=fd}
  this.face(p.face||{})}
 // brow: + marah / - cemas; open: buka mulut 0..1; eye: buka mata; look:[z,y]
 face(f){const br=f.brow??0,op=f.open??0,ey=f.eye??1,lk=f.look||[0,0];for(const e of this.eyes){e.w.scale.y=.060*ey;e.p.scale.y=Math.min(.03,.055*ey);e.p.position.set(.028-.2*Math.abs(lk[0])*.05,lk[1]*.03,lk[0]*.026)}
  for(const{b,s}of this.brow){b.position.set(.222,.112+(f.bh??0)*.012,s*.09);b.rotation.set(Math.PI/2+-s*br*.5,0,0)}
  const sm=f.smile??-.2;if(this.sm){const c=op<.18&&Math.abs(sm)>.25;this.sm.visible=c;this.mo.visible=!c;const G=sm>=.75&&op>=.18;for(const m of[this.gr,this.gt,this.gu])m.visible=G;if(G){this.mo.visible=false;this.gr.position.set(.196,-.075,0);this.gr.scale.set(.034,.035+.085*op,.086);this.gt.position.set(.2015,-.0745,0);this.gt.scale.set(.034,.012+.018*op,.074);this.gu.position.set(.2,-.085-.055*op-.02,0);this.gu.scale.set(.026,.022*op+.004,.04)}if(c){const dn=sm>0;this.sm.geometry.center&&0;this.sg.position.set(.212,dn?-.085:-.15,0);this.sg.rotation.x=dn?Math.PI+Math.PI*.1:Math.PI*-.1;this.sg.scale.setScalar(.75+.45*Math.min(1,Math.abs(sm)))}}this.mo.position.set(.205,-.115-op*.012,0);this.mo.scale.set(.022,.012+.055*op,.045+.022*(1-op)*Math.abs(sm)+.012*op);this.te.position.set(.217,-.115+.035*op,0);this.te.scale.set(.014,op>.35?.012:.0001,.036);if(this.gr)this.te.visible=!this.gr.visible}
}
// lari/jalan: telapak menapak di titik tetap pada tanah
export function gait(dist,o={}){const st=o.stride||1.75,du=o.duty||.36,lift=o.lift||.26,off=o.off||0;const x0=o.x0||0,z0=o.z0||0,yaw=o.yaw||0,cx=Math.cos(yaw),cz=Math.sin(yaw);const foot=(ph,s)=>{const c=dist/st+ph,n=Math.floor(c),f=c-n;const a=(n-ph+du/2)*st;let d=a,l=0,pt=0;if(f>du){const u=(f-du)/(1-du),e=u*u*(3-2*u);d=a+st*e;l=lift*Math.sin(Math.PI*Math.pow(u,.8));pt=-1.0*Math.sin(Math.PI*Math.min(1,u*1.35))*(o.walk?.45:1)+.25*Math.sin(Math.PI*Math.max(0,u*2-1))}const x=x0+d*cx-s*.1*cz,z=z0+d*cz+s*.1*cx;return[x,H(x,z)+l,z,pt]};
 const c=(dist/st)*Math.PI*2,x=x0+dist*cx,z=z0+dist*cz,sw=Math.sin(c+off),A=o.arm??1,w=o.walk;return{x,z,yaw,lean:o.lean??(w?.05:.34),hip:(w?.80:.755)+(w?.018:.045)*Math.cos(2*c+.6),twist:.16*sw*A,fL:foot(0,-1),fR:foot(.5,1),hR:w?[.02+.2*sw*A,-.02+.04*Math.abs(sw),.27]:[.26+.26*sw*A,.27+.14*sw,.25],hL:w?[.02-.2*sw*A,-.02+.04*Math.abs(sw),-.27]:[.26-.26*sw*A,.27-.14*sw,-.25],ph:c}}
