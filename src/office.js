// Kantor: ruang wawancara, ruang tunggu di balik kaca, dan "ruang pikiran". Satuan meter, lantai y=0.
// Meja di x -0.40..0.40 (tinggi 0.76). Pelamar duduk di x=-0.80 menghadap +x, HRD di x=0.80 menghadap -x.
// Kaca di x=-3, ruang tunggu x -6.6..-3. Ruang pikiran berpusat di x=100.
import * as THREE from 'three';
import {mesh,toon} from './actor.js';
export const DESK=.76,SEAT=.43,MX=100;
const B=(w,h,d,c,x,y,z,out=true)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),toon(c),out);m.position.set(x,y,z);return m};
const C=(r1,r2,h,c,x,y,z,out=true,n=20)=>{const m=mesh(new THREE.CylinderGeometry(r1,r2,h,n),toon(c),out);m.position.set(x,y,z);return m};
export const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export const F=(g,px,s,x,y,col='#1b1512',al='left',mw)=>{g.font=`900 ${px}px Inter`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,mw)};
// lembar kertas bergambar; muka depan menghadap +z lokal
export function sheet(w,h,f,o={}){const g=new THREE.Group(),R=o.res||900;const t=tex(R,Math.round(R*h/w),f);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:o.dim||0xe9e6df}));m.position.z=.0045;const b=mesh(new THREE.BoxGeometry(w,h,.006),toon(o.back||0xf3efe4));g.add(b,m);g.tex=t;return g}
export function chair(c=0x2f3b4c){const g=new THREE.Group();g.add(B(.48,.07,.48,c,0,SEAT-.035,0),B(.06,.5,.44,c,-.25,.74,0),B(.04,.3,.06,0x222831,-.25,.5,0,false),C(.03,.03,.3,0x222831,0,.24,0,false));for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;const l=B(.30,.035,.05,0x222831,Math.cos(a)*.15,.06,Math.sin(a)*.15,false);l.rotation.y=-a;g.add(l)}return g}
export function makeOffice(scene){const O={};const room=O.room=new THREE.Group();scene.add(room);
 const wallM=(c)=>new THREE.MeshToonMaterial({color:c,side:THREE.FrontSide});
 const carpet=tex(512,512,(g,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#5d7487':'#566c7f';g.fillRect(i*128,j*128,128,128)}});carpet.wrapS=carpet.wrapT=THREE.RepeatWrapping;carpet.repeat.set(4,4);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(14,8),new THREE.MeshToonMaterial({map:carpet}));fl.rotation.x=-Math.PI/2;fl.position.set(-2,0,0);fl.receiveShadow=true;room.add(fl);
 const wall=(w,h,c,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),wallM(c));m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;room.add(m);return m};
 // dinding samping
 wall(6,3,0xe9d9bd,0,1.5,-2.5,0);wall(6,3,0xe9d9bd,0,1.5,2.5,Math.PI);
 wall(3.8,3,0xcfe0d6,-4.8,1.5,-2.5,0);wall(3.8,3,0xcfe0d6,-4.8,1.5,2.5,Math.PI);wall(5,3,0xbfd6ca,-6.7,1.5,0,Math.PI/2);
 const ce=new THREE.Mesh(new THREE.PlaneGeometry(14,8),wallM(0xf4efe4));ce.rotation.x=Math.PI/2;ce.position.set(-2,3,0);room.add(ce);
 for(const x of[-4.8,0])for(const z of[-1.1,1.1]){const l=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.4),new THREE.MeshBasicMaterial({color:0xfffbea}));l.rotation.x=Math.PI/2;l.position.set(x,2.99,z);room.add(l)}
 // jendela kota di belakang HRD
 const sky=tex(1024,614,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#7cc3ec');q.addColorStop(1,'#fbe6bd');g.fillStyle=q;g.fillRect(0,0,w,h);const r=k=>{const s=Math.sin(k*12.9898)*43758.5453;return s-Math.floor(s)};for(const[L,c]of[[0,'#a9c4d3'],[1,'#7f9fb6']])for(let i=0;i<16;i++){const bw=50+r(i+L*40)*50,bh=(.25+.45*r(i*3+L*9+1))*h*(L?.8:1.05),x=i*68-20;g.fillStyle=c;g.fillRect(x,h-bh,bw,bh);g.fillStyle=L?'#cfe2ea':'#c3d8e2';for(let a=0;a<bh/26-1;a++)for(let b=0;b<bw/18-1;b++)if(r(a*7+b*3+i)>.4)g.fillRect(x+6+b*18,h-bh+8+a*26,9,13)}});
 const wn=new THREE.Mesh(new THREE.PlaneGeometry(5,3),new THREE.MeshBasicMaterial({map:sky}));wn.position.set(3.1,1.5,0);wn.rotation.y=-Math.PI/2;room.add(wn);
 for(const z of[-2.5,-1.25,0,1.25,2.5])room.add(B(.08,3,.07,0xf7f3ea,3.02,1.5,z,false));room.add(B(.1,.08,5,0xf7f3ea,3.02,.75,0,false),B(.1,.08,5,0xf7f3ea,3.02,2.96,0,false),B(.12,.72,5,0xd8c39e,3.04,.36,0,false));
 // partisi kaca
 const fr=0x3c4a57;for(const z of[-2.5,-1.0,.5,1.5,2.5])room.add(B(.06,3,.05,fr,-3,1.5,z,false));for(const y of[.06,2.35,2.97])room.add(B(.06,.06,5,fr,-3,y,0,false));
 const gl=O.glass=new THREE.Mesh(new THREE.PlaneGeometry(5,2.9),new THREE.MeshBasicMaterial({color:0xdff4ff,transparent:true,opacity:.05,side:THREE.DoubleSide,depthWrite:false}));gl.position.set(-3,1.5,0);gl.rotation.y=Math.PI/2;room.add(gl);
 // meja
 const desk=O.desk=new THREE.Group();desk.add(B(.8,.05,1.7,0xc98a4b,0,DESK-.025,0),B(.05,.7,1.5,0xa86e38,.18,.36,0),B(.7,.7,.05,0xa86e38,0,.36,-.78),B(.7,.7,.05,0xa86e38,0,.36,.78));room.add(desk);
 const plate=sheet(.24,.07,(g,w,h)=>{g.fillStyle='#24415e';g.fillRect(0,0,w,h);F(g,h*.62,'HRD',w/2,h*.54,'#fff','center')},{res:400,back:0x24415e});plate.position.set(-.30,DESK+.045,.62);plate.rotation.y=-Math.PI/2;room.add(plate);
 const lap=O.laptop=new THREE.Group();lap.add(B(.24,.018,.34,0xaeb7c0,0,DESK+.012,0),(()=>{const m=B(.012,.23,.34,0xaeb7c0,-.16,DESK+.12,0);m.rotation.z=.22;return m})());lap.position.set(.16,0,-.60);room.add(lap);
 O.ch1=chair(0x2f6d77);O.ch1.position.set(-.80,0,0);O.ch2=chair(0x2b2f3a);O.ch2.rotation.y=Math.PI;O.ch2.position.set(.80,0,0);room.add(O.ch1,O.ch2);
 // hiasan: rak, tanaman, jam, papan
 const sh=new THREE.Group();sh.add(B(1.3,1.5,.34,0x8c5a30,0,.75,0));for(let j=0;j<3;j++){const p=B(1.18,.4,.02,0x5e3a1d,0,.28+j*.47,.165,false);sh.add(p);for(let i=0;i<9;i++)if((i*7+j*3)%5){const c=[0xd8573f,0x3f7f8c,0xe5b43c,0x5d7d4a,0xeee3cc][(i+j*2)%5];sh.add(B(.085,.30+.06*((i*3+j)%2),.08,c,-.5+i*.125,.25+j*.47,.20,false))}}sh.position.set(1.7,0,-2.3);room.add(sh);
 const plant=(x,z,s=1)=>{const g=new THREE.Group();g.add(C(.17,.13,.32,0xd9673f,0,.16,0));for(let i=0;i<9;i++){const a=i*2.4,l=mesh(new THREE.SphereGeometry(1,10,8),toon(i%2?0x3f8a4e:0x57a55c));l.scale.set(.08,.34,.03);l.position.set(Math.cos(a)*.15,.62+.05*(i%3),Math.sin(a)*.15);l.rotation.set(Math.sin(a)*.6,-a,-Math.cos(a)*.6);g.add(l)}g.position.set(x,0,z);g.scale.setScalar(s);room.add(g)};plant(-2.55,-2.05,1.2);plant(2.5,2.0,1.3);plant(-6.3,2.05,1.3);
 const ck=O.clock=new THREE.Group();const face=mesh(new THREE.CylinderGeometry(.23,.23,.04,32),toon(0xfdfaf0));face.rotation.x=Math.PI/2;ck.add(face);for(let i=0;i<12;i++){const a=i*Math.PI/6;const t=B(.014,.045,.01,0x1b1512,Math.sin(a)*.18,Math.cos(a)*.18,.024,false);t.rotation.z=-a;ck.add(t)}O.hh=new THREE.Group();O.hh.add(B(.022,.11,.01,0x1b1512,0,.045,.03,false));O.mh=new THREE.Group();O.mh.add(B(.014,.17,.01,0xc8372d,0,.075,.036,false));ck.add(O.hh,O.mh);ck.position.set(-.2,2.15,-2.46);room.add(ck);
 O.setClock=m=>{O.mh.rotation.z=-m/60*2*Math.PI;O.hh.rotation.z=-m/720*2*Math.PI};
 const pos=sheet(.8,1.05,(g,w,h)=>{g.fillStyle='#e8573f';g.fillRect(0,0,w,h);g.fillStyle='#ffd45c';g.beginPath();g.arc(w/2,h*.40,w*.27,0,7);g.fill();F(g,w*.13,'KERJA',w/2,h*.77,'#fff','center');F(g,w*.13,'CERDAS',w/2,h*.88,'#fff','center')},{back:0x33261c,res:500});pos.position.set(-1.7,1.65,-2.47);room.add(pos);
 // ruang tunggu
 O.wch=[-1.65,-.95,-.25,.45,1.15].map(z=>{const c=chair(0xe08a3c);c.position.set(-5.9,0,z);room.add(c);return c});
 const sg=sheet(1.7,.34,(g,w,h)=>{g.fillStyle='#24415e';g.fillRect(0,0,w,h);F(g,h*.55,'RUANG TUNGGU',w/2,h*.54,'#fff','center')},{back:0x24415e});sg.position.set(-6.66,2.35,-.25);sg.rotation.y=Math.PI/2;room.add(sg);
 // ruang pikiran
 const mind=O.mind=new THREE.Group();scene.add(mind);const mg=new THREE.Mesh(new THREE.CircleGeometry(60,48),new THREE.MeshToonMaterial({color:0x4a4f9c}));mg.rotation.x=-Math.PI/2;mg.position.x=MX;mg.receiveShadow=true;mind.add(mg);
 for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.RingGeometry(2.2+i*2.6,2.26+i*2.6,64),new THREE.MeshBasicMaterial({color:0x6a70c8,transparent:true,opacity:.5}));r.rotation.x=-Math.PI/2;r.position.set(MX,.004,0);mind.add(r)}
 return O}
// jangkar: titik terbawah y=0, tinggi 1.5
export function anchor(){const g=new THREE.Group(),c=0x5b6b80;g.add(C(.06,.07,1.15,c,0,.68,0));const r=mesh(new THREE.TorusGeometry(.13,.035,10,22),toon(c));r.position.y=1.38;g.add(r);const s=C(.045,.045,.7,c,0,1.12,0);s.rotation.x=Math.PI/2;g.add(s);const a=mesh(new THREE.TorusGeometry(.52,.065,10,26,Math.PI*.86),toon(c));a.rotation.set(0,Math.PI/2,0);a.geometry.rotateZ(Math.PI*1.07);a.position.y=.585;g.add(a);for(const k of[-1,1]){const f=mesh(new THREE.ConeGeometry(.13,.26,4),toon(c));f.position.set(0,.60,k*.52);f.rotation.x=k*-.25;g.add(f)}return g}
