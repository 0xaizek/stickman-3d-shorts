import * as THREE from 'three';
import {H,U,GL_BURN,front,wob,esc,inEsc} from './world.js';
const R=k=>{const s=Math.sin(k*91.345+7.1)*43758.5453;return s-Math.floor(s)};
export class Fire{
 constructor(scene){
  const mk=(n,fs,blend,order)=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);
   const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('a',a);g.setAttribute('b',b);
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,uniforms:{...U,uGlow:{value:1},uFog:{value:new THREE.Color()},uFd:{value:.002}},
    vertexShader:`attribute vec4 a,b;varying vec2 v;varying vec4 vb;varying float vd;void main(){v=position.xy+vec2(.5,0.);vb=b;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
     vec3 up=normalize(mix(vec3(0.,1.,0.),u,clamp(abs(viewMatrix[1][2])*1.1-.25,0.,1.)*.85));vec3 p=a.xyz+r*position.x*b.x+up*position.y*a.w+vec3(b.z*position.y*position.y*a.w,0.,0.);vec4 mv=viewMatrix*vec4(p,1.);vd=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec2 v;varying vec4 vb;varying float vd;uniform float uGlow,uFd;uniform vec3 uFog;${GL_BURN}${fs}`});
   const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=order;scene.add(me);return{g,a,b,m,n,me}};
  this.f=mk(900,`void main(){float s=vb.y*37.;float x=(v.x-.5)*2.,y=v.y;float n=fbm(vec2(v.x*2.6+s,y*2.4-uTime*(1.9+.5*fract(s))));float n2=vn(vec2(v.x*7.+s,y*5.-uTime*3.6));
    x+=(n-.5)*1.1*y;float w=(1.-pow(y,1.35))*(.62+.35*sin(min(y*4.,1.57)));float d=w-abs(x)+(n-.52)*1.25*(.25+y)+(n2-.5)*.28*y;float al=smoothstep(.0,.09,d)*smoothstep(0.,.06,y+.03)*smoothstep(0.,.12,.98-y)*smoothstep(1.,.86,abs(v.x-.5)*2.);if(al<.01)discard;
    float h=d*1.25+(1.-y)*.28;vec3 c=mix(vec3(.85,.10,.02),vec3(1.7,.38,.04),smoothstep(.10,.2,h));c=mix(c,vec3(2.3,.95,.12),smoothstep(.36,.44,h));c=mix(c,vec3(2.8,2.0,.75),smoothstep(.66,.76,h));
    float fg=1.-exp(-uFd*uFd*vd*vd);gl_FragColor=vec4(mix(c*uGlow,uFog*1.2,fg*.6),al*vb.w*smoothstep(.9,3.2,vd));}`,THREE.NormalBlending,5);
  this.s=mk(420,`uniform vec3 cS;void main(){vec2 q=v-.5;float r=length(q)*2.;float s=vb.y*53.;float n=fbm(v*2.7+s+vec2(0.,-uTime*.25));float n2=fbm(v*2.7+s+vec2(.12,-uTime*.25+.14));float al=smoothstep(1.,.35,r+(n-.5)*1.1)*vb.w;if(al<.004)discard;
    float lit=clamp((n-n2)*3.+.5,0.,1.);vec3 c=mix(vec3(.085,.055,.05),vec3(.34,.225,.18),lit);c+=vec3(1.3,.36,.06)*vb.z*(1.-v.y)*lit;float fg=1.-exp(-uFd*uFd*vd*vd);gl_FragColor=vec4(mix(c,uFog,fg*.75),al);}`,THREE.NormalBlending,4);
  this.s.m.fragmentShader=this.s.m.fragmentShader.replace('uniform vec3 cS;','');
  this.e=mk(500,`void main(){float r=length(v-.5)*2.;float al=smoothstep(1.,.2,r)*vb.w*smoothstep(.8,2.,vd);gl_FragColor=vec4(vec3(3.,1.1,.2),al);}`,THREE.AdditiveBlending,6);
 }
 // opt: {T,time,cam,near:[x,z], zr:[min,max], big, smoke, embers:[x,y,z,spread], extra:[[x,z,h,w]]}
 update(o){const {T,time}=o;const L=[];const X=front(T),zr=o.zr||[-60,45];const big=o.big||1;
  if(X>-1000){for(let row=0;row<3;row++)for(let i=0;i<150;i++){const z=zr[0]+(zr[1]-zr[0])*(i+.5*(row%2)+.35*R(i+row*200))/150;const x=X+wob(z,T)-row*1.5-.4;if(inEsc(x,z,T,-.3)||(x>69.8))continue;const j=i+row*211;
    const pul=.8+.35*Math.sin(time*(2.2+R(j))+j*2.1);const h=big*(3.1+3.4*R(j*1.7))*pul*(row==0?.62:row==1?1:.85);L.push([x,z,h,h*(.62+.3*R(j+4)),j,o.lean||.55,1])}}
  const e=esc(T);if(e&&!o.noEsc){const c=(e.r+e.u)/2,a=(e.u-e.r)/2,n=Math.min(170,Math.round(14+22*T**.8)),grow=Math.min(1,.35+T*.22);for(let i=0;i<n;i++){const an=i/n*6.2832,ca=Math.cos(an),sa=Math.sin(an);const x=c+a*ca*(.94+.05*R(i)),z=e.z+e.w*sa*(.98+.05*R(i+9));if(x<X+wob(z,T)-1||x>69.5)continue;const pul=.8+.3*Math.sin(time*(3+2*R(i))+i*1.9);const h=grow*(.55+.95*Math.max(0,ca)+.45*Math.abs(sa)+.4*R(i+3))*pul*(e.w>9?1.15:1);if(ca<-.55&&T>10)continue;L.push([x,z,h,h*.75+.12,i+700,.35,1])}}
  for(const q of o.extra||[])L.push([q[0],q[1],q[2],q[3]||q[2]*.6,q[4]||5,q[5]??.15,1,q[6]]);
  const C=o.cam;const key=p=>-((p[0]-C.x)**2+(p[1]-C.z)**2);L.sort((p,q)=>key(p)-key(q));
  const put=(k,arr,fn)=>{let n=0;for(const p of arr){if(n>=k.n)break;fn(p,n);n++}k.g.instanceCount=n;k.a.needsUpdate=k.b.needsUpdate=true};
  put(this.f,L.slice(-900),(p,n)=>{this.f.a.setXYZW(n,p[0],(p[7]??H(p[0],p[1]))-.06*Math.min(1,p[2]),p[1],p[2]);this.f.b.setXYZW(n,p[3],R(p[4]),p[5],p[6])});
  // asap
  const S=[];const sm=o.smoke??1;if(X>-1000&&sm>0){for(let i=0;i<230;i++){const life=((time*.13+R(i))%1),z=zr[0]-15+(zr[1]-zr[0]+20)*R(i*3.3);const x=X+wob(z,T)-3-9*R(i+6)+life*16;const y=2.5+life*26;S.push([x,z,H(x,z)+y,6+13*life,i,.9*(1-life)**2,sm*.75*Math.min(1,life*6)*(1-life)])}}
  if(e&&sm>0)for(let i=0;i<60;i++){const life=((time*.3+R(i+400))%1),an=R(i+500)*6.28,q=Math.sqrt(R(i+600));const x=(e.r+e.u)/2+(e.u-e.r)/2*q*Math.cos(an)+life*2.5,z=e.w*q*Math.sin(an);if(o.noEscSmoke)break;S.push([x,z,H(x,z)+.1+life*3.2,(.7+2*life)*Math.min(1.6,.4+e.w*.25),i+300,.12,.34*sm*Math.min(1,life*5)*(1-life)])}
  for(const q of o.puffs||[])S.push(q);S.sort((p,q)=>key(p)-key(q));
  put(this.s,S,(p,n)=>{this.s.a.setXYZW(n,p[0],p[2]-p[3]*.4,p[1],p[3]);this.s.b.setXYZW(n,p[3]*1.1,R(p[4]),p[5]*.0,p[6]);this.s.b.setZ(n,0)});
  // bara beterbangan
  const E=[];const em=o.embers;if(em)for(let i=0;i<(em[4]||160);i++){const l=((time*(.35+.4*R(i))+R(i+50))%1),sp=em[3];const x=em[0]+(R(i+1)-.6)*sp+l*sp*.7,z=em[2]+(R(i+2)-.5)*sp,y=em[1]+l*sp*.5+Math.sin(time*3+i)*.25;E.push([x,z,y,(.025+.05*R(i+7))*(em[5]||1),i,0,(1-l)*Math.min(1,l*8)])}
  put(this.e,E,(p,n)=>{this.e.a.setXYZW(n,p[0],p[2],p[1],p[3]);this.e.b.setXYZW(n,p[3],0,0,p[6])});
 }
}
