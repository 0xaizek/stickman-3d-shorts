// Dunia: satuan meter. +x = naik bukit, y = atas, z = menyamping. Dodge berhenti di x=0.
// Semua hal adalah fungsi murni dari waktu cerita T (detik; T=0 saat korek menyentuh rumput).
import * as THREE from 'three';
const sp=(v,k)=>(Math.sqrt(v*v+k)+v)/2, ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
export {ss};
export const H=(x,z)=>0.33*sp(x+165,300)-54.5-0.27*sp(x-80,60)+.5*sp(-x-255,300)+2.9*ss(70.6,72.2,x)+0.55*sp(-z-48,500)-0.22*sp(z-30,200)
  +(.4*Math.sin(.11*x+.7)*Math.sin(.13*z+.4)+.1*Math.sin(.43*x+.9*z)+1.6*Math.sin(.045*z+1.)*Math.sin(.03*x))*ss(4,22,Math.hypot(x,z))*ss(-150,-110,x);
export const GL_H=`
float sp_(float v,float k){return (sqrt(v*v+k)+v)*.5;}
float H(vec2 p){float x=p.x,z=p.y;return .33*sp_(x+165.,300.)-54.5-.27*sp_(x-80.,60.)+.5*sp_(-x-255.,300.)+2.9*smoothstep(70.6,72.2,x)+.55*sp_(-z-48.,500.)-.22*sp_(z-30.,200.)
+(.4*sin(.11*x+.7)*sin(.13*z+.4)+.1*sin(.43*x+.9*z)+1.6*sin(.045*z+1.)*sin(.03*x))*smoothstep(4.,22.,length(p))*smoothstep(-150.,-110.,x);}`;
// --- keadaan api ---
export const front=T=>T<-42?-1e4:(T<0?-60+3.4*Math.max(T,-31):-60+2.25*T);
export const wob=(z,T)=>2.2*Math.sin(z*.21+1.3)+1.3*Math.sin(z*.53+T*.25)+3*Math.sin(z*.06)-1.7;
export const esc=T=>T<=0?null:{r:1.1-Math.min(1.6,.09*T),u:1.4+1.7*T,w:.45+7*(1-Math.exp(-T/9)),z:0};
export const inEsc=(x,z,T,m=0)=>{const e=esc(T);if(!e)return false;const c=(e.r+e.u)/2,a=(e.u-e.r)/2-m,b=e.w-m;if(a<=0||b<=0)return false;return ((x-c)/a)**2+((z-e.z)/b)**2<1};
export const U={uT:{value:0},uFront:{value:-1e4},uEsc:{value:new THREE.Vector4(0,0,0,0)},uTime:{value:0},uFocus:{value:new THREE.Vector2()},uGreen:{value:0},uWind:{value:1}};
export function setT(T,time){U.uT.value=T;U.uTime.value=time;U.uFront.value=front(T);const e=esc(T);e?U.uEsc.value.set((e.r+e.u)/2,(e.u-e.r)/2,e.w,1):U.uEsc.value.set(0,0,0,0)}
export const GL_BURN=GL_H+`
uniform float uT,uFront,uTime,uGreen,uWind;uniform vec4 uEsc;uniform vec2 uFocus;
float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.3);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*9.1)*.08;}
// >0 = sudah terbakar (meter ke belakang garis api)
float burnD(vec2 p){float w=2.2*sin(p.y*.21+1.3)+1.3*sin(p.y*.53+uT*.25)+3.*sin(p.y*.06)-1.7;float d=uFront+w-p.x;
 if(uEsc.w>.5){vec2 q=vec2((p.x-uEsc.x)/uEsc.y,p.y/uEsc.z);float r=length(q);float e=(1.-r)*min(uEsc.y,uEsc.z);d=max(d,e);}
 return d+(vn(p*2.3)-.5)*.5;}`;
const inject=(m,vs,fs,vh='')=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying float vA;'+GL_BURN+vh).replace('#include <begin_vertex>',vs);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying float vA;'+GL_BURN).replace('#include <color_fragment>',fs)};return m};
export function makeWorld(scene){
 // tanah
 const NX=300,NZ=220,g=new THREE.BufferGeometry(),P=[],I=[];
 const gx=i=>{const u=i/NX*2-1;return -40+u*(70+(u<0?270:150)*u*u)},gz=j=>{const u=j/NZ*2-1;return -25+u*(45+145*u*u)};
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=gx(i),z=gz(j);P.push(x,H(x,z),z)}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;I.push(a,a+NX+1,a+1,a+1,a+NX+1,a+NX+2)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 const tm=inject(new THREE.MeshLambertMaterial(),`vec3 transformed=position;vW=position;vA=0.;`,`
  float n=fbm(vW.xz*.09),n2=fbm(vW.xz*.7),st=vn(vec2(vW.x*3.1+vW.z*.6,vW.z*7.));
  vec3 c=mix(vec3(.62,.40,.10),vec3(.86,.62,.20),smoothstep(.3,.7,n));c=mix(c,vec3(.40,.38,.12),smoothstep(.52,.7,fbm(vW.xz*.035+9.))*.7);
  c*=.72+.42*smoothstep(.25,.75,n2)+.12*step(.6,st);
  c=mix(c,vec3(.36,.27,.19),smoothstep(.62,.8,fbm(vW.xz*.23+4.))*.6);
  c=mix(c,vec3(.45,.36,.25),smoothstep(-158.,-166.,vW.x));
  float b=burnD(vW.xz);float k=smoothstep(-.15,.35,b);
  vec3 ash=mix(vec3(.028,.024,.026),vec3(.17,.155,.15),smoothstep(.45,.75,n2)*.75);
  ash=mix(ash,vec3(.20,.25,.09),uGreen*.75*smoothstep(.38,.7,fbm(vW.xz*1.7)));
  c=mix(c,ash,k);
  float ember=smoothstep(2.4,.1,b)*k*(1.-uGreen)*smoothstep(.5,.68,vn(vW.xz*7.+uTime*.35))*smoothstep(75.,25.,distance(vW,cameraPosition));
  diffuseColor.rgb=c;vec3 emb=vec3(2.6,.55,.06)*ember;`);
 const o=tm.onBeforeCompile;tm.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=emb;\n#include <opaque_fragment>')};
 const ground=new THREE.Mesh(g,tm);ground.receiveShadow=true;ground.frustumCulled=false;scene.add(ground);
 // rumput: selalu dibungkus di sekitar fokus kamera, posisinya tetap di dunia
 const bl=new THREE.BufferGeometry(),bp=[],R=k=>{const s=Math.sin(k*127.1)*43758.5;return s-Math.floor(s)};
 for(let k=0;k<4;k++){const a=k*1.7+.3,cx=Math.cos(a),cz=Math.sin(a),ox=(R(k)-.5)*.16,oz=(R(k+9)-.5)*.16,w=.02,h=.6+.4*R(k+3);const L=[[-w,0],[w,0],[-w*.8,.5*h],[w*.8,.5*h],[0,h]].map(([a,y])=>[ox+a*cx+y*y*.22*cz,y,oz+a*cz-y*y*.22*cx]);for(const f of [[0,1,2],[1,3,2],[2,3,4]])for(const i of f)bp.push(...L[i])}
 bl.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));bl.setAttribute('normal',new THREE.Float32BufferAttribute(bp.map((_,i)=>i%3==1?1:0),3));
 const N=52000,PX=46,PZ=34;const gm=inject(new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),`
   vec2 L_=vec2(${PX}.,${PZ}.);vec2 of_=instanceMatrix[3].xz;vec2 w2=uFocus+mod(of_-uFocus+L_*.5,L_)-L_*.5;float sd=instanceMatrix[3].y;
   float b_=burnD(w2);float len=(.20+.24*fract(sd*7.7))*(.75+.5*vn(w2*.2));len*=mix(1.,.10,smoothstep(-.1,.5,b_));
   vec2 ed=abs(w2-uFocus)/(L_*.5);len*=smoothstep(1.,.86,max(ed.x,ed.y));len*=step(w2.x,70.)*step(-150.,w2.x);
   float a_=sd*50.;vec3 q=position;q.xz=mat2(cos(a_),-sin(a_),sin(a_),cos(a_))*q.xz;q.xz*=1.+.6*len;q.y*=len;
   float gust=sin(uTime*3.+w2.x*.55+sin(w2.y*.4)*2.)*.5+.6;q.x+=uWind*(.10+.16*gust)*position.y*position.y*len*2.;
   vec3 transformed=vec3(w2.x+q.x,H(w2)+q.y-.02,w2.y+q.z);vW=vec3(w2.x,b_,w2.y);vA=position.y;`,`
   vec3 c=mix(vec3(.50,.32,.07),vec3(1.,.80,.33),vA)*(.8+.4*vn(vW.xz*.45));c=mix(c,vec3(.035,.03,.03),smoothstep(-.1,.4,vW.y));c=mix(c,vec3(.30,.38,.13),uGreen*smoothstep(.0,.4,vW.y));diffuseColor.rgb=c;vec3 emb=vec3(1.8,.45,.05)*smoothstep(-.5,.0,vW.y)*smoothstep(.7,.1,vW.y)*vA;`);
 const o2=gm.onBeforeCompile;gm.onBeforeCompile=s=>{o2(s);s.vertexShader=s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(transformed,1.);');s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=emb;\n#include <opaque_fragment>')};
 const gi=new THREE.InstancedMesh(bl,gm,N),M=new THREE.Matrix4();for(let i=0;i<N;i++){M.makeTranslation(R(i+.3)*PX,R(i+.7),R(i+.11)*PZ);gi.setMatrixAt(i,M)}gi.frustumCulled=false;gi.receiveShadow=true;scene.add(gi);
 // pohon pinus
 const trees=new THREE.Group(),cone=new THREE.ConeGeometry(1,1,7),tk=new THREE.CylinderGeometry(.13,.2,1,6);const TP=[];
 for(let i=0;i<1000;i++){const x=i<620?-215+R(i*3.1)*330:-370+R(i*3.1)*122,z=-150+R(i*5.7+2)*250;const near=Math.abs(z)<24&&x>-140;if(near||x<-150&&x>-252||(z>-24&&R(i+77)<.75)||(x>62&&x<80&&z>-30))continue;TP.push([x,z,4+R(i+5)*6])}
 const tmat=inject(new THREE.MeshLambertMaterial({flatShading:true}),`vec4 ip=instanceMatrix*vec4(position,1.);vec3 transformed=position;vW=vec3(instanceMatrix[3].x,ip.y,instanceMatrix[3].z);vA=position.y+.5;`,
  `float b=smoothstep(0.,2.,burnD(vW.xz));vec3 c=mix(vec3(.07,.14,.08),vec3(.17,.29,.13),vA)*(.7+.6*h2(floor(vW.xz*3.)));diffuseColor.rgb=mix(c,vec3(.035,.03,.03),b*.92);`);
 const cm=new THREE.InstancedMesh(cone,tmat,TP.length*3),tr=new THREE.InstancedMesh(tk,new THREE.MeshLambertMaterial({color:0x4a2f1f}),TP.length),q=new THREE.Quaternion(),S=new THREE.Vector3(),V=new THREE.Vector3();
 TP.forEach(([x,z,h],i)=>{const y=H(x,z);for(let k=0;k<3;k++){M.compose(V.set(x,y+h*(.38+k*.22),z),q,S.set(h*(.24-.055*k),h*(.42-.04*k),h*(.24-.055*k)));cm.setMatrixAt(i*3+k,M)}M.compose(V.set(x,y+h*.12,z),q,S.set(1,h*.32,1));tr.setMatrixAt(i,M)});
 cm.frustumCulled=tr.frustumCulled=false;cm.castShadow=true;trees.add(cm,tr);scene.add(trees);
 // tebing batu di puncak, dengan celah di z=3
 const rm=new THREE.MeshLambertMaterial({color:0x9c988c,flatShading:true}),rocks=new THREE.Group();
 for(let i=0;i<64;i++){const z=-46+i*1.55;const gap=z-3;if(Math.abs(gap)<1.15)continue;for(let k=0;k<2;k++){const geo=new THREE.BoxGeometry(2,1.95,1.75,2,2,2),a=geo.attributes.position;for(let v=0;v<a.count;v++){const X=a.getX(v),Y=a.getY(v),Z=a.getZ(v),s=Math.sin(X*31+Y*57+Z*91+i*7+k*13)*.17;a.setXYZ(v,X+s,Y+s*.5,Z+(Math.abs(gap)<2.4?0:s))}geo.computeVertexNormals();const m=new THREE.Mesh(geo,rm);m.position.set(71.3+k*.55+R(i+k)*.4,H(69.8,z)+.75+k*1.65,z);m.castShadow=m.receiveShadow=true;rocks.add(m)}}
 for(const s of [-1,1]){const geo=new THREE.BoxGeometry(3.4,3.9,1.5,4,6,3),a=geo.attributes.position;for(let v=0;v<a.count;v++){const X=a.getX(v),Y=a.getY(v),Z=a.getZ(v),j=Math.sin(X*13+Math.round(Y*3)*7.7+s*3+Z*5);a.setXYZ(v,X+j*.13,Y+Math.sin(X*9+Z*4)*.12,Z+j*.07)}geo.computeVertexNormals();const m=new THREE.Mesh(geo,rm);m.position.set(71.9,H(69.8,3)+1.5,3+s*1.14);m.castShadow=m.receiveShadow=true;rocks.add(m)}
 for(let i=0;i<7;i++){const x=70.45+i*.27,g=new THREE.BoxGeometry(.5,.5,1.2),m=new THREE.Mesh(g,rm);m.position.set(x+.12,H(x,3)-.25,3+.08*(i%2?1:-1));m.rotation.y=.2*(i%2?1:-1);m.receiveShadow=true;rocks.add(m)}
 for(let i=0;i<70;i++){const x=-60+R(i*7)*125,z=(R(i*11)-.5)*70;if(Math.abs(z)<13&&x>-70&&x<66)continue;const r=.3+R(i)*.9,m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,0),rm);m.position.set(x,H(x,z)+r*.2,z);m.rotation.set(i,i*2,0);m.castShadow=true;rocks.add(m)}
 scene.add(rocks);
 // sungai
 const wm=new THREE.ShaderMaterial({uniforms:{...U,fogColor:{value:new THREE.Color()},fd:{value:.003}},vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vP;uniform vec3 fogColor;uniform float fd;${GL_BURN}void main(){float n=vn(vec2(vP.x*.5,vP.z*.12+uTime*.6))+.5*vn(vec2(vP.x*1.3,vP.z*.4+uTime*1.1));vec3 c=mix(vec3(.05,.22,.34),vec3(.20,.50,.62),smoothstep(.5,1.,n));c+=vec3(.9,.8,.6)*smoothstep(1.12,1.2,n);float d=distance(vP,cameraPosition);gl_FragColor=vec4(mix(c,fogColor,1.-exp(-fd*fd*d*d)),1.);}`});
 const wg=new THREE.PlaneGeometry(60,700,1,1);wg.rotateX(-Math.PI/2);wg.translate(-215,H(-190,0)+.55,-60);const water=new THREE.Mesh(wg,wm);scene.add(water);
 // punggung bukit jauh
 const far=[];for(const [d,hh,sd] of [[330,70,1],[430,110,2.2],[560,150,4]]){const fp=[],fi=[];for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,y=hh*(.55+.3*Math.sin(a*3+sd)+.2*Math.sin(a*7+sd*2)+.08*Math.sin(a*19+sd));fp.push(Math.cos(a)*d,-90,Math.sin(a)*d,Math.cos(a)*d,y-20,Math.sin(a)*d);if(i<120)fi.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setIndex(fi);const m=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;scene.add(m);far.push(m)}
 // langit
 const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,cT:{value:new THREE.Color()},cH:{value:new THREE.Color()},cS:{value:new THREE.Color()},uSm:{value:0}},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 cT,cH,cS;uniform float uSm;${GL_BURN}void main(){vec3 n=normalize(d);vec3 c=mix(cH,cT,smoothstep(-.02,.65,n.y));
   vec2 q=vec2(atan(n.z,n.x)*2.4,n.y*5.);float cl=fbm(q*1.3+vec2(uTime*.012,0.));c=mix(c,mix(cH,vec3(1.),.45),smoothstep(.55,.72,cl)*.55*(1.-uSm));
   float sm=smoothstep(.35,-.75,n.x+(fbm(q*2.+vec2(0.,-uTime*.08))-.5)*1.1);vec3 sc=mix(cS,cS*.35,smoothstep(.35,.7,fbm(q*3.+vec2(uTime*.03,-uTime*.12))));c=mix(c,sc,sm*uSm);gl_FragColor=vec4(c,1.);}`}));
 sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 return {ground,gi,trees,rocks,water,far,sky};
}
