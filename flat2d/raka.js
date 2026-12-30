// Gaya 2D bersih: bentuk datar bertepi tajam, 2-3 nada warna, garis tipis meruncing. Frame = fungsi murni dari waktu.
const W=720,H=1280,S=1.5,cv=document.getElementById('c'),PI=Math.PI;let K=cv.getContext('2d');
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647},mix=(a,b,k)=>a+(b-a)*k,cl=v=>Math.min(1,Math.max(0,v)),ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
const P=d=>new Path2D(d),fill=(d,c)=>{K.fillStyle=c;K.fill(typeof d=='string'?P(d):d)},inside=(d,f)=>{K.save();K.clip(typeof d=='string'?P(d):d);f();K.restore()};
const at=(x,y,r,f,sx=1,sy=1)=>{K.save();K.translate(x,y);K.rotate(r);K.scale(sx,sy);f();K.restore()};
const alpha=(a,f)=>{K.save();K.globalAlpha*=a;f();K.restore()};
// helai: bentuk bezier yang meruncing di kedua ujung (w=tebal tengah, k=posisi perut)
function lock(p,w,c,base=0){const [a,b,d,e]=p,n=30,L=[],R=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t,q=j=>u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*d[j]+t*t*t*e[j],g=j=>3*u*u*(b[j]-a[j])+6*u*t*(d[j]-b[j])+3*t*t*(e[j]-d[j]);const dx=g(0),dy=g(1),l=Math.hypot(dx,dy)||1,h=w/2*(base?Math.pow(1-t,.75):Math.pow(Math.sin(PI*t),.8));L.push([q(0)-dy/l*h,q(1)+dx/l*h]);R.unshift([q(0)+dy/l*h,q(1)-dx/l*h])}K.fillStyle=c;K.beginPath();[...L,...R].forEach((q,i)=>i?K.lineTo(...q):K.moveTo(...q));K.closePath();K.fill()}
const line=(x0,y0,x1,y1,x2,y2,w,c)=>lock([[x0,y0],[mix(x0,x1,.67),mix(y0,y1,.67)],[mix(x2,x1,.67),mix(y2,y1,.67)],[x2,y2]],w,c);
const C={skin:'#f4a872',lit:'#fbbd8a',sh:'#de8350',dk:'#b85c34',hair:'#2e1b16',h2:'#50342a',h3:'#75503f',h4:'#9a7058',sw:'#c1512b',sw2:'#9d3b1f',sw3:'#d4683d',teal:'#1f4c52',cream:'#f1e9d6',cr2:'#d3cbb4',ink:'#1d1615'};
// sapuan kuas kering: banyak bulu kuas sejajar dengan ujung tidak rata
function brush(x,y,L,B,a,c,al,seed){const r=rnd(seed);at(x,y,a,()=>{K.fillStyle=c;const n=Math.round(B/1.7);for(let i=0;i<n;i++){const v=(i/n-.5)*B,e=1-Math.pow(Math.abs(v)/B*2,3)*.4;K.globalAlpha=al*(.25+.75*r());let u=-L/2*e-r()*L*.09;const end=L/2*e+r()*L*.12;while(u<end){const l=L*(.15+.6*r());K.fillRect(u,v+(r()-.5),Math.min(l,end-u),.7+1.5*r());u+=l+(r()<.6?r()*L*.09:0)}}K.globalAlpha=1})}
// gumpalan rambut ikal: badan, dua pita terang, garis helai sejajar, helai lepas di ujung
function clump(p,w,seed,o={}){const r=rnd(seed*97+13),n=34,Q=[],g=i=>p[Math.min(p.length-1,Math.max(0,i))];for(let i=0;i<=n;i++){const u=i/n*(p.length-1),j=Math.min(p.length-2,u|0),t=u-j,a=g(j-1),b=g(j),c=g(j+1),d=g(j+2);Q.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}
 const N=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]}),s=o.flip?-1:1,wd=t=>w*Math.pow(Math.sin(PI*Math.min(1,.2+.8*t)),.75)*(1-.12*t),pt=(i,k,e=0)=>{const h=wd(i/n)*k+e;return[Q[i][0]+N[i][0]*h*s,Q[i][1]+N[i][1]*h*s]};
 const rib=(a,b,i0,i1,c,al=1)=>{const L=[],R=[];for(let i=i0;i<=i1;i++){const v=Math.sin(PI*(i-i0)/(i1-i0)),m=(a+b)/2,h=(b-a)/2*(i0==0&&i1==n?1:Math.pow(v,.7));L.push(pt(i,m-h));R.unshift(pt(i,m+h))}K.globalAlpha=al;K.fillStyle=c;K.beginPath();[...L,...R].forEach((q,i)=>i?K.lineTo(...q):K.moveTo(...q));K.closePath();K.fill();K.globalAlpha=1};
 const T=o.back?['#24140f','#3b251d','#50342a','#64463a']:[C.hair,C.h2,C.h3,C.h4];
 const strand=(k0,i0,i1,sp,wt,c)=>{const L=[],R=[];for(let i=i0;i<=i1;i++){const v=(i-i0)/(i1-i0),q=pt(i,k0,sp*v*v),h=wt/2*Math.pow(Math.sin(PI*(.08+.92*v)),.6);L.push([q[0]+N[i][0]*h,q[1]+N[i][1]*h]);R.unshift([q[0]-N[i][0]*h,q[1]-N[i][1]*h])}K.fillStyle=c;K.beginPath();[...L,...R].forEach((q,i)=>i?K.lineTo(...q):K.moveTo(...q));K.fill()};
 for(let i=0;i<(o.fly??4);i++){const sd=i%2?-1:1;strand(sd*(.3+.2*r()),4+r()*8|0,n,sd*(3+w*.17*r()),2+1.8*r(),T[r()<.6?0:1])}
 rib(-.5,.5,0,n,T[0]);rib(-.44,.2,1,n-1,T[1]);rib(-.38,-.02,3,n-7,T[2],.9);rib(-.3,-.16,6,n-13,T[3],.55);
 for(let i=0;i<7;i++){const k=-.45+.9*r(),a=r()*10|0;strand(k,a,Math.min(n,a+14+r()*14|0),(r()-.5)*5,1+1.3*r(),k<.1?(r()<.65?T[0]:T[3]):(r()<.7?T[1]:T[2]))}}
const layer=()=>{const c=document.createElement('canvas');c.width=W*S;c.height=H*S;c.getContext('2d').scale(S,S);return c},on=(c,f)=>{const o=K;K=c.getContext('2d');f();K=o};
const BG=layer(),DK=layer(),GR=layer(),tmp=layer();
on(BG,()=>{K.fillStyle='#d8d2ba';K.fillRect(-9,-9,W+20,H+20);
 fill('M0 0H720V112L0 126Z','#c2b092');fill('M0 0H300L250 60L0 74Z','#b9a585');line(330,52,520,46,720,58,7,'#ab9674');line(20,96,160,90,330,94,4,'#ab9674');
 for(const[x,y,w]of[[258,196,58],[322,197,40],[270,262,44],[18,176,60],[88,177,34]])fill(`M${x} ${y}l${w} -3l2 26l${-w} 3Z`,'#cbbf9f');
 for(const[x,y,L,B,a,c,al,sd]of[[330,300,300,120,.1,'#e9e4d0',.55,3],[300,560,260,150,-.5,'#c5bda1',.4,5],[250,860,420,140,.05,'#e6e0ca',.5,7],[640,880,300,130,-.2,'#c5bda1',.4,9],[110,760,330,90,.15,'#c9c1a6',.45,11],[330,430,190,90,1.2,'#e9e4d0',.45,13],[200,50,520,70,.03,'#d3c4a6',.4,15],[560,86,360,40,-.02,'#a8926e',.35,17]])brush(x,y,L,B,a,c,al,sd);
 // jendela
 fill('M452 172L720 164V760L452 752Z','#e9e3cf');fill('M474 194L590 190V732L474 730Z','#a9c4c0');fill('M606 190L720 186V736L606 733Z','#a9c4c0');
 for(const d of['M474 470h40v-70h36v110h40V732L474 730Z','M606 440h34v-60h44v90h36V736L606 733Z'])fill(d,'#93b3b1');fill('M474 560h60v-40h56V732L474 730Z','#83a6a5');fill('M606 540h70v60h44V736L606 733Z','#83a6a5');
 alpha(.35,()=>{fill('M474 380L590 230V290L474 450Z','#dfe9df');fill('M606 400L720 250V282L606 440Z','#dfe9df')});
 inside('M474 194L590 190V732L474 730ZM606 190L720 186V736L606 733Z',()=>{brush(540,300,300,150,-.7,'#cfe0d8',.4,21);brush(660,420,320,120,-.8,'#c3d8d1',.35,23);brush(560,640,300,120,.1,'#6f9594',.4,25)});
 line(452,753,590,757,720,762,7,'#b8ab8b');line(449,172,447,460,452,752,3,'#b8ab8b');
 // papan
 fill('M-10 214L214 208L218 640L-10 646Z','#e3dcc5');fill('M-10 230L198 225L201 622L-10 628Z','#9dbab5');fill('M-10 480L201 400V622L-10 628Z','#91b0ac');
 inside('M-10 230L198 225L201 622L-10 628Z',()=>{brush(90,320,260,140,.5,'#b9cfc8',.45,31);brush(110,540,280,120,-.3,'#7fa19d',.4,33)});
 for(const[x,y,r,w,h]of[[18,262,-.03,84,112],[116,276,.04,66,88],[26,412,.03,76,96],[122,404,-.04,66,104]])at(x,y,r,()=>{fill(`M4 5h${w}v${h}h${-w}Z`,'#7d9c98');fill(`M0 0h${w}v${h}h${-w}Z`,'#efe8d4');for(let i=0;i<4;i++)line(10,20+i*15,w/2,18+i*15,w-12-(i*9)%20,20+i*15,2.6,'#b8ab8b');K.fillStyle='#c1512b';K.beginPath();K.arc(w/2,7,4,0,7);K.fill()});
 line(214,208,220,420,218,640,3,'#b8ab8b')});
on(DK,()=>{fill('M-10 1034L730 1028V1300H-10Z','#3f7a7c');fill('M-10 1034L730 1028V1046L-10 1052Z','#6da3a0');fill('M-10 1180L300 1110L730 1140V1300H-10Z','#336a6d');fill('M-10 1052L240 1050L120 1110L-10 1130Z','#4a8687');
 brush(330,1130,620,90,-.04,'#5b9695',.35,41);brush(300,1240,640,80,.02,'#27575b',.4,43);
 // map/buku
 fill('M500 1180L730 1160V1210L508 1226Z','#8f3a20');fill('M510 1188L730 1169V1200L514 1217Z','#eadfc4');fill('M500 1180L730 1160V1168L503 1188Z','#c1512b');line(520,1204,620,1194,730,1185,2,'#b8ab8b');fill('M536 1146L730 1126V1158L540 1176Z','#d99a26');fill('M546 1154L730 1135V1152L550 1169Z','#eadfc4');fill('M536 1146L730 1126V1133L538 1153Z','#efb440');
 // cangkir
 K.strokeStyle='#d3cbb4';K.lineWidth=11;K.beginPath();K.ellipse(142,1128,21,26,0,-1.5,1.7);K.stroke();const m='M46 1082H138L132 1184C130 1196 54 1196 52 1184Z';fill('M40 1192h130l-20 10h-104Z','#2a5a5d');fill(m,'#f1e9d6');inside(m,()=>{fill('M108 1070H150V1200H98Z','#d3cbb4');fill('M40 1122H150V1146H40Z','#c1512b');fill('M106 1122H150V1146H104Z','#9d3b1f')});K.fillStyle='#d3cbb4';K.beginPath();K.ellipse(92,1083,46,8,0,0,7);K.fill();K.fillStyle='#4a2a1c';K.beginPath();K.ellipse(92,1085,40,6,0,0,7);K.fill()});
{const g=GR.getContext('2d'),im=g.createImageData(W*S,H*S),r=rnd(77);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=128+(r()-.5)*26;im.data[i+3]=255}g.putImageData(im,0,0)}
// ---------- badan ----------
function torso(b){fill('M214 690C214 660 232 646 260 644H478C508 646 524 660 526 690L540 1060H200Z','#6b7f78');fill('M440 644H478C508 646 524 660 526 690L540 1060H470Z','#586b65');at(0,b,0,()=>{
 // leher
 const n='M312 560L314 672C330 716 392 716 410 672L408 540Z';fill(n,C.skin);inside(n,()=>fill('M300 560H420V604C400 652 360 684 316 672Z','#cc7242'));
 const t='M306 684C262 702 212 712 192 744C170 790 164 900 166 1070H560C560 900 554 790 532 742C512 712 460 702 418 684C400 742 326 742 306 684Z';fill(t,C.sw);
 inside(t,()=>{fill('M470 690L560 700V1080H430C462 980 486 860 470 690Z',C.sw2);fill('M210 1000C260 950 250 860 232 800C262 860 292 930 262 1070H200Z',C.sw2);fill('M250 716C290 760 300 790 296 840C270 800 240 770 214 760Z',C.sw3);brush(300,860,330,170,1.4,C.sw3,.28,51);brush(480,880,300,90,1.5,'#7f2d17',.25,53);
 fill('M244 742C276 770 292 810 290 860C262 820 236 800 206 792Z',C.sw3);for(const d of['M330 800C318 860 322 940 344 1040C300 960 300 870 330 800Z','M436 784C450 850 440 930 404 1010C420 930 424 860 436 784Z','M206 830C240 870 262 920 266 1000C236 950 214 910 196 890Z'])fill(d,C.sw2);
 for(const q of[[262,730,282,770,284,826],[300,790,304,860,292,930],[396,800,400,870,384,950],[470,740,456,800,462,880],[486,760,474,830,478,900]])line(...q,2.2,'#6e2512');for(let i=0;i<9;i++)line(318+i*11,748-Math.abs(i-4)*7+12,320+i*10.6,756-Math.abs(i-4)*7+12,322+i*10,766-Math.abs(i-4)*7+12,2,C.sw2)});
 fill('M308 672L362 752L416 672C400 716 330 716 308 672Z','#b9b098');
 fill('M294 676C300 748 340 776 362 778C386 776 424 748 430 676L414 672C408 726 384 752 362 754C338 752 316 726 310 672Z',C.sw2);
 fill('M310 662L278 690L304 758L358 730Z',C.cream);fill('M412 660L446 690L420 756L362 730Z',C.cr2);fill('M310 662L304 684L352 728L358 730Z',C.cr2);line(278,690,292,730,304,758,2.6,C.ink);line(304,758,330,748,358,730,2.4,C.ink);line(420,756,392,748,362,730,2.4,C.ink);
 // tali kartu nama
 })}
const mirror=(s,f)=>at(s<0?0:724,0,0,f,s<0?1:-1);
function upper(s,b){mirror(s,()=>at(0,b,0,()=>{const c=s<0?C.sw:C.sw2,d=s<0?C.sw2:'#7f2d17';const p='M222 716C178 722 156 768 140 836C124 900 98 930 95 976C94 1010 110 1044 134 1070H196C204 990 226 930 232 850Z';fill(p,c);inside(p,()=>{fill('M232 830C210 900 176 930 150 990C190 960 214 940 240 930Z',d);if(s<0)fill('M206 722C176 746 162 800 150 846C176 806 196 780 224 764Z',C.sw3)});for(const q of[[226,790,226,880,196,1040],[190,760,164,820,152,900],[176,770,150,830,136,900],[214,850,190,910,150,960]])line(...q,2.4,s<0?'#6e2512':'#5c1d0e')}))}
function fore(s,y){mirror(s,()=>at(0,y,0,()=>{const c=s<0?C.sw:C.sw2,d=s<0?C.sw2:'#7f2d17';const p='M84 84C80 44 96 8 118 -4L186 4C196 40 190 100 172 170H96C88 140 86 110 84 84Z';fill(p,c);inside(p,()=>{fill('M80 60C110 70 140 50 190 58V180H80Z',d);fill('M112 6C120 30 150 34 190 26V44C150 48 122 40 108 20Z',d)});
 fill('M112 2C108 -14 112 -26 120 -32L186 -28V14C160 18 130 14 112 2Z',s<0?C.cream:C.cr2);fill('M112 2C130 6 160 4 186 0V14C160 18 130 14 112 2Z',s<0?C.cr2:'#b9b098');
 // telapak di belakang kertas
 const h='M124 -30C114 -58 122 -88 142 -100C158 -108 176 -106 190 -100V-26Z';fill(h,s<0?C.skin:C.sh);inside(h,()=>fill('M110 -40C140 -36 150 -60 148 -92L200 -92V-20H110Z',s<0?C.sh:C.dk))}))}
function thumb(s,y){mirror(s,()=>at(0,y,0,()=>{const p='M138 -98C150 -104 172 -98 196 -90C210 -86 212 -70 198 -67C180 -64 164 -66 152 -58C146 -54 138 -52 134 -58Z';alpha(.25,()=>at(3,6,0,()=>fill('M160 -92C172 -96 184 -94 196 -90C210 -86 212 -70 198 -67C180 -64 170 -66 160 -62Z',C.ink)));fill(p,s<0?C.skin:'#e59460');inside(p,()=>fill('M134 -58C150 -76 176 -74 214 -74V-50H130Z',s<0?C.sh:C.dk));fill('M190 -90C202 -88 206 -80 200 -76C194 -75 188 -76 186 -79Z','#fcd2ab')}))}
// ---------- kepala, menoleh sedikit ke kanan gambar ----------
function head(o){at(360,610+o.dy,o.rot,()=>{K.translate(-360,-610);const u=o.turn*6,sw=(p,i)=>p.map((q,k)=>[q[0]+2.6*Math.sin(o.t*2.4+i*1.3)*k*.45,q[1]+2*Math.sin(o.t*2.1+i*2.1)*k*.4]),cl2=(p,w,i,op)=>clump(sw(p,i),w,i,op);
 // rambut belakang
 fill('M230 330C226 246 290 190 360 188C436 188 500 246 494 330L484 440C470 460 474 420 462 400H262C250 420 254 460 240 440Z','#24140f');
 for(const m of[0,1])[[[[300,320],[240,350],[212,410],[226,456],[192,480]],58],[[[284,390],[248,430],[254,480],[222,516]],42],[[[300,300],[232,306],[196,350],[196,400],[166,416]],54]].forEach(([p,w],i)=>cl2(m?p.map(([x,y])=>[726-x+(i-1)*7,y-8+i*5]):p,w,i+1+m*5,{back:1,fly:5,flip:!m}));
 // telinga
 for(const m of[0,1])at(m?724:0,0,0,()=>{const e='M266 452C250 430 222 436 222 470C224 508 244 530 268 522Z';fill(e,m?'#e8955f':C.skin);inside(e,()=>fill('M270 460C250 450 236 464 242 486C246 502 258 508 270 506Z','#d97c4b'));line(262,462,240,452,238,486,2.2,C.dk)},m?-1:1);
 const f='M264 320L262 476C264 528 280 566 316 598C340 618 386 619 410 598C444 566 460 526 461 474L460 320Z';fill(f,C.skin);
 inside(f,()=>{const g=K.createRadialGradient(330,540,10,350,500,190);g.addColorStop(0,'#fcc89b');g.addColorStop(1,'rgba(244,168,114,0)');K.fillStyle=g;K.fillRect(250,300,230,330);
 alpha(.55,()=>{fill('M250 300H480V400C450 372 420 362 390 372C360 356 310 366 290 400C284 430 280 450 256 470Z','#e08a56');fill('M480 380C452 420 446 480 440 530C432 566 414 590 384 616L480 640Z','#e08a56')});alpha(.4,()=>{fill('M250 470C262 540 290 580 330 612L240 640Z','#e08a56');fill('M480 460C462 520 444 566 408 606L480 640Z','#c9673a')});
 for(const[x,R,a]of[[296,40,.34],[430,36,.34]]){const q=K.createRadialGradient(x,522,2,x,522,R);q.addColorStop(0,`rgba(222,84,54,${a})`);q.addColorStop(1,'rgba(222,84,54,0)');K.fillStyle=q;K.fillRect(x-44,470,90,100)}
 alpha(.7,()=>{line(330,384,362,376,398,383,1.8,'#d27a4a');line(338,398,366,392,392,397,1.6,'#d27a4a')});brush(350,560,150,60,.1,'#fdd3aa',.22,61)});
 // mata
 [[313,-1],[413,1]].forEach(([x,m],i)=>{x+=u;const y=462,R=33,H=30,lid=Math.max(o.lid,o.blink);alpha(.5,()=>{K.fillStyle='#e07f50';K.beginPath();K.ellipse(x,y-6,41,42,0,0,7);K.fill()});K.fillStyle='#f0a06c';K.beginPath();K.ellipse(x,y-2,R+2,H+3,0,0,7);K.fill();
  const ly=y-H+2*H*lid*.93,sl=5*(1-lid),yo=ly+sl,yi=ly-sl,xl=m<0?yo:yi,xr=m<0?yi:yo;const e=new Path2D();e.ellipse(x,y,R,H,0,0,7);K.save();K.clip(e);K.beginPath();K.moveTo(x-50,xl);K.quadraticCurveTo(x,(xl+xr)/2-7*(1-lid),x+50,xr);K.lineTo(x+50,y+60);K.lineTo(x-50,y+60);K.closePath();K.clip();K.fillStyle='#fffaf0';K.fillRect(x-60,y-60,120,120);
  const px=x+o.look[0]*10,py=y+o.look[1]*11;K.fillStyle='#6a4a3a';K.beginPath();K.arc(px,py,16,0,7);K.fill();K.fillStyle=C.ink;K.beginPath();K.arc(px,py,9.5,0,7);K.fill();K.fillStyle='#fff';K.beginPath();K.arc(px+5,py-4,3.4,0,7);K.fill();alpha(.22,()=>{K.fillStyle='#6b4030';K.fillRect(x-60,Math.min(xl,xr)-8,120,15)});K.restore();
  const ex=R*Math.sqrt(Math.max(.05,1-Math.pow((ly-y)/H,2)))+3;lock([[x-ex,mix(xl,xr,.5-ex/100)],[x-ex*.4,ly-6*(1-lid)],[x+ex*.4,ly-6*(1-lid)],[x+ex,mix(xl,xr,.5+ex/100)]],5.4,C.ink);
  alpha(.75,()=>{lock([[x-29,y-20],[x-14,y-40],[x+14,y-40],[x+29,y-20]],2,C.dk);lock([[x-26,y+30],[x-10,y+42],[x+12,y+42],[x+28,y+30]],2,C.dk);lock([[x-18,y+42],[x-6,y+49],[x+10,y+49],[x+22,y+42]],1.6,C.dk)});
  // alis dengan bulu
  const by=y-62-o.brow[i]*18,q=m<0?[[x-46,by+24],[x-22,by+2],[x+4,by-6],[x+36,by-12-o.sad*8]]:[[x+46,by+24],[x+22,by+2],[x-4,by-6],[x-36,by-12-o.sad*8]];lock(q,23,C.hair);const a=q[3],r=rnd(9+i);for(let k=0;k<9;k++){const X=a[0]-(-m)*(4+k*3.4),Y=a[1]+4+k*.9;line(X-(-m)*8,Y+9,X-(-m)*2,Y+1,X+(-m)*(2+3*r()),Y-8-3*r(),2.6,C.hair)}for(let k=0;k<4;k++)line(a[0]-(-m)*(8+k*6),a[1]+9+k,a[0]-(-m)*(4+k*6),a[1]+3+k,a[0]-(-m)*(2+k*6),a[1]-3+k,1.3,'#8a5f49')});
 // hidung
 at(u*1.3,0,0,()=>{const n='M354 466C352 490 334 512 334 526C334 540 348 542 360 545C370 548 384 540 392 536C400 530 394 514 386 502C378 490 376 480 376 466Z',g=K.createLinearGradient(0,466,0,546);g.addColorStop(0,'rgba(232,132,86,0)');g.addColorStop(.55,'#e88a58');g.addColorStop(1,'#d86a42');fill(n,g);inside(n,()=>alpha(.6,()=>fill('M334 530C350 524 372 536 396 526V552H330Z','#c2552f')));alpha(.8,()=>{K.fillStyle='#f9b98c';K.beginPath();K.ellipse(358,514,8,5,-.3,0,7);K.fill()});line(336,536,340,527,350,532,2.6,'#8f3c22');line(392,532,384,525,374,533,2.6,'#8f3c22');line(346,540,362,550,382,540,2,C.dk)});
 // mulut
 at(364+u,574,0,()=>{const m=o.mouth;if(m>.06){const q=`M-25 0C-10 -5 14 -6 30 -9C30 ${4+18*m} 14 ${8+26*m} 0 ${8+26*m}C-14 ${7+24*m} -24 ${4+12*m} -25 0Z`;fill(q,'#5c1a18');inside(q,()=>{fill('M-30 -12H36V1C16 5 -12 6 -30 5Z','#fdf6e8');K.fillStyle='#d8614a';K.beginPath();K.ellipse(2,16+22*m,16,10,0,0,7);K.fill()});line(-30,3,2,-7,35,-13,3,'#6e2a1b')}else lock([[-28,5],[-12,-3],[12,-4],[31,mix(3,-8,o.smirk)]],3.2,'#6e2a1b');alpha(.8,()=>line(-10,17+26*m,2,21+26*m,13,17+26*m,2,C.dk))});
 // kacamata
 at(u*1.1,0,0,()=>{K.strokeStyle='#1f3d42';K.lineWidth=6.5;for(const x of[312,414]){alpha(.1,()=>{K.fillStyle='#fff';K.beginPath();K.roundRect(x-46,420,92,84,34);K.fill()});K.beginPath();K.roundRect(x-46,420,92,84,34);K.stroke();alpha(.35,()=>lock([[x-30,440],[x-24,428],[x-14,422],[x-4,420]],5,'#fff'))}K.beginPath();K.moveTo(356,452);K.quadraticCurveTo(363,443,370,452);K.stroke();K.lineWidth=4;K.beginPath();K.moveTo(266,452);K.lineTo(254,456);K.moveTo(460,452);K.lineTo(470,456);K.stroke()});
 // rambut depan
 fill('M234 330C226 250 280 192 360 188C440 188 500 244 494 330L464 384C462 366 440 338 404 334C384 326 352 326 330 336C296 342 276 360 262 400Z',C.hair);
 [[[[300,330],[256,326],[232,366],[238,404],[204,428]],46,1],[[[430,322],[474,326],[494,362],[488,400],[524,416]],44,0],[[[320,290],[258,266],[214,300],[214,346],[176,356]],62,1],[[[400,286],[462,264],[508,300],[506,342],[546,360]],60,0],
 [[[345,246],[306,196],[258,180],[226,206],[194,192]],62,1],[[[330,262],[270,218],[218,238],[204,282],[166,280]],66,1],[[[386,258],[446,208],[506,232],[518,280],[560,276]],68,0],[[[350,240],[318,180],[326,152],[296,128]],42,1],[[[380,246],[404,184],[458,162],[500,190],[536,170]],64,0],[[[352,252],[336,188],[372,150],[424,154],[452,120]],62,0],
 [[[356,238],[302,252],[272,294],[284,344],[252,392]],56,1],[[[366,236],[424,254],[448,296],[462,340],[482,396]],56,0],[[[384,228],[352,262],[336,308],[296,346]],48,1],[[[372,232],[404,274],[398,316],[428,350]],38,0]].forEach(([p,w,fl],i)=>cl2(p,w,i+11,{flip:fl,fly:i<10?6:3}));
 // helai terbang
 [[[300,190],[268,140],[282,104],[318,100]],[[420,160],[456,100],[500,104],[514,130]],[[510,230],[560,206],[590,226],[590,258]],[[214,230],[170,220],[144,246],[152,276]],[[200,380],[160,384],[138,412],[148,436]],[[520,390],[566,396],[586,424],[576,450]]].forEach((p,i)=>lock(sw(p,i+3),2.8,C.hair))})}
function paper(x,y,r){at(x,y,r,()=>{alpha(.22,()=>fill('M-196 -98H212V122H-196Z',C.ink));const p='M-206 -110L205 -112L207 109L-205 112Z';fill(p,'#f8f1df');inside(p,()=>fill('M120 -120H220V120H40Z','#eee4cb'));K.textAlign='center';K.textBaseline='middle';K.fillStyle=C.ink;K.font='900 37px Inter';K.fillText('MINTA GAJI',0,-64);K.fillStyle='#b9341c';K.font='900 42px Inter';K.fillText('Rp1.000.000.000',0,0,300);line(-140,32,0,27,142,31,5,'#b9341c');K.fillStyle=C.ink;K.font='900 28px Inter';K.fillText('per tahun',0,68)})}
window.frame=(t)=>{const G=cv.getContext('2d');K=G;G.setTransform(S,0,0,S,0,0);G.globalAlpha=1;G.globalCompositeOperation='source-over';
 const up=ss(.1,.46,t),py=905+270*(1-up)-14*Math.sin(PI*cl((t-.46)/.26))+1.5*Math.sin(t*4),pr=-.018*Math.cos(t*2.2)*up,k=ss(1.48,1.74,t),br=2*Math.sin(t*3),bl=c=>Math.max(0,1-Math.abs(t-c)/.09),lk=ss(.5,.68,t),talk=t>1.6?.22+.5*Math.abs(Math.sin((t-1.6)*9)):0;
 const z=1.03+.014*t;G.save();G.translate(360,540);G.scale(z,z);G.translate(-360,-540);G.drawImage(BG,-0,0,W,H);
 torso(br);upper(-1,br);upper(1,br);head({t,dy:20+br*1.2+7*(1-lk)+4*Math.sin(PI*cl((t-1.46)/.3)),rot:.015-.05*k+.008*Math.sin(t*2),turn:mix(-.4,.5,k)-.1*lk,look:[mix(-.1,.55,lk)-.4*k,mix(.7,-.1,lk)+.1*k],lid:mix(.62,.46,lk)-.16*k,smirk:lk,sad:.6,blink:Math.max(bl(.54),bl(1.42),bl(2.3)),brow:[.05+.1*lk-.05*k,.05+.15*lk+.75*k],mouth:talk});
 at(362,py,pr,()=>{K.translate(-362,0);for(const s of[-1,1])fore(s,64)});paper(362,py,pr);at(362,py,pr,()=>{K.translate(-362,0);for(const s of[-1,1])thumb(s,64)});
 G.drawImage(DK,0,0,W,H);G.restore();G.globalCompositeOperation='soft-light';G.globalAlpha=.5;G.drawImage(GR,0,0,W,H);G.globalAlpha=1;G.globalCompositeOperation='source-over';
 const cp=(window.CAPS||[]).find(c=>t>=c.s&&t<c.e);if(cp){G.font='900 70px Inter';G.textAlign='center';G.textBaseline='middle';G.lineJoin='round';G.lineWidth=15;G.strokeStyle='#17100d';G.strokeText(cp.w,370,1112);G.fillStyle=cp.hot?'#ffbe3d':'#fff8e6';G.fillText(cp.w,370,1112)}
 return cv.toDataURL('image/jpeg',.95)};
window.ready=(async()=>{await document.fonts.load('900 60px Inter');window.CAPS=(await(await fetch('/timing.json')).json()).caps;return true})();
