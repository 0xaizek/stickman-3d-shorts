// 28 shot. at = waktu video, T(u) = waktu cerita (lihat world.js), run() memasang pose, alat, dan kamera.
import * as THREE from 'three';
import {gait} from './actor.js';
import {H,front,ss,wob} from './world.js';
const V=(...a)=>new THREE.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,m3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),cl=v=>Math.min(1,Math.max(0,v)),UPV=V(0,1,0);
const R=k=>{const s=Math.sin(k*12.9898+4.1)*43758.5453;return s-Math.floor(s)};
const gy=(x,z,h)=>[x,H(x,z)+h,z];
const SPD=2.6;
// jalur tiap kru: ditentukan sekali, dipakai di semua shot
export const LANE=[...Array(15)].map((_,i)=>({gap:4.2+i*1.25+R(i)*.5,z:(i%2?1:-1)*(1.5+R(i+20)*2.4)}));
const FEAR={brow:-.8,bh:1,open:.55,eye:1.15},GRIT={brow:.7,open:.12,eye:.85,smile:-.5},SHOUT={brow:.75,open:1,eye:1},CALM={brow:.05,open:0,eye:.95,smile:.5};
const put=(o,a,dir)=>{o.visible=true;o.position.copy(a);if(dir)o.quaternion.setFromUnitVectors(UPV,dir.clone().normalize())};
const run=(a,x0,z0,dist,o={},ex={})=>{const g=gait(dist,{x0,z0,...o});Object.assign(g,ex);a.pose(g);return g};
// alat dibawa mendatar di tangan, dipegang di titik imbang
const carry=(tl,a,yaw=0,s='R')=>{const h=a['H'+s],d=V(Math.cos(yaw),.12,Math.sin(yaw)).normalize();put(tl,h.clone().addScaledVector(d,-.22),d)};
const stand=(x,z,yaw,ex={})=>{const r=[-Math.sin(yaw),Math.cos(yaw)],f=[Math.cos(yaw),Math.sin(yaw)],w=ex.w||.14,st=ex.st||0;const fl=[x-r[0]*w+f[0]*st,null,z-r[1]*w+f[1]*st,0],fr=[x+r[0]*w-f[0]*st,null,z+r[1]*w-f[1]*st,0];const y=Math.min(H(fl[0],fl[2]),H(fr[0],fr[2]));return{x,z,yaw,y,hip:.80,fL:fl,fR:fr,lean:.04,...ex}};
// berlutut menghadap +x: kaki kiri menapak di depan, lutut kanan di tanah
const kneel=(x,z,k,ex={})=>{const y=H(x,z);return{x,z,yaw:0,y,hip:mix(.78,.47,k),lean:mix(.2,.5,k),fL:[x+mix(.2,.36,k),null,z-.13,0],fR:[x-mix(.2,.40,k),null,z+.13,mix(0,-.95,k)],knee:[1,mix(.15,-.25,k),.12],...ex}};
const lie=(x,z,ex={})=>{const y=H(x,z),sl=Math.atan(.33);return{x,z,yaw:0,y,hip:.17,lean:Math.PI/2-sl,lie:true,knee:[0,-1,.2],fL:[x-.80,H(x-.8,z)+.06,z-.16,-1.45,1],fR:[x-.82,H(x-.82,z)+.06,z+.16,-1.45,1],hL:V(x+.86,H(x+.86,z)+.24,z-.23),hR:V(x+.86,H(x+.86,z)+.24,z+.23),eL:[.3,.1,-1],eR:[.3,.1,1],head:[0,-.15],face:{eye:.12,brow:.5,open:0},...ex}};
const glow=(x,z,T)=>[{p:[front(T)+3,H(front(T),0)+5,z],i:260}];
// ---- Dodge berlari lalu berhenti (dipakai hook, shot penutup, dan shot korek) ----
const DZ=0;
function dodgeRun(S,T){return run(S.dodge,0,DZ,SPD*T,{lean:.36},{face:GRIT,head:[0,.02]})}
const strikeProps=(S,lit,pull=1)=>{const d=S.dodge;put(S.book,d.HL.clone().add(V(.0,.05,0)),V(.1,1,0));const mp=d.HR.clone().add(V(.02,.065,0));put(S.match,mp,V(.25,1,0));if(lit>0)S.f.extra=[[mp.x+.012,mp.z,.10*lit,.05*lit,3,.02,1,mp.y+.03]];return mp};
const fuel=n=>{const o=[];for(let i=0;i<n;i++)o.push(i);return o};
const crewRun=(S,T,o={})=>S.crew.forEach((c,i)=>{const L=LANE[i],x=SPD*T-L.gap;const g=run(c,0,L.z,x,{off:0,stride:1.62+.2*R(i+3),...o.g},{face:i%3==1?GRIT:{...FEAR,open:.3+.4*R(i)},head:o.back&&i%4==0?[2.2,0]:[0,0]});if(o.tools&&i<8)carry(S.tools[i],c)});
const heroCam=u=>({cam:gy(11.5-.25*u,2.6,.75),at:gy(-1.7,.12,.72),fov:13.2});
export const SHOTS=[
{at:0,look:'smoke',T:u=>u-1.0,run(S){const{T,u,f}=S;const d=S.dodge;const C=heroCam(u);
  // 0-.45 langkah terakhir, .45-1 korek menyala, 1.45 menyentuh rumput
  S.crew.forEach((c,i)=>{const L=LANE[i],q=SPD*-1.0+1.0*u*(1+1.26*Math.exp(-u*3));run(c,0,L.z,q-L.gap-1.2,{stride:1.62+.2*R(i+3),lean:.34-.2*ss(0,1,u)},{face:FEAR})});
  if(u<.25){const g=gait(SPD*T,{x0:0,z0:0,lean:.36-.5*u});d.pose({...g,face:GRIT,hL:m3Arr(g.hL,[.33,.16,-.07],ss(0,.22,u)),hR:m3Arr(g.hR,[.36,.2,.09],ss(0,.22,u))})}
  else{const k=ss(.28,.95,u);const X=-1.95;const p=kneel(X,0,k,{face:{brow:.7,open:.1,eye:.9,look:[0,-.7]},head:[0,.12-.05*k]});const gx=X+.98;const hr=[mix(.36,.86,k),mix(.2,-.33,k),mix(.09,.05,k)];p.hR=u<1.5?hr:m3(hr,[.45,.35,.32],ss(1.5,1.9,u));p.hL=m3([.33,.16,-.07],[.42,.05,-.16],k);p.hip+=.03*ss(1.5,2,u);if(u>1.5)p.face={brow:.3,open:.35,eye:1.1};d.pose(p)}
  if(u<1.5)strikeProps(S,ss(.2,.34,u)*(1+.5*Math.sin(u*40)*.2));else{S.book.visible=true;S.book.position.copy(d.HL).add(V(0,.05,0))}
  f.embers=[-2,H(-2,0)+1,0,7,120,.8];
  return{...C,focus:[2,0],lights:[{p:gy(-7,2,4),i:55},{p:gy(.3,.2,.5),i:9*ss(1.0,1.6,u)}],heat:1,sr:9}}},
{at:3.05,look:'smoke',T:u=>1.2+u,run(S){const{u,f}=S;// kru terpaku, api besar di belakang mereka
  [[0,-4.4,-1.05],[1,-5.0,.1],[2,-4.5,1.15],[3,-6.3,-1.7],[4,-6.5,1.9],[5,-6.6,.6]].forEach(([i,x,z],n)=>{const k=ss(.1+.1*n,.5+.1*n,u);const j=.03*Math.sin(u*9+n*2);S.crew[i].pose(stand(x+.25*k,z,0,{st:.2,lean:.18-.2*k,hip:.78+j*.4,face:{brow:-.75,bh:1.2,open:.25+.6*k,eye:1.2,look:[z>0?-.4:.4,-.35]},head:[0,-.12],hL:n%3==0?[.42,.55+j,-.3]:[.3,.1+j,-.28],hR:n%3==1?[.12,.80,.20]:[.3,.12-j,.28]}))});
  f.embers=[-6,H(-6,0)+1,0,8,120,.8];f.extra=[...Array(9)].map((_,i)=>[1.4+.5*R(i),(i-4)*.42,.55+.35*R(i+2)+.1*Math.sin(u*9+i),.6,i,.3,1]);
  return{cam:gy(3.6-.25*u,.35,1.25),at:gy(-5.2,.1,1.35),fov:30,focus:[-3,0],lights:[{p:gy(1,0,.6),i:16},{p:gy(-11,0,4),i:60}],heat:1,sr:9}}},
{at:5.22,look:'day',T:()=>-600,run(S){const{u,f}=S;// barisan turun ke sungai
  const all=[S.dodge,...S.crew];all.forEach((a,i)=>{const x0=-66+i*2.0;const g=run(a,x0,1.2*Math.sin(x0*.09),1.45*u+R(i)*1.2,{yaw:Math.PI,walk:1,stride:1.35,duty:.58,lift:.12},{face:CALM});if(i&&i<=8)carry(S.tools[i-1],a,Math.PI)});
  f.puffs=smokeCol(-300,-95,u);
  f.tag=1;S.ov.push((c,W,HH)=>{const a=ss(.15,.4,u);c.globalAlpha=a;c.lineJoin='round';c.font=`900 ${W*.05}px Inter`;c.textAlign='center';c.lineWidth=W*.014;c.strokeStyle='#0d0806';c.strokeText('MONTANA, 1949',W/2,HH*.17);c.fillStyle='#fff';c.fillText('MONTANA, 1949',W/2,HH*.17);c.globalAlpha=1});
  return{cam:gy(-26+.5*u,9.5,5.2),at:[-95+9*S.k,H(-95,0)-7+2*S.k,-6-1.5*S.k],fov:mix(46,40,S.k),focus:[-46,0],sr:30}}},
{at:7.4,look:'day',T:()=>-600,run(S){const{u,f}=S;// dekat: Dodge memimpin, santai
  const all=[S.dodge,S.crew[0],S.crew[1],S.crew[2],S.crew[3]];all.forEach((a,i)=>{run(a,-84+i*1.75,[0,.5,-.45,.6,-.3][i],1.45*u,{yaw:Math.PI,walk:1,stride:1.35,duty:.58,lift:.12},{face:i==1?{...CALM,open:.3+.25*Math.sin(u*14),smile:1}:CALM,head:i==0?[.25*ss(.5,1,u),0]:[0,0]});if(i)carry(S.tools[i-1],a,Math.PI)});
  const x=-84-1.45*u;return{cam:gy(x-4.6,2.3,1.15),at:gy(x+1.6,-.1,1.1),fov:36,focus:[x+1,0],sr:9}}},
{at:9.5,look:'smoke',T:u=>-41.9+u*.9,run(S){const{u,f,t}=S;// api melompati ngarai, memotong jalan ke sungai
  const g=ss(.0,1.1,u);f.big=.15+1.6*g;f.smoke=g;f.zr=[-75,60];const st=[[0,-95,0],[1,-93.4,1.3],[2,-93,-1.35],[3,-91.7,.35]];
  st.forEach(([i,x,z],n)=>{const a=n?S.crew[i-1]:S.dodge;const k=ss(.55,.95,u);const dist=1.45*Math.min(u,.75);if(k<=0)run(a,x,z,dist,{yaw:Math.PI,walk:1,stride:1.35,duty:.58,lift:.12},{face:CALM});else{const X=x-1.45*.75;a.pose(stand(X+.12*k,z,Math.PI,{st:.18,lean:.05-.2*k,face:FEAR,hL:[.3,.45*k,-.4],hR:[.3,.45*k,.4]}))}if(n)carry(S.tools[n-1],a,Math.PI)});
  f.puffs=smokeCol(-300,-95,u+3,1-g*.3);
  return{cam:gy(-88.6,.4,2.5),at:[-150,H(-150,0)+7,-3],fov:38,focus:[-98,0],lights:[{p:[-140,H(-140,0)+8,0],i:900*g}],shake:.05*g,sr:14}}},
{at:12.05,look:'smoke',T:u=>-35+u,run(S){const{u,T,f}=S;// berbalik, lari menanjak
  run(S.dodge,0,0,SPD*T,{},{face:GRIT});crewRun(S,T,{tools:1});carry(S.tools[8],S.dodge);const x=SPD*T;f.zr=[-60,30];
  return{cam:gy(x+2.6,8.8,1.5),at:gy(x-1.2,-.5,1.0),fov:48,focus:[x-3,0],shake:.05,lights:[{p:gy(x-16,2,5),i:60}],sr:13}}},
{at:14.0,look:'inferno',T:u=>-27+u,run(S){const{u,T,f}=S;// api condong mengikuti lereng
  run(S.dodge,0,0,SPD*T,{},{face:GRIT});crewRun(S,T,{tools:1});f.zr=[-45,22];const X=front(T);f.embers=[X+6,H(X+6,4)+2,4,20,200,2.4];f.lean=1.0;f.smoke=.12;f.big=1.5;
  return{cam:[X-44+1.5*u,H(X,0)+17,5],at:[X+40,H(X+40,0)-1,.5],fov:22,nograss:1,focus:[X+78,0],heat:1,lights:[{p:[X+3,H(X,4)+4,6],i:180}],sr:20}}},
{at:16.2,look:'smoke',T:u=>-24+u,run(S){const{u,T,f}=S;// Dodge menoleh, berteriak, membuang sekop
  const x=SPD*T,rel=.75;const g=gait(x,{});const back=ss(.1,.35,u)*(1-ss(2.0,2.4,u));const wind=ss(.45,rel,u);const fr=u<rel?m3(g.hR,[-.25,.3,.52],wind):m3([-.25,.3,.52],[.15,.75,.5],ss(rel,rel+.3,u));
  S.dodge.pose({...g,hR:fr,head:[2.0*back*.8,0],twist:.45*back,face:u>.05&&u<1.1?{brow:.8,open:.55+.45*Math.abs(Math.sin(u*9)),eye:1.05}:GRIT});
  const d=V(1,.12,0).normalize();if(u<rel){S._h=S.dodge.HR.clone();carry(S.tools[8],S.dodge)}else{const xr=SPD*(-24+rel);const p0=V(xr-.3,H(xr,0)+1.05,.62),tt=u-rel;drop(S.tools[8],p0,V(1.1,.9,1.3),tt,0)}
  S.crew.forEach((c,i)=>{const L=LANE[i],X=x-L.gap,tr=.95+i*.13;const gg=gait(X,{x0:0,z0:L.z,stride:1.62+.2*R(i+3)});c.pose({...gg,face:FEAR});if(i<8){if(u<tr)carry(S.tools[i],c);else{const Xr=SPD*(-24+tr)-L.gap;drop(S.tools[i],V(Xr+.25,H(Xr,L.z)+.95,L.z+.27),V(1.2,.6,L.z>0?1.1:.5),u-tr,i)}}});
  return{cam:gy(x+3.6,2.6,1.4),at:gy(x-1.4,-.05,1.28),fov:44,focus:[x-3,0],lights:[{p:gy(x-14,2,5),i:60}],shake:.04,sr:12}}},
{at:18.78,look:'inferno',T:u=>-19+u,run(S){const{u,T,f}=S;// lari tanpa alat; alat tertinggal di rumput
  run(S.dodge,0,0,SPD*T,{},{face:GRIT});crewRun(S,T,{back:1});const x=SPD*T;S.tools.slice(0,6).forEach((o,i)=>{const X=-62.3+i*.62,Z=3.1+R(i)*2.0;lay(o,X,Z,i)});f.embers=[x-8,H(x-8,0)+1.5,2,12,140,1];
  return{cam:gy(-60.2+.5*u,9.4,1.5),at:gy(-61.2+1.0*u,-.2,.75),fov:46,focus:[-61,3],heat:1,lights:[{p:gy(x-22,2,5),i:90}],sr:14}}},
{at:20.9,look:'inferno',T:u=>-17+u*3,run(S){const{u,T,f}=S;// dari atas: jarak api ke orang
  run(S.dodge,0,0,SPD*T,{},{face:GRIT});crewRun(S,T);const x=SPD*T;f.zr=[-70,60];f.smoke=.45;const X=front(T);
  S.ov.push((c,W,HH,pr)=>{const a=ss(.15,.45,u),z=0;const A=pr([X+5,H(X+5,z)+.4,z]),B=pr([x-25,H(x-25,z)+.4,z]);c.globalAlpha=a;c.strokeStyle='#fff';c.lineWidth=W*.011;c.setLineDash([W*.03,W*.02]);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();c.setLineDash([]);for(const p of[A,B]){c.beginPath();c.moveTo(p[0]-W*.035,p[1]);c.lineTo(p[0]+W*.035,p[1]);c.stroke()}const M=[(A[0]+B[0])/2,(A[1]+B[1])/2];c.font=`900 ${W*.066}px Inter`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=W*.02;c.lineJoin='round';c.strokeStyle='#0d0806';c.strokeText('< 100 YARDS',W*.5,M[1]);c.fillStyle='#ffb02e';c.fillText('< 100 YARDS',W*.5,M[1]);c.globalAlpha=1});
  return{cam:[-84+3*u,H(-75,0)+78,0],at:[-74+3*u,H(-74,0),0],up:[1,0,0],fov:56,focus:[x-12,0],lights:[{p:[X+3,H(X,0)+6,0],i:500}],sr:40}}},
{at:23.0,look:'inferno',T:u=>-9+u,run(S){const{u,T,f}=S;// puncak terlihat, tapi masih jauh
  run(S.dodge,0,0,SPD*T,{},{face:GRIT});crewRun(S,T);const x=SPD*T;f.embers=[x-4,H(x,0)+1,0,9,90,.8];
  const k=ss(1.05,1.45,u);if(u<1.2)return{cam:gy(x-5.2,.75,2.0),at:[x+30,H(x+30,.2)+4.4,.9],fov:34,focus:[x+6,0],lights:[{p:gy(x-8,2,4),i:60}],sr:12,shake:.05};
  const b=ss(1.25,1.5,u)*(1-ss(2.2,2.5,u));const g=gait(x,{});S.dodge.pose({...g,head:[-2.0*b,0],twist:-.4*b,face:{brow:-.3,open:.25,eye:1.1,look:[-.6*b,0]}});
  return{cam:gy(x+3.7,-1.7,1.4),at:gy(x-.5,.1,1.2),fov:36,focus:[x-2,0],lights:[{p:gy(x-10,-2,4),i:80}],sr:9,shake:.03}}},
{at:25.72,look:'inferno',T:u=>-2.1+u,run(S){const{u,T,f}=S;const d=S.dodge;// berhenti, mengeluarkan korek
  const X=-1.95;f.embers=[-3,H(-3,0)+1,0,6,90,.7];
  if(u<.5){const g=gait(X-.75+SPD*(u*.62)*.93,{lean:.34-.5*u});d.pose({...g,face:GRIT})}else{const p=stand(X,0,0,{st:.2,lean:.12,hip:.78,face:{brow:.6,open:.05,eye:.85,look:[0,-.8]},head:[0,-.3]});const k=ss(.5,.85,u),st=ss(1.15,1.38,u);p.hL=m3([.26,.1,-.25],[.34,.33,-.055],k);p.hR=m3([.0,.02,.24],st<1?[.30-.05*(1-st),.37,.10-.07*(1-st)]:[.30,.37,.10],k);p.eL=[-.3,-1,-.6];p.eR=[-.3,-1,.6];d.pose(p);if(u>.72)strikeProps(S,ss(1.3,1.5,u))}
  if(u<.95)return{cam:gy(X+3.3,1.9,1.0),at:gy(X-.1,0,1.0),fov:38,focus:[X,0],lights:[{p:gy(X-9,1,4),i:60}],sr:8};
  return{cam:gy(X+2.1,.75,1.28),at:gy(X+.16,.02,1.13),fov:29,focus:[X,0],lights:[{p:gy(X-9,1,4),i:60},{p:gy(X+.45,.1,1.35),i:.8*ss(1.3,1.5,u)}],sr:6}}},
{at:27.8,look:'inferno',T:u=>u-.55,run(S){const{u,T,f}=S;const d=S.dodge;// korek menyentuh rumput, api menjalar naik
  const X=-1.95,k=ss(0,.5,u),up=ss(1.5,2.2,u);const p=kneel(X,0,k*(1-up*.6),{face:{brow:.6,open:.1,eye:.95,look:[0,-.6*(1-up)]},head:[0,-.35*(1-up)]});p.hR=m3(m3([.36,.3,.09],[.86,-.33,.05],k),[.35,.45,.35],ss(1.1,1.5,u));p.hL=m3([.34,.3,-.06],[.42,.05,-.2],k);d.pose(p);if(u<1.1)strikeProps(S,1);
  const c=ss(1.0,2.5,u);f.embers=[0,H(0,0)+.4,0,2.5,60*c|0||1,.45];
  return{cam:gy(mix(.7,2.0,c),mix(3.6,9.4,c),mix(.7,1.9,c)),at:gy(mix(-1.25,-.2,c),0,mix(.42,.6,c)),fov:mix(32,46,c),focus:[0,0],lights:[{p:gy(-10,1,4),i:60},{p:gy(.5,.4,.6),i:14*ss(.55,1.4,u)}],sr:8}}},
{at:30.25,look:'inferno',T:u=>3.2+u,run(S){const{u,T,f}=S;// melambai ke kru: masuk ke sini
  const wv=Math.sin(u*9);S.dodge.pose(stand(-1.9,.2,Math.PI-.35,{st:.12,lean:.02,hip:.8,hR:[.28+.28*wv,.82+.12*wv,.38],hL:[-.55,.42,-.42],eL:[-.2,-1,-.4],face:SHOUT,head:[0,0]}));
  [[0,-5.0,-.95],[1,-4.7,1.12],[2,-6.9,2.6],[3,-7.6,3.0],[4,-7.8,-2.1]].forEach(([i,x,z],n)=>S.crew[i].pose(stand(x,z,0,{st:.2,hip:.79+.015*Math.sin(u*10+n),lean:.1,face:FEAR,hL:[.3,.12,-.3],hR:[.3,.12,.3]})));
  f.embers=[-1,H(-1,0)+1,0,8,120,.8];
  return{cam:gy(-10+.3*u,-.1,2.1),at:gy(1.4,.1,.95),fov:40,focus:[-2.5,0],lights:[{p:gy(1.8,0,1.4),i:40},{p:gy(-16,2,5),i:60}],heat:1,sr:10}}},
{at:32.25,look:'inferno',T:u=>5.2+u,run(S){const{u,T,f}=S;// "Aku pergi dari sini!"
  const c=S.crew[1],go=ss(1.55,1.8,u);if(u<1.6){const j=Math.abs(Math.sin(u*11));c.pose(stand(-5.6,.9,.35*(1-0),{st:.16,lean:.12,hip:.79,face:{brow:.85,open:.35+.6*j,eye:1.1,look:[.2,0]},head:[-.1+.12*Math.sin(u*7),0],hR:m3([.3,.12,.3],[.42,.72,.38],ss(.75,1.0,u)),hL:[.42,.42+.10*Math.sin(u*11),-.34]}))}else run(c,-5.6,.9,(u-1.6)*2.4,{yaw:.35},{face:SHOUT});
  [[0,-6.6,-.7],[2,-7.3,.4],[4,-7.9,1.9]].forEach(([i,x,z],n)=>S.crew[i].pose(stand(x,z,.1,{st:.18,hip:.79,lean:.1,face:FEAR,head:[n==0?.5:-.4,0],hL:[.3,.12,-.3],hR:[.3,.12,.3]})));
  f.embers=[-9,H(-9,0)+1,0,7,60,.8];
  return{cam:gy(-2.7,1.9,1.35),at:gy(-5.75,.72,1.28),fov:mix(38,34,cl(u/2)),focus:[-5,0],lights:[{p:gy(-1.8,0,1),i:20},{p:gy(-14,-1,5),i:70}],heat:1,sr:9}}},
{at:34.28,look:'inferno',T:u=>7.2+u,run(S){const{u,T,f}=S;// semua melewatinya
  const a=ss(1.0,1.8,u);S.dodge.pose(stand(-2.2,0,mix(Math.PI,2*Math.PI-.25,ss(.7,1.5,u)),{st:.1,hip:.8,hR:m3([.5,.55,.45],[.2,.0,.3],a),hL:m3([.45,.5,-.45],[.12,-.05,-.28],a),face:{brow:-.6,open:.7*(1-a)+.1,eye:1.05}}));
  S.crew.forEach((c,i)=>{const s=i%2?1:-1,wz=esW(T)+.9;const x=-6.6-i*.8+3.5*u;const z=s*mix(1.15+R(i)*.7,wz+1+R(i),ss(-4,.6,x));run(c,0,z,x,{stride:1.7},{face:i%3?FEAR:GRIT})});
  f.embers=[-2,H(-2,0)+1,0,9,120,.8];
  return{cam:gy(-13.6,.4,4.4),at:gy(1.5,0,.7),fov:46,focus:[-1,0],lights:[{p:gy(3,0,1.6),i:60},{p:gy(-16,2,5),i:60}],heat:1,sr:13}}},
{at:36.45,look:'inferno',T:u=>12+u,run(S){const{u,T,f}=S;// sendirian, melangkah ke rumput yang hangus
  const g=run(S.dodge,-1.6,0,1.55*u,{walk:1,stride:1.3,duty:.58,lift:.2},{face:{brow:.35,open:0,eye:.9},hL:[.34,.72,-.2],eL:[0,-.6,-1]});f.embers=[2,H(2,0)+.5,0,9,120,.8];f.zr=[-60,45];
  return{cam:gy(5.6+.3*u,3.4,.85),at:gy(g.x-.3,0,1.15),fov:42,focus:[1,0],lights:[{p:gy(-12,1,5),i:120}],heat:1,sr:10}}},
{at:38.45,look:'inferno',T:u=>15+u,run(S){const{u,T,f}=S;// tengkurap
  const X=7,k=ss(.0,.5,u),l=ss(.5,1.15,u);if(l<=0){const p=kneel(X-.35,0,k,{face:{brow:.4,open:0,eye:.8}});p.hL=m3([.2,0,-.25],[.75,-.25,-.2],k);p.hR=m3([.2,0,.25],[.75,-.25,.2],k);S.dodge.pose(p)}
  else{const a=kneel(X-.35,0,1),b=lie(X,0);const w=(L)=>{};const A={hip:mix(.47,.17,l),lean:mix(.5,b.lean,l)};const x=mix(X-.35,X,l);S.dodge.pose({...b,x,y:H(x,0),hip:A.hip,lean:A.lean,knee:[1-l,-.25-.75*l,.15],fL:[mix(X-.35+.36-.75*ss(0,.6,l),b.fL[0],ss(0,.8,l)),mix(H(X,0)+0,b.fL[1],l)+.1*Math.sin(Math.PI*l),b.fL[2],-1.45*l,1],fR:[mix(X-.75,b.fR[0],l),mix(H(X-.75,0)+.05,b.fR[1],l),b.fR[2],mix(-.95,-1.45,l),1],face:{brow:.5,open:0,eye:mix(.8,.12,l)}})}
  f.embers=[3,H(3,0)+.4,0,9,100,.7];
  return{cam:gy(9.9,3.7-.2*u,1.35),at:gy(7.55,0,.3),fov:43,focus:[7,0],lights:[{p:gy(-10,1,6),i:150}],heat:1,sr:8}}},
{at:40.45,look:'inferno',T:u=>22.6+u,run(S){const{u,T,f}=S;// dinding api datang
  S.dodge.pose(lie(7,0));f.big=1.6+.55*ss(0,1.6,u);f.zr=[-45,45];f.embers=[2,H(2,0)+1,0,14,260,1.1];
  return{cam:gy(13.2-.4*u,2.6,2.1),at:gy(3.6,-.9,.75),fov:54,focus:[7,0],lights:[{p:gy(front(T)+3,0,4),i:260}],heat:1.6,shake:.05+.1*ss(.5,1.8,u),sr:9}}},
{at:42.45,look:'inferno',T:u=>26.2+u,run(S){const{u,T,f}=S;// embusan nyaris mengangkatnya
  const g=Math.max(0,Math.sin(ss(.35,1.35,u)*Math.PI)),j=.02*Math.sin(u*37);const X=7,b=lie(X,0);S.dodge.pose({...b,hip:.17+.20*g+j*g,lean:b.lean-.10*g,fL:[b.fL[0],b.fL[1]+.30*g+j,b.fL[2],-1.45,1],fR:[b.fR[0],b.fR[1]+.24*g-j,b.fR[2],-1.45,1],face:{brow:.8,open:.35*g,eye:.1}});
  f.zr=[-45,45];f.big=2;f.embers=[4,H(4,0)+.3,0,9,320,1];
  return{cam:gy(8.9,4.4,.65),at:gy(7.35,0,.55),fov:44,focus:[7,0],lights:[{p:gy(1,3,3),i:120},{p:gy(1,-5,3),i:120}],heat:2,shake:.10+.12*g,sr:7}}},
{at:44.45,look:'inferno',T:u=>25.5+u,run(S){const{u,T,f}=S;// dua orang lolos lewat celah batu
  [[1,0],[4,1.05]].forEach(([i,dl],n)=>{const s=(u-dl*.75)*.62;const x=69.75+s;const c=S.crew[i],top=H(73,3)-H(69.8,3);const g=gait(x,{x0:0,z0:3,walk:1,stride:.95,duty:.6,lift:.25});c.pose({...g,twist:.55,face:n?FEAR:GRIT,lean:.28,hL:[.38,.75,-.12],hR:[.32,.35,.3]})});
  f.zr=[-30,34];f.embers=[66,H(66,3)+1,3,8,140,.8];f.extra=[...Array(16)].map((_,i)=>[63.4+R(i)*1.2,-1.4-(i)*.7,1.5+1.2*R(i+3),1.3,i,.6,1]);
  return{cam:gy(64.2+.25*u,4.9,1.6),at:gy(70.2,2.9,1.55),fov:42,focus:[68,3],lights:[{p:gy(62,3,3),i:60}],heat:1,shake:.03,sr:9}}},
{at:46.6,look:'dawn',T:()=>900,run(S){const{u,f}=S;// tiga belas salib
  f.smoke=0;S.U.uGreen.value=1;S.U.uWind.value=.4;S.crosses.forEach((c,i)=>{const rw=Math.floor(i/3),x=17+rw*4.4+R(i)*1.2,z=(i==12?-1.2:-1.2+(i%3-1)*(2.1+.55*rw))+(R(i+30)-.5)*.9+(rw%2?.7:-.3);put(c,V(x,H(x,z),z));c.rotation.set(0,(R(i+5)-.5)*.25,0)});
  return{cam:gy(4.4+.35*u,-.7,3.4),at:gy(26,-1.5,.1),fov:45,focus:[29,-1],sun:[-.5,.42,.6],sr:20}}},
{at:48.6,look:'ash',T:u=>60+u,run(S){const{u,f}=S;// Dodge berdiri, tanpa luka bakar
  f.smoke=0;f.puffs=groundSmoke(7,u,S.t);const X=7,k=ss(.1,.9,u),s=ss(.8,1.5,u);if(k<1){const p=kneel(X,0,1,{face:{brow:-.2,open:0,eye:.6+.4*k}});p.lean=mix(1.0,.35,k);p.hip=mix(.40,.50,k);p.hL=m3([.7,-.25,-.22],[.5,-.05,-.2],k);p.hR=m3([.7,-.25,.22],[.5,-.05,.2],k);S.dodge.pose(p)}
  else{const pt=ss(1.55,1.9,u);const a=kneel(X,0,1-s);const y=H(X,0);const b=stand(X+.03,0,0,{});const fL=m3([a.fL[0],0,a.fL[2]],[X+.12,0,-.14],s),fR=m3([a.fR[0],0,a.fR[2]],[X-.1,0,.14],s);S.dodge.pose({...a,lean:mix(.35,.02,s),fL:[fL[0],null,fL[2],0],fR:[fR[0],null,fR[2],a.fR[3]*(1-s)],y:mix(y,Math.min(H(fL[0],fL[2]),H(fR[0],fR[2])),s),hip:mix(.50,.80,s),hL:m3([.5,-.05,-.2],[.36,.30,-.16],s),hR:m3([.5,-.05,.2],[.40,.34,.14],s),face:{brow:-.55,bh:.8,open:.3*pt,eye:1.1,look:[.2*Math.sin(u*5),-.7*(1-pt)]},head:[0,-.25*(1-pt)]})}
  return{cam:gy(X+4.6-.2*u,1.7,1.35),at:gy(X-.1,0,.78),fov:37,focus:[X,0],sr:8}}},
{at:50.92,look:'smoke',T:u=>3+u*4.6,run(S){const{u,T,f}=S;// dari atas: api kecil sudah memakan rumput di sekelilingnya
  S.dodge.pose(T<13.5?stand(T<12?-1.9:mix(-1.9,3,(T-12)/1.5),0,0,{hip:.8}):lie(7,0));f.smoke=.3;f.noEscSmoke=true;S.ov.push(ringAt(S));f.zr=[-60,50];
  return{cam:[-4.8+2.6*u,H(8,0)+37,0],at:[1.2+2.6*u,H(9,0),0],up:[1,0,0],fov:54,focus:[9,0],lights:[{p:gy(9,0,6),i:60}],sr:26}}},
{at:54.03,look:'smoke',T:u=>19.5+u*5.2,run(S){const{u,T,f}=S;// api besar menabrak daerah hangus lalu terbelah
  S.dodge.pose(lie(7,0));f.smoke=.28;f.noEscSmoke=true;S.ov.push(ringAt(S));f.zr=[-60,50];f.big=1.25;
  return{cam:[-4+1.0*u,H(9,0)+41,0],at:[7+1.0*u,H(9,0),0],up:[1,0,0],fov:56,focus:[9,0],lights:[{p:[front(T),H(front(T),0)+8,0],i:260}],sr:26}}},
{at:56.1,look:'inferno',T:u=>27+u*1.6,run(S){const{u,T,f}=S;// api lewat di kiri dan kanannya
  const p=lie(7,0,{head:[0,.55],face:{brow:-.4,open:.1,eye:1,look:[0,.2]}});S.dodge.pose(p);f.zr=[-48,48];f.big=1.7;f.embers=[8,H(8,0)+1,0,16,160,1.1];f.smoke=.7;
  return{cam:gy(17-.5*u,1.2,6.2),at:gy(4.6,0,-.4),fov:60,focus:[8,0],lights:[{p:gy(9,15,4),i:180},{p:gy(9,-15,4),i:180}],heat:1,sr:9}}},
{at:58.08,look:'inferno',T:u=>26.0,run(S){const{u,T,f}=S;// dekat tanah: lidah api padam di tepi abu
  // garis api memakan rumput sampai tepi hangus (x≈-1), lalu habis
  const e=-3.4+1.9*Math.min(1,u/1.3);S.U.uFront.value=e+.2;f.big=0;f.smoke=0;f.noEsc=true;f.zr=[-60,-50];const die=1-ss(1.35,2.2,u);f.extra=[...Array(26)].map((_,i)=>[e+.15-R(i)*.45,1.2-(i/26)*3.8,(.5+.45*R(i+3))*(.75+.3*Math.sin(u*(7+4*R(i))+i))*die,.42,i,.3,1]).filter(q=>q[2]>.03);f.noEscSmoke=true;f.puffs=[...Array(12)].map((_,i)=>{const l=(u*.5+R(i))%1;return[e+R(i)*.4,1-(i/12)*3.5,H(e,0)+.2+l*1.4,.5+l,i,0,.5*(1-l)*ss(1.2,1.9,u)]});
  f.embers=[e,H(e,0)+.1,-.5,2,40*die|0||1,.4];S.dodge.pose(lie(7,-1.2));
  return{cam:gy(-1.5,3.0,.62),at:gy(-1.75,-.6,.33),fov:42,focus:[-1.5,0],lights:[{p:gy(e+.2,.3,.6),i:9*die}],heat:.6*die,sr:7,hideDodge:1}}},
{at:60.55,look:'smoke',T:u=>u-3.82,run(S){const{u,T,f}=S;// berlari dengan api tepat di belakang -> menyambung ke detik 0
  dodgeRun(S,T);S.crew.forEach((c,i)=>{const L=LANE[i];run(c,0,L.z,SPD*T-L.gap-1.2,{stride:1.62+.2*R(i+3)},{face:FEAR})});f.embers=[-2,H(-2,0)+1,0,7,120,.8];
  const h=heroCam(0),k=ss(0,2.6,u);return{...h,cam:h.cam,at:m3(gy(SPD*T+1.5,0,1.3),h.at,k),focus:[mix(-5,2,k),0],lights:[{p:gy(SPD*T-6,2,4),i:55}],heat:1,sr:14}}},
];
function m3Arr(a,b,k){return m3(a,b,k)}
function esW(T){return T<=0?0:.45+7*(1-Math.exp(-T/9))}
function smokeCol(x,z,u,a=1){return[...Array(26)].map((_,i)=>{const l=((u*.05+R(i))%1);return[x+l*40+R(i+3)*10,z+R(i+7)*24,H(x,z)+4+l*62,12+34*l,i,0,.55*a*Math.min(1,l*8)*(1-l*.8)]})}
function groundSmoke(x,u,t){return[...Array(34)].map((_,i)=>{const l=((t*.16+R(i))%1);return[x-9+R(i+2)*26,-16+R(i+5)*21,0,0,i,0,0].map((v,k)=>k==2?H(x-9+R(i+2)*26,-16+R(i+5)*21)+.2+l*3.4:k==3?1+2.6*l:k==6?.30*Math.min(1,l*5)*(1-l):v)})}
// alat jatuh bebas lalu tergeletak
function lay(o,x,z,i){o.visible=true;const e=.03;const a=.5+i*1.3;const d=V(Math.cos(a),(H(x+Math.cos(a)*.6,z+Math.sin(a)*.6)-H(x,z))/.6,Math.sin(a)).normalize();o.position.set(x,H(x,z)+.17,z);o.quaternion.setFromUnitVectors(UPV,d)}
function drop(o,p,v,t,i){const g=9.8;let x=p.x+v.x*t,z=p.z+v.z*t,y=p.y+v.y*t-.5*g*t*t;const gy0=H(x,z)+.10;const a0=V(1,.12,0).normalize();
 if(y<=gy0){let lo=0,hi=t;for(let k=0;k<24;k++){const m=(lo+hi)/2;const yy=p.y+v.y*m-.5*g*m*m;yy>H(p.x+v.x*m,p.z+v.z*m)+.10?lo=m:hi=m}x=p.x+v.x*lo;z=p.z+v.z*lo;lay(o,x,z,0);const d=V(1,.33,.25*(i%2?1:-1)).normalize();o.quaternion.setFromUnitVectors(UPV,d);return}
 o.visible=true;o.position.set(x,y,z);o.quaternion.setFromUnitVectors(UPV,V(1,.12+.5*Math.sin(t*5)*.4,.25*(i%2?1:-1)*Math.min(1,t*2)).normalize())}
function ringAt(S){return(c,W,HH,pr)=>{const p=pr([S.dodge.hipW.x,S.dodge.hipW.y,S.dodge.hipW.z]),r=W*(.05+.006*Math.sin(S.t*8));c.lineWidth=W*.014;c.strokeStyle='#0d0806';c.beginPath();c.arc(p[0],p[1],r,0,7);c.stroke();c.lineWidth=W*.008;c.strokeStyle='#fff';c.stroke()}}
