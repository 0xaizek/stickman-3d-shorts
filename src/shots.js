// Shot "Dia Minta Gaji Rp1 Miliar Sambil Bercanda". at = [id kalimat, geser detik]; run() memasang pose, alat, kamera.
import * as THREE from 'three';
import {mesh,toon} from './actor.js';
import {sheet,F,tex,anchor,DESK,MX} from './office.js';
const V=(...a)=>new THREE.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,m3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),cl=v=>Math.min(1,Math.max(0,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},PI=Math.PI;
const R=k=>{const s=Math.sin(k*12.9898+4.1)*43758.5453;return s-Math.floor(s)};
const box=(w,h,d,c)=>mesh(new THREE.BoxGeometry(w,h,d),toon(c));
const INK='#1b1512',RED='#d6372c',BLUE='#1f5fae';
// ---------- alat ----------
export function build(scene){const P={},all=[];const add=(n,o)=>{o.visible=false;scene.add(o);P[n]=o;all.push(o);return o};
 add('poster',sheet(.66,.36,(g,w,h)=>{g.fillStyle='#fffdf5';g.fillRect(0,0,w,h);F(g,h*.17,'MINTA GAJI',w/2,h*.21,INK,'center');F(g,h*.30,'Rp1.000.000.000',w/2,h*.56,RED,'center',w*.94);F(g,h*.13,'per tahun',w/2,h*.85,INK,'center')},{res:1200}));
 const cup=new THREE.Group();{const a=mesh(new THREE.CylinderGeometry(.045,.037,.10,20),toon(0xfdfaf0));const b=new THREE.Mesh(new THREE.CircleGeometry(.040,20),new THREE.MeshBasicMaterial({color:0x4a2412}));b.rotation.x=-PI/2;b.position.y=.0505;const h=mesh(new THREE.TorusGeometry(.028,.008,8,16),toon(0xfdfaf0));h.position.z=.05;h.rotation.y=PI/2;cup.add(a,b,h)}add('cup',cup);
 const pen=new THREE.Group();{const a=mesh(new THREE.CylinderGeometry(.009,.009,.15,10),toon(0x1f5fae));a.position.y=.10;const b=mesh(new THREE.ConeGeometry(.009,.026,10),toon(0x222222),false);b.rotation.x=PI;b.position.y=.013;pen.add(a,b)}add('pen',pen);
 const dg=new THREE.SphereGeometry(1,8,6),dm=toon(0x6a3413);P.drops=[...Array(46)].map((_,i)=>add('d'+i,new THREE.Mesh(dg,dm)));
 // CV: dua pelamar yang setara
 const cv=(n,c,bg)=>sheet(.30,.42,(g,w,h)=>{g.fillStyle='#fffdf5';g.fillRect(0,0,w,h);g.fillStyle=bg;g.fillRect(0,0,w,h*.20);F(g,w*.17,n,w*.5,h*.105,'#fff','center');F(g,w*.085,'PENGALAMAN',w*.08,h*.32,'#6b625a');F(g,w*.15,'2 tahun',w*.08,h*.42,INK);F(g,w*.085,'GAJI LAMA',w*.08,h*.60,'#6b625a');F(g,w*.175,'Rp5 juta',w*.08,h*.71,INK);g.fillStyle='#cfc7b8';for(let i=0;i<3;i++)g.fillRect(w*.08,h*(.83+i*.05),w*(.8-.2*i),h*.014)});
 add('cvB',cv('BUDI',0,'#3d86c6'));add('cvR',cv('RAKA',0,'#e87f1c'));
 // formulir "gaji yang diminta"
 const form=(n,c,val,vc)=>sheet(.42,.30,(g,w,h)=>{g.fillStyle='#fffdf5';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,0,w,h*.2);F(g,h*.12,n,w*.05,h*.105,'#fff');F(g,h*.105,'GAJI YANG DIMINTA',w*.05,h*.36,'#6b625a');g.strokeStyle=INK;g.lineWidth=h*.012;g.setLineDash([h*.04,h*.025]);g.strokeRect(w*.05,h*.46,w*.9,h*.40);g.setLineDash([]);if(val)F(g,h*.24,val,w*.5,h*.67,vc,'center',w*.86)});
 add('fB',form('PELAMAR: BUDI','#3d86c6','terserah','#9a9187'));add('fBk',form('PELAMAR: BUDI','#3d86c6',''));add('fN',form('PELAMAR: KAMU','#5b6b80',''));
 // amplop
 const env=(n,c)=>sheet(.30,.19,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(w/2,h*.5);g.lineTo(w,0);g.stroke();F(g,h*.26,n,w/2,h*.74,'#fff','center')},{back:c});
 add('eB',env('BUDI','#3d86c6'));add('eR',env('RAKA','#e87f1c'));
 const offer=(n,c,v)=>sheet(.40,.30,(g,w,h)=>{g.fillStyle='#fffdf5';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,0,w,h*.2);F(g,h*.12,'TAWARAN: '+n,w*.5,h*.105,'#fff','center');F(g,h*.29,v,w*.5,h*.53,INK,'center',w*.92);F(g,h*.115,'per bulan',w*.5,h*.80,'#6b625a','center')},{res:1100});
 add('oB',offer('BUDI','#3d86c6','Rp5.600.000'));add('oR',offer('RAKA','#e87f1c','Rp6.100.000'));
 // ponsel: hasil riset gaji
 const ph=new THREE.Group();ph.add(box(.17,.33,.016,0x20242c));const pc=document.createElement('canvas');pc.width=510;pc.height=990;const pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.Mesh(new THREE.PlaneGeometry(.155,.305),new THREE.MeshBasicMaterial({map:pt,color:0xeeeeee}));pm.position.z=.0095;ph.add(pm);add('phone',ph);
 P.phoneDraw=(a,m)=>{const g=pc.getContext('2d'),w=510;g.fillStyle='#f6f8fb';g.fillRect(0,0,w,990);g.fillStyle='#24415e';g.fillRect(0,0,w,170);F(g,50,'GAJI PASARAN',w/2,90,'#fff','center');F(g,36,'Posisi yang sama',w/2,235,'#6b7785','center');const X=v=>70+(v-5)/2*370;[[5.2,1],[5.6,2],[6,3],[6.4,3],[6.8,2]].forEach(([v,n],i)=>{const q=cl(a*6-i);g.fillStyle='#8fb8dd';const H=n*95*q;g.fillRect(X(v)-32,640-H,64,H)});g.fillStyle=INK;g.fillRect(50,640,410,8);F(g,46,'5',X(5),690,INK,'center');F(g,46,'6',X(6),690,INK,'center');F(g,46,'7 juta',X(6.85),690,INK,'center');if(m>0){const x=mix(X(5),X(6.8),m);g.fillStyle=RED;g.beginPath();g.moveTo(x,735);g.lineTo(x-34,795);g.lineTo(x+34,795);g.fill();if(m>.95)F(g,58,'SEBUT INI',X(6)+20,850,RED,'center')}pt.needsUpdate=true};
 // ruang pikiran: balok angka, jangkar, tiang ukur
 const slab=(w,h,d,c,t,fs,tc='#fff')=>{const g=new THREE.Group();const b=box(w,h,d,c);b.position.y=h/2;g.add(b);const m=new THREE.Mesh(new THREE.PlaneGeometry(w*.96,h*.96),new THREE.MeshBasicMaterial({transparent:true,map:tex(1024,Math.round(1024*h/w),(g,W,H)=>{const L=t.split('\n');L.forEach((s,i)=>F(g,fs*1024,s,W/2,H*(i+.5)/L.length,tc,'center',W*.95))})}));m.position.set(0,h/2,d/2+.012);g.add(m);return g};
 add('q1',slab(1.5,.62,.3,0xf2c14e,'Rp6 juta?',.2,INK));add('b5',slab(1.25,.5,.5,0x3d86c6,'Rp5 juta',.21));add('b1',slab(3.0,5.6,1.1,0xe87f1c,'Rp1\nMILIAR',.30));
 add('mh',slab(.95,.34,.08,0xffffff,'MAHAL?',.2,RED));add('mr',slab(.95,.34,.08,0xffffff,'MURAH?',.2,BLUE));
 add('anchor',anchor());
 const pole=(c)=>{const g=new THREE.Group();const b=box(.62,1,.5,c);b.position.y=.5;g.add(b);return g};add('p1',pole(0x3d86c6));add('p2',pole(0xe87f1c));
 P.clips=[...Array(12)].map((_,i)=>add('clip'+i,(()=>{const g=new THREE.Group();g.add(box(.24,.30,.012,0x8c5a30));const p=new THREE.Mesh(new THREE.PlaneGeometry(.2,.25),new THREE.MeshBasicMaterial({color:0xf6f2e8}));p.position.z=.008;g.add(p);return g})()));
 P.links=[...Array(26)].map((_,i)=>{const m=mesh(new THREE.TorusGeometry(.075,.02,6,14),toon(0x8896a8));m.scale.set(.75,1.2,1);return add('l'+i,m)});
 P.chain=(a,b)=>{const d=V().subVectors(b,a),L=d.length(),n=Math.min(26,Math.floor(L/.13));const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());for(let i=0;i<n;i++){const o=P.links[i];o.visible=true;o.position.copy(a).addScaledVector(d,(i+.5)/n);o.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),i%2?PI/2:0))}};
 P.reset=()=>all.forEach(o=>o.visible=false);return P}
// ---------- pose ----------
const CALM={brow:.0,open:0,eye:1,smile:.4},GRIN={brow:-.15,bh:1.2,open:.55,eye:1.05,smile:1},LAUGH=t=>({brow:-.35,bh:1.2,open:.65+.3*Math.abs(Math.sin(t*13)),eye:.45,smile:1}),SHOCK={brow:-.7,bh:2,open:.9,eye:1.3},FLAT={brow:.35,open:0,eye:.7,smile:-.3},SMUG={brow:.3,open:0,eye:.7,smile:.9};
const talk=(t,b={})=>({brow:-.1,eye:1,smile:.4,...b,open:.15+.45*Math.abs(Math.sin(t*10.5))*(.6+.4*Math.sin(t*4.3))});
const sit=(x,z,yaw,ex={})=>{const c=Math.cos(yaw),s=Math.sin(yaw),f=(a,b)=>[x+c*a-s*b,null,z+s*a+c*b,0];return{x,z,y:0,yaw,hip:.586,lean:.03,fL:f(.42,-.12),fR:f(.42,.12),knee:[1,.6,.1],hL:[.42,.235,-.17],hR:[.42,.235,.17],eL:[-.4,-.5,-.8],eR:[-.4,-.5,.8],...ex}};
const LAP={hL:[.27,.11,-.10],hR:[.27,.11,.10]};
const stand=(x,z,yaw,ex={})=>{const r=[-Math.sin(yaw),Math.cos(yaw)],w=.13;return{x,z,y:0,yaw,hip:.99,lean:.01,fL:[x-r[0]*w,null,z-r[1]*w,0],fR:[x+r[0]*w,null,z+r[1]*w,0],...ex}};
const RX=-.80,HX=.80;
const show=(o,p,rot)=>{o.visible=true;o.scale.setScalar(1);o.position.set(...(p.isVector3?p.toArray():p));if(rot)o.rotation.set(...rot);return o};
// lembar dipegang dua tangan di tepi kiri-kanan, muka menghadap depan tokoh
const hold=(a,o,yaw,w,{tilt=0,up=0,flip=0}={})=>{const c=a.HL.clone().add(a.HR).multiplyScalar(.5);const f=V(Math.cos(yaw),0,Math.sin(yaw));c.addScaledVector(f,.035).y+=up;o.visible=true;o.scale.setScalar(1);o.position.copy(c);o.rotation.set(0,0,0);o.quaternion.setFromAxisAngle(V(0,1,0),PI/2-yaw+(flip?PI:0)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),tilt))};
// cangkir di tangan kanan; miring = minum
const cupIn=(S,a,yaw,tip=0)=>{const c=S.props.cup,side=V(-Math.sin(yaw),0,Math.cos(yaw)),f=V(Math.cos(yaw),0,Math.sin(yaw));c.visible=true;c.position.copy(a.HR).addScaledVector(side,-.085).addScaledVector(f,-.01);c.quaternion.setFromAxisAngle(V(0,1,0),-yaw).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),tip))};
const penIn=(S,a,tip)=>{const p=S.props.pen,h=a.HR.clone().add(V(0,.02,0));p.visible=true;p.position.copy(tip);p.quaternion.setFromUnitVectors(V(0,1,0),h.sub(tip).normalize())};
const flat=(o,x,z,ry,y=0)=>{o.visible=true;o.scale.setScalar(1);o.position.set(x,DESK+.006+y,z);o.rotation.set(-PI/2,0,ry)};
// ---------- teks di layar ----------
const tag=(s,o={})=>(c,W,HH)=>{const y=HH*(o.y||.135);let fs=W*(o.s||.052);c.save();c.globalAlpha=o.a??1;c.font=`900 ${fs}px Inter`;let w=c.measureText(s).width;if(w>W*.84){fs*=W*.84/w;c.font=`900 ${fs}px Inter`;w=W*.84}c.fillStyle=o.bg||'#ffd23f';c.strokeStyle='#0d0806';c.lineWidth=W*.008;c.beginPath();c.roundRect(W/2-w/2-fs*.6,y-fs*.85,w+fs*1.2,fs*1.7,fs*.35);c.fill();c.stroke();c.fillStyle=o.c||'#17110d';c.textAlign='center';c.textBaseline='middle';c.fillText(s,W/2,y+fs*.04);c.restore()};
const name=(s,v,col)=>(c,W,HH,pr)=>{const[x,y]=pr(v),fs=W*.052;c.save();c.font=`900 ${fs}px Inter`;const w=c.measureText(s).width;c.fillStyle=col;c.strokeStyle='#0d0806';c.lineWidth=W*.008;c.beginPath();c.roundRect(x-w/2-fs*.45,y-fs*.75,w+fs*.9,fs*1.5,fs*.3);c.fill();c.stroke();c.beginPath();c.moveTo(x-fs*.3,y+fs*.75);c.lineTo(x,y+fs*1.2);c.lineTo(x+fs*.3,y+fs*.75);c.closePath();c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y+fs*.03);c.restore()};
// balon: L = baris teks, (bx,by) pusat dalam pecahan layar, v = titik mulut 3D
const bubble=(L,bx,by,v,o={})=>(c,W,HH,pr)=>{const k=o.k??1;if(k<=0)return;const fs=W*(o.s||.058),[tx,ty]=pr(v),x=W*bx,y=HH*by;c.save();c.font=`900 ${fs}px Inter`;const w=Math.max(...L.map(s=>c.measureText(s).width))/2+fs*.7,h=L.length*fs*.62+fs*.5;c.translate(x,y);c.scale(k,k);c.translate(-x,-y);c.fillStyle='#fff';c.strokeStyle='#0d0806';c.lineWidth=W*.009;
 if(o.think){for(const q of[.45,.72,.95]){const r=fs*(.42-.28*q);c.beginPath();c.arc(mix(x,tx,q),mix(y+h*.8,ty,q),r+W*.006,0,7);c.fill();c.stroke()}}
 c.beginPath();c.roundRect(x-w,y-h,w*2,h*2,o.think?h:fs*.5);c.fill();c.stroke();
 if(!o.think){const ex=mix(x,tx,.72),ey=mix(y,ty,.72),n=fs*.38,s=ty>y?1:-1;c.beginPath();c.moveTo(x-n,y+s*(h-W*.006));c.lineTo(ex,ey);c.lineTo(x+n,y+s*(h-W*.006));c.fill();c.beginPath();c.moveTo(x-n,y+s*h);c.lineTo(ex,ey);c.lineTo(x+n,y+s*h);c.stroke()}
 c.fillStyle=o.c||INK;c.textAlign='center';c.textBaseline='middle';L.forEach((s,i)=>c.fillText(s,x,y+(i-(L.length-1)/2)*fs*1.22));c.restore()};
const pop=(u,a=0)=>{const x=cl((u-a)/.16);return x<=0?0:x*(1+.35*Math.sin(x*PI)*(1-x))};
// ruang tunggu: pelamar yang menonton lewat kaca (tempat duduk tetap di semua shot)
const crowd=(S,t,o={})=>{const Z=[-1.65,-.95,-.25,.45,1.15],who=[S.x[0],S.x[1],o.noBudi?null:S.budi,o.raka?S.raka:null,S.x[2]];who.forEach((a,i)=>{if(!a)return;const f=o.face?.(i)||CALM;a.pose(sit(-5.86,Z[i],0,{...LAP,face:f,head:[0,.02],...(o.ex?.(i)||{})}))})};
// posisi awal/akhir: dipakai detik 0 dan shot penutup supaya menyambung
const heroCam=(k=0)=>({cam:[2.2-.50*k,1.64-.04*k,1.30-.10*k],at:[-.80,1.13+.02*k,-.17],fov:38,focus:[0,0,0]});
const heroRaka=(S,t,up,face)=>{const a=S.raka;a.pose(sit(RX,0,0,{lean:.04,hL:m3([.27,.25,-.335],[.40,.47,-.335],up),hR:m3([.27,.25,.335],[.40,.47,.335],up),face,head:[0,.03]}));hold(a,S.props.poster,0,.66,{tilt:-.06})};
const heroHrd=(S,t,drink,face)=>{S.hrd.pose(sit(HX,0,PI,{hR:m3([.42,.27,.17],[.31,.66,.10],drink),face,head:[0,.02]}));cupIn(S,S.hrd,PI,.35*ss(.8,1,drink))};
const mind=(x,z)=>[MX+x,z];
export const SHOTS=[
// 1. Raka mengangkat kertas Rp1 miliar di depan HRD
{at:['hook',0],clk:570,run(S){const{u,t}=S;crowd(S,t,{face:i=>i==2?SHOCK:{...SHOCK,open:.5},ex:()=>({lean:.12*ss(0,.5,u)})});
 const j=.10*Math.sin(PI*cl((u-.55)/.35))+(u>1.45?.014*Math.sin(u*26):0);heroRaka(S,t,1+j,u<1.35?{...GRIN,open:.35+.35*Math.abs(Math.sin(u*10))}:LAUGH(u));heroHrd(S,t,1,{...CALM,smile:0});return heroCam(cl(u/2.4))}},
// 2. HRD tersedak, kopi menyembur
{at:['choke',-.05],clk:570,run(S){const{u,t}=S;const b=ss(.38,.5,u),a=S.hrd;a.pose(sit(HX,0,PI,{lean:mix(.02,.16,b)-.08*ss(1.0,1.5,u),hR:m3([.31,.66,.10],[.40,.42,.24],b),hL:m3([.42,.235,-.17],[.33,.50,-.20],b),head:[0,mix(.10,-.05,b)],face:u<.38?{brow:-.6,bh:1.5,open:0,eye:1.35,smile:0}:{brow:-.6,bh:1.8,open:.75-.35*ss(1,1.6,u),eye:mix(.35,1.25,ss(.7,1.1,u))}}));cupIn(S,a,PI,.3*(1-b)+.12*Math.sin(u*20)*b*(1-ss(.9,1.4,u)));
 const h=a.h.localToWorld(V(.25,-.11,0));S.props.drops.forEach((o,i)=>{const t0=.40+.28*R(i),q=u-t0;if(q<0)return;const v=V(-(1.6+1.7*R(i+50)),.9*R(i+90)-.05,(R(i+130)-.5)*1.5);const p=V(HX-.30,1.37,0).addScaledVector(v,q);p.y-=4.9*q*q;const r=.007+.013*R(i+9);const over=Math.abs(p.x)<.4&&Math.abs(p.z)<.85;if(over&&p.y<DESK+.004){let lo=0,hi=q;const y0=1.37;for(let k=0;k<18;k++){const m=(lo+hi)/2;y0+v.y*m-4.9*m*m>DESK?lo=m:hi=m}p.set(HX-.30+v.x*lo,DESK+.003,v.z*lo);if(Math.abs(p.x)<.4){show(o,p);o.scale.set(r*1.6,.003,r*1.6);return}}if(p.y<0)return;show(o,p);o.scale.setScalar(r)});
 return{cam:[-1.45+.06*u,1.45,.62],at:[.74,1.16,.0],fov:41,shake:.006*b*(1-ss(.8,1.2,u)),focus:[.4,0,0]}}},
// 3. pelamar lain menonton lewat kaca
{at:['fail',-.08],clk:570,run(S){const{u,t}=S;crowd(S,t,{face:i=>i==2?SMUG:i==1?LAUGH(u+.2):i==0?LAUGH(u):FLAT,ex:i=>i==2?{head:[.32*Math.sin(u*7.5),0]}:i==1?{hR:[.30,.62,.02],eR:[-.1,-1,.5],lean:.10,head:[-.5,-.05]}:i==0?{lean:.12+.03*Math.sin(u*13),head:[.5,0]}:{head:[0,.0]}});
 S.ov.push(name('BUDI',[-5.8,1.86,-.25],'#3d86c6'));return{cam:[-1.6-.12*u,1.5,-.45],at:[-5.9,1.10,-.62],fov:41,focus:[-5.4,0,-.3]}}},
// 4. dua puluh menit sebelumnya: Budi dan Raka duduk bersebelahan
{at:['same',-.1],clk:550,run(S){const{u,t}=S;crowd(S,t,{raka:1,face:i=>i==2?CALM:i==3?{...CALM,smile:.8}:FLAT,ex:i=>i==2?{head:[.45*ss(.7,1.1,u),0]}:i==3?{head:[-.45*ss(1.1,1.5,u),0]}:{head:[(i<2?-.5:.5),-.1]}});
 S.ov.push(tag('20 MENIT SEBELUMNYA',{y:.055}),name('BUDI',[-5.8,1.86,-.25],'#3d86c6'),name('RAKA',[-5.8,1.86,.45],'#e87f1c'));return{cam:[-2.4-.12*u,1.45,.12],at:[-5.9,1.19,.10],fov:37,focus:[-5.4,0,.1]}}},
// 5. dua CV yang sama
{at:['same',2.55],clk:552,run(S){const{u}=S;const P=S.props,k1=ss(0,.35,u),k2=ss(.25,.6,u);flat(P.cvB,mix(.34,.02,k1),.155,-PI/2,.002);flat(P.cvR,mix(.34,.02,k2),-.155,-PI/2,.002);S.hrd.pose(sit(HX,0,PI,{lean:.12,head:[0,-.35],face:CALM,hL:[mix(.40,.55,k1)-.18*ss(.6,.95,u),.24,-.155],hR:[mix(.40,.55,k2)-.18*ss(.7,1.05,u),.24,.155]}));
 S.ov.push((c,W,HH,pr)=>{const a=pop(u,1.0);if(!a)return;const[x,y]=pr([-.27,DESK,0]),fs=W*.2*a;c.save();c.font=`900 ${fs}px Inter`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=fs*.14;c.strokeStyle='#0d0806';c.strokeText('=',x,y);c.fillStyle='#ffd23f';c.fillText('=',x,y);c.restore()});
 return{cam:[-.46,2.32-.05*u,0],at:[-.07,DESK,0],fov:42,focus:[0,0,0]}}},
// 6. HRD bertanya kepada Budi
{at:['askB',-.08],clk:555,run(S){const{u,t}=S;S.budi.pose(sit(RX,0,0,{...LAP,face:CALM}));S.hrd.pose(sit(HX,0,PI,{lean:.10,face:u<.95?talk(u+.1,{brow:.1}):CALM,head:[0,.02],hR:[.44,.30+.03*Math.sin(u*7),.12]}));flat(S.props.fBk,.18,.0,PI/2);show(S.props.cup,[.22,DESK+.052,-.34]);
 return{cam:[-2.1,1.60,-.98],at:[.80,1.14,.04],fov:35,focus:[0,0,0]}}},
// 7. Budi: terserah
{at:['budi',-.05],clk:555,run(S){const{u,t}=S;const k=ss(.1,.45,u);S.hrd.pose(sit(HX,0,PI,{face:CALM}));S.budi.pose(sit(RX,0,0,{lean:-.02,hL:m3([.27,.11,-.10],[.28,.40,-.40],k),hR:m3([.27,.11,.10],[.28,.40,.40],k),head:[.06*Math.sin(u*6),-.03],face:{...talk(u),brow:-.5,bh:1.2,open:u>1.4?0:talk(u).open,smile:.8}}));
 return{cam:[.62-.05*u,1.45,.30],at:[-.80,1.15,.0],fov:48,focus:[-.4,0,0]}}},
// 8. formulir Budi: "terserah"
{at:['polite',-.05],clk:556,run(S){const{u}=S;const P=S.props;flat(P.fB,.20,0,PI/2);S.hrd.h.visible=false;const w=ss(.0,.7,u);S.hrd.pose(sit(HX,0,PI,{lean:.14,head:[0,-.4],face:FLAT,hL:[.50,.235,-.26],hR:[.52-.02*ss(.7,1,u),.26+.05*ss(.7,1,u),mix(-.02,.30,w)]}));penIn(S,S.hrd,V(.25+.06*ss(.7,1,u),DESK+.008+.05*ss(.7,1,u),mix(.10,-.20,w)));
 return{cam:[.70,1.50-.05*u,0],at:[.17,DESK,0],fov:42,focus:[0,0,0]}}},
// 9. giliran Raka: tampak samping, HRD terpental
{at:['raka',-.05],clk:570,run(S){const{u,t}=S;const k=ss(.05,.3,u);crowd(S,t,{face:()=>SHOCK});const a=S.raka;a.pose(sit(RX,0,0,{lean:.06,hL:m3([.27,.25,-.335],[.40,.47,-.335],k),hR:m3([.27,.25,.335],[.40,.47,.335],k),face:{...GRIN,open:.4+.4*Math.abs(Math.sin(u*11))},head:[0,.05]}));hold(a,S.props.poster,0,.66,{tilt:-.06});
 const r=ss(.3,.5,u);S.hrd.pose(sit(HX,0,PI,{lean:mix(.05,-.13,r),face:SHOCK,hL:m3([.42,.235,-.17],[.30,.62,-.40],r),hR:m3([.42,.235,.17],[.30,.62,.40],r),head:[0,.08*r]}));
 return{cam:[1.95,1.80,2.35],at:[.02,1.02,-.02],fov:50,focus:[0,0,0]}}},
// 10. "bercanda, saya cari yang adil saja"
{at:['raka',1.28],clk:570,run(S){const{u,t}=S;const k=ss(.0,.4,u),g=ss(.75,1.05,u);const a=S.raka;a.pose(sit(RX,0,0,{lean:.06,hL:m3(m3([.40,.47,-.335],[.42,.27,-.30],k),[.34,.36+.03*Math.sin(u*8),-.26],g),hR:m3(m3([.40,.47,.335],[.42,.27,.30],k),[.20,.46,.10],g),face:u<.75?LAUGH(u):{...talk(u),brow:-.3,bh:.8,smile:.8},head:[0,.02+.03*Math.sin(u*9)*(1-g)]}));
 const P=S.props.poster;if(g<=0)hold(a,P,0,.66,{tilt:mix(-.06,-1.2,k),up:mix(0,-.03,k)});else flat(P,-.17,.0,-PI/2+PI);
 S.hrd.pose(sit(HX,0,PI,{face:CALM}));return{cam:[.95-.06*u,1.48,-.40],at:[-.80,1.12,.0],fov:46,focus:[-.4,0,0]}}},
// 11. HRD tertawa sambil menulis
{at:['env',-.1],clk:575,run(S){const{u,t}=S;flat(S.props.cvB,-.2,.22,PI/2);flat(S.props.cvR,-.2,-.22,PI/2);const w=u*9;const P=V(.36+.02*Math.sin(w*2.1),DESK+.010,-.10+.05*Math.sin(w));flat(S.props.fBk,.34,-.08,PI/2);
 S.hrd.pose(sit(HX,0,PI,{lean:.14,head:[0,-.22+.03*Math.sin(u*12)],face:u<1.1?{...LAUGH(u),open:.5}:{...CALM,smile:.8,look:[0,-.5]},hL:[.42,.235,-.22],hR:[HX-P.x-.02,.27,-P.z+.03]}));penIn(S,S.hrd,P);
 return{cam:[-1.25,1.55,.72],at:[.66,1.08,.02],fov:41,focus:[.3,0,0]}}},
// 12. dua amplop
{at:['env',2.12],clk:580,run(S){const{u}=S;const P=S.props,k=ss(0,.5,u);const x=mix(.22,-.05,k);flat(P.eB,x,.165,-PI/2);flat(P.eR,x,-.165,-PI/2);S.hrd.pose(sit(HX,0,PI,{lean:.16,head:[0,-.1],face:SMUG,hL:[HX-x-.18,.235,-.18],hR:[HX-x-.18,.235,.18]}));
 const q=pop(u,1.15);if(q)S.ov.push((c,W,HH,pr)=>{for(const z of[0]){const[X,Y]=pr([x-.0,DESK+.12,z]),fs=W*.26*q;c.save();c.font=`900 ${fs}px Inter`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=fs*.24;c.strokeStyle='#0d0806';c.strokeText('?',X,Y);c.fillStyle='#ffd23f';c.fillText('?',X,Y);c.restore()}});
 return{cam:[-1.35+.05*u,1.80,0],at:[.25,.82,0],fov:46,focus:[0,0,0]}}},
// 13. ruang pikiran: angka tanpa pembanding
{at:['why1',.55],look:'pikiran',run(S){const{u,t}=S;const P=S.props;show(P.q1,[MX,1.95+.0*u,-.9],[0,0,0]);P.q1.position.y=mix(4.5,0,1)+0;P.q1.position.set(MX-.4,0,-1.0);
 const s=Math.sin(u*2.6);S.hrd.pose(stand(MX+.95,.35,PI*.78,{hL:[.26,.50,-.42],hR:[.26,.50,.42],head:[.35*s,-.05],face:{brow:-.6,bh:1,open:.15,eye:1.1,smile:-.6}}));
 const a=pop(u,.5),b=pop(u,.9);if(a){show(P.mh,[MX-.75,1.0,-.9],[0,.12,.06]);P.mh.scale.setScalar(a)}if(b){show(P.mr,[MX-.30,1.52,-1.0],[0,-.08,-.05]);P.mr.scale.setScalar(b)}
 return{cam:[MX+.1,1.6,5.9-.12*u],at:[MX+.05,1.10,-.2],fov:46,focus:[MX,0,0]}}},
// 14. ia mencari patokan
{at:['why1',2.75],look:'pikiran',run(S){const{u,t}=S;const P=S.props;show(P.q1,[MX-.40,0,-.6],[0,0,0]);const w=Math.PI/2+1.1*Math.sin(u*3.4);S.hrd.pose(stand(MX+.72,.5,PI/2,{hR:[.20,.80,.13],hL:[.02,-.02,-.27],eR:[-.2,-.4,1],head:[1.0*Math.sin(u*3.4),0],twist:.2*Math.sin(u*3.4),face:{brow:-.3,bh:.8,open:.1,eye:1.15,look:[.6*Math.sin(u*3.4),0]}}));
 S.ov.push(tag('MANA PEMBANDINGNYA?',{bg:'#fff'}));return{cam:[MX+.1,1.6,5.0-.15*u],at:[MX+.1,1.12,.3],fov:49,focus:[MX,0,.5]}}},
// 15. patokan Budi: balok kecil
{at:['why2',-.05],look:'pikiran',run(S){const{u}=S;const P=S.props;const y=u<.45?Math.max(0,2.2-4.9*(u/.45*.67)**2):0;show(P.b5,[MX-.40,y,.1],[0,0,0]);const l=ss(.45,.8,u);S.hrd.pose(stand(MX+.68,.25,PI*.9,{head:[0,-.42*l],lean:.08*l,face:{...CALM,smile:.5,look:[0,-.6*l]},hR:[.30,.10,.26],hL:[.05,-.02,-.27]}));
 S.ov.push(tag('PATOKAN BUDI',{bg:'#3d86c6',c:'#fff'}));return{cam:[MX+.1,1.55,4.9-.1*u],at:[MX+.1,.98,.1],fov:49,focus:[MX,0,0]}}},
// 16. patokan Raka: balok raksasa jatuh
{at:['why2',2.42],look:'pikiran',run(S){const{u}=S;const P=S.props;const T=.55,y=u<T?4.9*(T*T-u*u)*2.6:0;show(P.b5,[MX-1.3,0,1.0],[0,0,0]);show(P.b1,[MX-.3,y,-1.1],[0,0,0]);const im=Math.max(0,1-(u-T)*3)*(u>=T?1:0),l=ss(T-.3,T+.3,u);S.hrd.pose(stand(MX+1.5,.6,-PI*.72,{y:.10*Math.sin(PI*cl((u-T)/.28)),head:[0,.55*l],lean:-.10*l,face:SHOCK,hL:[.18,.45*l,-.42],hR:[.18,.45*l,.42]}));if(u>T&&u<T+.28){}
 S.ov.push(tag('PATOKAN RAKA',{bg:'#e87f1c',c:'#fff'}));return{cam:[MX+.1,.75,8.2],at:[MX-.0,2.05,-.6],fov:52,shake:.06*im,focus:[MX,0,0],sr:7}}},
// 17. angka itu menempel di kepalanya
{at:['why2',4.35],clk:575,run(S){const{u}=S;flat(S.props.fBk,.34,-.08,PI/2);S.hrd.pose(sit(HX,0,PI,{lean:.06,head:[.15*Math.sin(u*2.5),.10],face:{brow:-.4,bh:1,open:.08,eye:1.15,look:[0,.7],smile:-.1},hL:[.42,.235,-.17],hR:[.36,.46,.20],eR:[-.1,-1,.6]}));
 S.ov.push(bubble(['Rp1.000.000.000'],.5,.14,[HX-.05,1.66,0],{think:1,s:.078,c:RED,k:pop(u,.05)*(1+.02*Math.sin(u*9))}));penIn(S,S.hrd,S.hrd.HR.clone().add(V(-.06,.14,.02)));S.props.pen.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),0));
 return{cam:[-1.35+.05*u,1.45,.30],at:[.76,1.30,.0],fov:43,focus:[.4,0,0]}}},
// 18. efek jangkar
{at:['why3',-.08],look:'pikiran',run(S){const{u}=S;const P=S.props;const T=.5,y=u<T?4.9*(T*T-u*u)*2.4:0;show(P.anchor,[MX-.3,y,-.2],[0,.5,0]);P.anchor.scale.setScalar(1.55);P.chain(V(MX-.3,y+2.32,-.2),V(MX-.3,y+5.6,-.2));const im=u>=T?Math.max(0,1-(u-T)*3):0;S.hrd.pose(stand(MX+.85,.3,-PI*.80,{head:[0,.15],face:SHOCK,hL:[.2,.4,-.4],hR:[.2,.4,.4]}));
 S.ov.push(tag('EFEK JANGKAR',{s:.075,y:.15}));return{cam:[MX+.05,1.2,5.9],at:[MX+.05,1.28,0],fov:48,shake:.05*im,focus:[MX,0,0],sr:5}}},
// 19. jangkar menarik angka tawaran ke atas
{at:['why3',1.55],look:'pikiran',run(S){const{u}=S;const P=S.props;const k=ss(.35,1.5,u);show(P.p1,[MX-.75,0,0],[0,0,0]);P.p1.scale.set(1,1.12,1);show(P.p2,[MX+.75,0,0],[0,0,0]);const h=mix(1.12,1.22*1.0,k);P.p2.scale.set(1,mix(1.12,1.22,k),1);const top=mix(1.12,1.22,k);P.chain(V(MX+.75,top,.0),V(MX+.75,5.2,.0));
 S.ov.push(tag('SEMUA TAHU ITU BERCANDA'),(c,W,HH,pr)=>{for(const[n,x]of[['BUDI',-.75],['RAKA',.75]]){const[X,Y]=pr([MX+x,.72,.3]);c.save();c.font=`900 ${W*.058}px Inter`;c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='#0d0806';c.lineWidth=W*.014;c.lineJoin='round';c.strokeText(n,X,Y);c.fillText(n,X,Y);c.restore()}});
 const w=.0;S.hrd.pose(stand(MX+.0,1.25,PI/2,{head:[.25*Math.sin(u*2),.02],face:LAUGH(u),lean:-.04+.02*Math.sin(u*13),hL:[.20,.12,-.10],hR:[.20,.16,.12]}));
 return{cam:[MX,1.6,5.7-.1*u],at:[MX,1.12,0],fov:48,focus:[MX,0,0],sr:4}}},
// 20. asal melucu: gagal
{at:['how',-.1],clk:640,run(S){const{u}=S;S.x[4].pose(sit(RX,0,0,{lean:-.05+.02*Math.sin(u*14),head:[0,.10],face:LAUGH(u),hL:[.30,.45+.05*Math.sin(u*12),-.36],hR:[.24,.16,.10]}));S.hrd.pose(sit(HX,0,PI,{lean:-.04,head:[0,0],face:FLAT,hL:[.20,.26,-.06],hR:[.24,.32,.08],eL:[-.3,-.4,-1],eR:[-.3,-.4,1]}));
 S.ov.push(tag('JANGAN ASAL MELUCU',{bg:'#e5483b',c:'#fff'}));return{cam:[1.95,1.75,2.35],at:[.02,1.02,-.02],fov:50,focus:[0,0,0]}}},
// 21. cek gaji pasaran di ponsel
{at:['how',1.55],clk:540,run(S){const{u}=S;const P=S.props,a=S.raka;P.phoneDraw(1,0);a.pose(sit(-5.86,.45,0,{lean:.10,head:[0,-.34],face:{...CALM,look:[0,-.7]},hL:[.38,.33,-.115],hR:[.38,.33,.115],eL:[-.2,-1,-.4],eR:[-.2,-1,.4]}));hold(a,P.phone,0,.2,{tilt:-.75,flip:1,up:.13});
 S.ov.push(tag('1. CEK GAJI PASARAN'));return{cam:[-3.75-.08*u,1.42,.62],at:[-5.86,1.12,.45],fov:38,focus:[-5.4,0,.4]}}},
// 22. pilih angka di batas atas
{at:['how',2.75],clk:540,run(S){const{u}=S;const P=S.props,a=S.raka;P.phoneDraw(ss(-.1,.6,u),ss(.7,1.35,u));a.h.visible=false;a.pose(sit(-5.86,.45,0,{lean:.10,head:[0,-.34],face:CALM,hL:[.38,.33,-.115],hR:[.38,.33,.115],eL:[-.2,-1,-.4],eR:[-.2,-1,.4]}));hold(a,P.phone,0,.2,{tilt:-.75,flip:1,up:.13});
 S.ov.push(tag(u<.5?'1. CEK GAJI PASARAN':'2. SEBUT BATAS ATASNYA'));const c=P.phone.position;return{cam:[-5.80,1.50,.45],at:[c.x+.0,c.y-.03,c.z],fov:50,focus:[-5.4,0,.4]}}},
// 23. contoh kalimat
{at:['ex',-.1],clk:575,run(S){const{u,t}=S;S.raka.pose(sit(RX,0,0,{lean:.05,hL:[.40,.27,-.10],hR:[.36,.36+.04*Math.sin(u*6),.18],face:talk(u,{brow:.05,smile:.6}),head:[0,.02]}));S.hrd.pose(sit(HX,0,PI,{face:CALM}));
 S.ov.push(tag('CONTOH KALIMAT',{bg:'#46b06a',c:'#fff',y:.09}),bubble(['"Dari riset saya,','posisi ini','Rp6-7 juta, Bu."'],.5,.24,[-.62,1.36,0],{s:.064,k:pop(u,.05)}));return{cam:[1.0,1.45,.42],at:[-.80,1.42,.0],fov:47,focus:[-.4,0,0]}}},
// 24. HRD mengangguk dan mencatat
{at:['ex',1.75],clk:575,run(S){const{u}=S;const n=.10*Math.sin(u*9)*(1-ss(.9,1.2,u));S.raka.pose(sit(RX,0,0,{hL:[.40,.27,-.10],hR:[.40,.27,.12],face:CALM}));const P=V(.33,DESK+.012,-.06+.04*Math.sin(u*8));flat(S.props.fBk,.33,-.06,PI/2);S.hrd.pose(sit(HX,0,PI,{lean:.08,head:[0,-.02+n],face:{brow:-.35,bh:1,open:0,eye:1.05,smile:.9},hL:[.42,.235,-.2],hR:[HX-P.x-.02,.27,-P.z+.03]}));penIn(S,S.hrd,P);
 return{cam:[-1.95,1.58,-.92],at:[.76,1.14,.04],fov:37,focus:[.2,0,0]}}},
// 25. amplop diserahkan: keduanya berdiri
{at:['open',-.1],clk:600,run(S){const{u}=S;const P=S.props;S.office.ch1.visible=false;const k=ss(.75,1.2,u);[[S.budi,-.38,P.eB],[S.raka,.38,P.eR]].forEach(([a,z,e],i)=>{a.pose(stand(-2.2,z,0,{hL:[.36,.26,-.14],hR:[.36,.26,.14],head:[0,mix(.02,-.35,k)],face:i?{...CALM,smile:.8,eye:1.1}:{...CALM,brow:-.3}}));hold(a,e,0,.3,{tilt:-.1})});
 S.ov.push(name('BUDI',[-2.2,2.27,-.38],'#3d86c6'),name('RAKA',[-2.2,2.27,.38],'#e87f1c'));return{cam:[.75,1.7,.0],at:[-2.2,1.36,0],fov:51-1.5*S.k,focus:[-2.0,0,0]}}},
// 26. Budi: 5,6 juta
{at:['open',1.35],clk:600,run(S){const{u}=S;const a=S.budi;S.office.ch1.visible=false;a.pose(stand(-2.2,-.38,0,{hL:[.40,.44,-.205],hR:[.40,.44,.205],head:[0,-.12],face:{brow:-.2,bh:.5,open:0,eye:.95,smile:.5,look:[0,-.5]}}));hold(a,S.props.oB,0,.4,{tilt:-.12});return{cam:[-.25-.08*u,1.72,-.32],at:[-2.2,1.47,-.38],fov:44,focus:[-2.0,0,-.4]}}},
// 27. Raka: 6,1 juta
{at:['open',3.0],clk:600,run(S){const{u}=S;const a=S.raka;S.office.ch1.visible=false;a.pose(stand(-2.2,.38,0,{hL:[.40,.44+.012*Math.sin(u*22),-.205],hR:[.40,.44+.012*Math.sin(u*22),.205],head:[0,-.04],face:{...GRIN,open:.75,eye:1.25,bh:2}}));hold(a,S.props.oR,0,.4,{tilt:-.12});S.budi.pose(stand(-2.2,-.38,0,{head:[.95*ss(.15,.45,u),-.12],lean:.05,face:SHOCK,hL:[.1,.0,-.27],hR:[.32,.2,.2]}));
 return{cam:[-.15-.08*u,1.72,.30],at:[-2.2,1.47,.22],fov:52,focus:[-2.0,0,.2]}}},
// 28. simulasi: mahasiswa jadi perekrut
{at:['proof',-.1],look:'pikiran',run(S){const{u}=S;S.x.forEach((a,i)=>{const r=Math.floor(i/3),c=i%3;const x=MX+(c-1)*1.0+(r%2?.18:-.18),z=1.1-r*1.25;const w=.04*Math.sin(u*8+i*2);const y0=0;a.pose(stand(x,z,PI/2,{head:[0,-.38],lean:.06,face:{...CALM,smile:i%2?.5:0,brow:.2,look:[0,-.6]},hL:[.30,.26,-.12],hR:[.30,.34+w*.4,.05+w],eL:[-.3,-.6,-.7],eR:[-.3,-.6,.7]}));const b=S.props['clip'+i];if(b){b.visible=true;b.position.copy(a.HL).add(V(.12,.035,.05));b.rotation.set(-1.0,0,0)}});
 S.ov.push(tag('SIMULASI: 206 MAHASISWA',{y:.10}));return{cam:[MX+.0,3.3-.15*u,5.9-.15*u],at:[MX,1.02,-.6],fov:40,focus:[MX,0,-1],sr:5}}},
// 29. hasilnya: +9%
{at:['proof',2.95],look:'pikiran',run(S){const{u}=S;const P=S.props;const k=ss(.1,.6,u),k2=ss(.5,1.4,u);const H=1.75;show(P.p1,[MX-.62,0,0],[0,0,0]);P.p1.scale.set(1.25,Math.max(.01,H*k),1);show(P.p2,[MX+.62,0,0],[0,0,0]);P.p2.scale.set(1.25,Math.max(.01,H*(k*(1-k2)*0+Math.min(k,1))*(1+.09*k2)),1);
 S.ov.push((c,W,HH,pr)=>{const T=(s,v,fs,col)=>{const[x,y]=pr(v);c.font=`900 ${W*fs}px Inter`;c.lineWidth=W*fs*.24;c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#0d0806';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};c.save();T('TANPA',[MX-.62,.98,.3],.046,'#fff');T('CANDAAN',[MX-.62,.80,.3],.046,'#fff');T('DENGAN',[MX+.62,.98,.3],.046,'#fff');T('CANDAAN',[MX+.62,.80,.3],.046,'#fff');const q=pop(u,1.35);if(q)T('+9%',[MX+.62,2.22,0],.15*q,'#ffd23f');c.font=`900 ${W*.038}px Inter`;c.textAlign='center';c.fillStyle='rgba(255,255,255,.85)';c.fillText('Sumber: Thorsteinson, 2011 (AS)',W/2,HH*.10);c.fillText('Angka rupiah = ilustrasi',W/2,HH*.128);c.restore()});
 return{cam:[MX,1.5,5.7-.08*u],at:[MX,1.05,0],fov:46,focus:[MX,0,0],sr:4}}},
// 30. kolom kosong milikmu
{at:['take',-.1],clk:640,run(S){const{u}=S;flat(S.props.fN,-.17,0,PI/2+PI+PI);S.props.fN.rotation.z=-PI/2;const p=S.x[3];const T=V(-.25,DESK+.03+.012*Math.sin(u*7),.13);p.h.visible=false;p.pose(sit(RX,0,0,{lean:.16,head:[0,-.4],face:FLAT,hL:[.50,.235,-.27],hR:[T.x-RX-.06,.30,.21]}));penIn(S,p,T);const q=pop(u,1.35)*(1+.06*Math.sin(u*9));if(q)S.ov.push((c,W,HH,pr)=>{const[X,Y]=pr([-.21,DESK,-.03]),fs=W*.17*q;c.save();c.font=`900 ${fs}px Inter`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#d6372c';c.fillText('Rp ... ?',X,Y);c.restore()});
 return{cam:[-.62,1.62-.05*u,0],at:[-.12,DESK,0],fov:44,focus:[0,0,0]}}},
// 31. HRD mengangkat kopi, pelamar berikutnya... Raka mengambil kertasnya
{at:['take',2.75],clk:569,run(S){const{u,t}=S;crowd(S,t,{face:()=>CALM});const k=ss(.5,1.3,u);S.raka.pose(sit(RX,0,0,{lean:.02+.16*Math.sin(PI*k),head:[0,-.3*Math.sin(PI*k)],face:k>.4?{...CALM,smile:1,eye:.85}:CALM,hL:m3([.27,.11,-.10],[.27,.25,-.335],k),hR:m3([.27,.11,.10],[.27,.25,.335],k)}));if(k>.55){hold(S.raka,S.props.poster,0,.66,{tilt:-.06})}
 heroHrd(S,t,ss(.9,1.7,u)*.35,CALM);return{cam:[1.95,1.80,2.35],at:[.02,1.02,-.02],fov:50,focus:[0,0,0]}}},
// 32. "Mau gaji berapa?" -> menyambung ke detik 0
{at:['loop',-.12],clk:569,run(S){const{u,t,d}=S;crowd(S,t,{face:()=>CALM,ex:()=>({lean:.03})});const k=ss(d-.42,d-.02,u);heroRaka(S,t,k,{...GRIN,open:.35*k,eye:1.05});heroHrd(S,t,mix(.35,1,ss(d-.5,d,u)),talk(u));return heroCam(0)}},
];
