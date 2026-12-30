// Gaya 2D bersih: bentuk datar bertepi tajam, 2-3 nada warna, garis tipis meruncing. Frame = fungsi murni dari waktu.
const W=720,H=1280,S=1.5,cv=document.getElementById('c'),PI=Math.PI;let K=cv.getContext('2d');
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647},mix=(a,b,k)=>a+(b-a)*k,cl=v=>Math.min(1,Math.max(0,v)),ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
const P=d=>new Path2D(d),fill=(d,c)=>{K.fillStyle=c;K.fill(typeof d=='string'?P(d):d)},inside=(d,f)=>{K.save();K.clip(typeof d=='string'?P(d):d);f();K.restore()};
const at=(x,y,r,f,sx=1,sy=1)=>{K.save();K.translate(x,y);K.rotate(r);K.scale(sx,sy);f();K.restore()};
const alpha=(a,f)=>{K.save();K.globalAlpha*=a;f();K.restore()};
// helai: bentuk bezier yang meruncing di kedua ujung (w=tebal tengah, k=posisi perut)
function lock(p,w,c,base=0){const [a,b,d,e]=p,n=30,L=[],R=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t,q=j=>u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*d[j]+t*t*t*e[j],g=j=>3*u*u*(b[j]-a[j])+6*u*t*(d[j]-b[j])+3*t*t*(e[j]-d[j]);const dx=g(0),dy=g(1),l=Math.hypot(dx,dy)||1,h=w/2*(base?Math.pow(1-t,.75):Math.pow(Math.sin(PI*t),.8));L.push([q(0)-dy/l*h,q(1)+dx/l*h]);R.unshift([q(0)+dy/l*h,q(1)-dx/l*h])}K.fillStyle=c;K.beginPath();[...L,...R].forEach((q,i)=>i?K.lineTo(...q):K.moveTo(...q));K.closePath();K.fill()}
const line=(x0,y0,x1,y1,x2,y2,w,c)=>lock([[x0,y0],[mix(x0,x1,.67),mix(y0,y1,.67)],[mix(x2,x1,.67),mix(y2,y1,.67)],[x2,y2]],w,c);
const C={skin:'#f4a872',lit:'#fbbd8a',sh:'#de8350',dk:'#b85c34',hair:'#2f1d1a',h2:'#4a2f28',h3:'#64433a',sw:'#c1512b',sw2:'#9d3b1f',sw3:'#d4683d',teal:'#1f4c52',cream:'#f1e9d6',cr2:'#d3cbb4',ink:'#1d1615'};
const layer=()=>{const c=document.createElement('canvas');c.width=W*S;c.height=H*S;c.getContext('2d').scale(S,S);return c},on=(c,f)=>{const o=K;K=c.getContext('2d');f();K=o};
const BG=layer(),DK=layer(),GR=layer(),tmp=layer();
on(BG,()=>{K.fillStyle='#d8d2ba';K.fillRect(-9,-9,W+20,H+20);
 fill('M0 0H720V112L0 126Z','#c2b092');fill('M0 0H300L250 60L0 74Z','#b9a585');line(330,52,520,46,720,58,7,'#ab9674');line(20,96,160,90,330,94,4,'#ab9674');
 for(const[x,y,w]of[[258,196,58],[322,197,40],[270,262,44],[18,176,60],[88,177,34]])fill(`M${x} ${y}l${w} -3l2 26l${-w} 3Z`,'#cbbf9f');
 // jendela
 fill('M452 172L720 164V760L452 752Z','#e9e3cf');fill('M474 194L590 190V732L474 730Z','#a9c4c0');fill('M606 190L720 186V736L606 733Z','#a9c4c0');
 for(const d of['M474 470h40v-70h36v110h40V732L474 730Z','M606 440h34v-60h44v90h36V736L606 733Z'])fill(d,'#93b3b1');fill('M474 560h60v-40h56V732L474 730Z','#83a6a5');fill('M606 540h70v60h44V736L606 733Z','#83a6a5');
 alpha(.35,()=>{fill('M474 380L590 230V290L474 450Z','#dfe9df');fill('M606 400L720 250V282L606 440Z','#dfe9df')});
 line(452,753,590,757,720,762,7,'#b8ab8b');line(449,172,447,460,452,752,3,'#b8ab8b');
 // papan
 fill('M-10 214L214 208L218 640L-10 646Z','#e3dcc5');fill('M-10 230L198 225L201 622L-10 628Z','#9dbab5');fill('M-10 480L201 400V622L-10 628Z','#91b0ac');
 for(const[x,y,r,w,h]of[[18,262,-.03,84,112],[116,276,.04,66,88],[26,412,.03,76,96],[122,404,-.04,66,104]])at(x,y,r,()=>{fill(`M4 5h${w}v${h}h${-w}Z`,'#7d9c98');fill(`M0 0h${w}v${h}h${-w}Z`,'#efe8d4');for(let i=0;i<4;i++)line(10,20+i*15,w/2,18+i*15,w-12-(i*9)%20,20+i*15,2.6,'#b8ab8b');K.fillStyle='#c1512b';K.beginPath();K.arc(w/2,7,4,0,7);K.fill()});
 line(214,208,220,420,218,640,3,'#b8ab8b')});
on(DK,()=>{fill('M-10 1034L730 1028V1300H-10Z','#3f7a7c');fill('M-10 1034L730 1028V1046L-10 1052Z','#6da3a0');fill('M-10 1180L300 1110L730 1140V1300H-10Z','#336a6d');fill('M-10 1052L240 1050L120 1110L-10 1130Z','#4a8687');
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
 inside(t,()=>{fill('M470 690L560 700V1080H430C462 980 486 860 470 690Z',C.sw2);fill('M210 1000C260 950 250 860 232 800C262 860 292 930 262 1070H200Z',C.sw2);fill('M250 716C290 760 300 790 296 840C270 800 240 770 214 760Z',C.sw3);line(336,790,320,850,330,930,4,C.sw2);line(420,770,436,830,420,900,5,C.sw2)});
 fill('M308 672L362 752L416 672C400 716 330 716 308 672Z','#b9b098');
 fill('M294 676C300 748 340 776 362 778C386 776 424 748 430 676L414 672C408 726 384 752 362 754C338 752 316 726 310 672Z',C.sw2);
 fill('M310 662L278 690L304 758L358 730Z',C.cream);fill('M412 660L446 690L420 756L362 730Z',C.cr2);fill('M310 662L304 684L352 728L358 730Z',C.cr2);line(278,690,292,730,304,758,2.6,C.ink);line(304,758,330,748,358,730,2.4,C.ink);line(420,756,392,748,362,730,2.4,C.ink);
 // tali kartu nama
 })}
const mirror=(s,f)=>at(s<0?0:724,0,0,f,s<0?1:-1);
function upper(s,b){mirror(s,()=>at(0,b,0,()=>{const c=s<0?C.sw:C.sw2,d=s<0?C.sw2:'#7f2d17';const p='M222 716C178 722 156 768 140 836C124 900 98 930 95 976C94 1010 110 1044 134 1070H196C204 990 226 930 232 850Z';fill(p,c);inside(p,()=>{fill('M232 830C210 900 176 930 150 990C190 960 214 940 240 930Z',d);if(s<0)fill('M206 722C176 746 162 800 150 846C176 806 196 780 224 764Z',C.sw3)});line(226,800,226,880,196,1040,3,d)}))}
function fore(s,y){mirror(s,()=>at(0,y,0,()=>{const c=s<0?C.sw:C.sw2,d=s<0?C.sw2:'#7f2d17';const p='M84 84C80 44 96 8 118 -4L186 4C196 40 190 100 172 170H96C88 140 86 110 84 84Z';fill(p,c);inside(p,()=>{fill('M80 60C110 70 140 50 190 58V180H80Z',d);fill('M112 6C120 30 150 34 190 26V44C150 48 122 40 108 20Z',d)});
 fill('M112 2C108 -14 112 -26 120 -32L186 -28V14C160 18 130 14 112 2Z',s<0?C.cream:C.cr2);fill('M112 2C130 6 160 4 186 0V14C160 18 130 14 112 2Z',s<0?C.cr2:'#b9b098');
 // telapak di belakang kertas
 const h='M124 -30C114 -58 122 -88 142 -100C158 -108 176 -106 190 -100V-26Z';fill(h,s<0?C.skin:C.sh);inside(h,()=>fill('M110 -40C140 -36 150 -60 148 -92L200 -92V-20H110Z',s<0?C.sh:C.dk))}))}
function thumb(s,y){mirror(s,()=>at(0,y,0,()=>{const p='M138 -98C150 -104 172 -98 196 -90C210 -86 212 -70 198 -67C180 -64 164 -66 152 -58C146 -54 138 -52 134 -58Z';alpha(.25,()=>at(3,6,0,()=>fill('M160 -92C172 -96 184 -94 196 -90C210 -86 212 -70 198 -67C180 -64 170 -66 160 -62Z',C.ink)));fill(p,s<0?C.skin:'#e59460');inside(p,()=>fill('M134 -58C150 -76 176 -74 214 -74V-50H130Z',s<0?C.sh:C.dk));fill('M190 -90C202 -88 206 -80 200 -76C194 -75 188 -76 186 -79Z','#fcd2ab')}))}
// ---------- kepala, menoleh sedikit ke kanan gambar ----------
function head(o){at(360,610+o.dy,o.rot,()=>{K.translate(-360,-610);const u=o.turn*7,w=i=>3*Math.sin(o.t*2.6+i*1.3);
 // rambut belakang
 fill('M252 420C224 380 224 300 262 250H470C500 300 492 380 470 410Z',C.hair);
 // telinga
 const ear='M262 428C240 408 218 420 220 448C222 478 240 500 264 496Z';fill(ear,C.skin);inside(ear,()=>fill('M262 440C244 432 234 444 240 462C244 474 254 480 266 478Z',C.sh));line(256,444,238,436,238,462,3,C.dk);
 const f='M256 320L258 470C262 520 282 556 312 588C332 610 356 622 378 620C404 616 426 590 440 558C452 528 460 494 461 458L464 320Z';fill(f,C.skin);
 inside(f,()=>{fill('M250 300H470V372C440 352 410 346 380 350C340 356 300 352 284 392C278 420 272 440 256 446Z',C.sh);fill('M250 440C268 500 292 548 330 578C356 600 392 610 440 576L430 640H240Z',C.sh);
 for(const[x,r,a]of[[300+u*.4,34,.42],[432+u*.4,24,.36]]){const g=K.createRadialGradient(x,506,2,x,506,r);g.addColorStop(0,`rgba(226,84,52,${a})`);g.addColorStop(1,'rgba(226,84,52,0)');K.fillStyle=g;K.fillRect(x-40,460,80,90)}});
 // hidung kecil
 at(u,0,0,()=>{fill('M376 470C382 486 398 500 402 510C404 520 392 524 380 522C368 522 358 518 358 510C362 502 372 494 376 470Z','#eb935e');fill('M358 510C368 514 390 516 402 509C404 520 392 524 380 522C368 522 360 518 358 510Z',C.dk);line(398,496,410,506,402,516,2.4,C.dk)});
 // mata
 [[322,1,34,38],[424,-1,28,37]].forEach(([x,s,rx,ry],i)=>{x+=u;const y=446,op=Math.max(.03,o.eye*(1-o.blink)),top=y-ry*op,bt=y+ry*.86*Math.min(1,op*1.15);const e=`M${x-rx} ${y+2}C${x-rx*.9} ${mix(y,top,1.15)} ${x+rx*.7} ${mix(y,top,1.25)} ${x+rx} ${y-3}C${x+rx*.95} ${mix(y,bt,1.2)} ${x-rx*.7} ${mix(y,bt,1.3)} ${x-rx} ${y+2}Z`;fill(e,'#fdf6e8');inside(e,()=>{fill(`M${x-50} ${y-60}h100v${60-ry*op+9}h-100Z`,'#dccfb8');const px=x+o.look[0]*11,py=y+o.look[1]*12;K.fillStyle=C.ink;K.beginPath();K.ellipse(px,py,18*(i?.92:1),20,0,0,7);K.fill();K.fillStyle='#5b3526';K.beginPath();K.ellipse(px+1,py+8,11,8,0,0,7);K.fill();K.fillStyle='#fff';K.beginPath();K.arc(px+6,py-8,5,0,7);K.fill()});
  const l=mix(y,top,1.0);lock([[x-rx-5,y+6],[x-rx*.9,mix(y,top,1.2)],[x+rx*.7,mix(y,top,1.3)],[x+rx+5,y-5]],8,C.ink);if(op>.4)lock([[x-rx*.6,y+ry*.62],[x-rx*.2,bt+3],[x+rx*.4,bt+2],[x+rx*.75,y+ry*.5]],2.2,C.dk);
  if(op>.5)lock([[x-rx*.7,top-6],[x-rx*.2,top-13],[x+rx*.4,top-13],[x+rx*.8,top-4]],2.4,C.dk);
  const b=o.brow[i],by=y-62-b*20,q=i?`M${x-32} ${by+2-o.fr*10}C${x-8} ${by-16} ${x+14} ${by-14} ${x+34} ${by+8}L${x+31} ${by+17}C${x+12} ${by+4} ${x-8} ${by+4} ${x-31} ${by+18-o.fr*10}Z`:`M${x-42} ${by+14}C${x-20} ${by-10} ${x+8} ${by-14} ${x+38} ${by-2+o.fr*10}L${x+37} ${by+15+o.fr*10}C${x+8} ${by+4} ${x-18} ${by+8} ${x-40} ${by+21}Z`;fill(q,C.hair)});
 // mulut
 at(384+u*.9,562,0,()=>{const m=o.mouth;if(m>.06){const q=`M-34 -8C-14 -2 18 -4 38 -14C40 ${4+22*m} 20 ${12+34*m} 0 ${12+34*m}C-20 ${10+30*m} -32 ${6+14*m} -34 -8Z`;fill(q,'#5c1a18');inside(q,()=>{fill('M-40 -14H44V2C20 10 -16 10 -40 4Z','#fdf6e8');K.fillStyle='#d8614a';K.beginPath();K.ellipse(2,20+30*m,22,14,0,0,7);K.fill()});line(-40,-12,4,4,44,-19,4,'#7d2f1b')}else{lock([[-30,0],[-10,5],[16,3],[36,-12]],4.6,'#7d2f1b');line(33,-19,42,-13,40,-5,3,C.dk)}lock([[-10,22+32*m],[-2,25+32*m],[8,25+32*m],[14,21+32*m]],3,C.dk)});
 // rambut depan: massa besar, lalu helai
 K.translate(0,340*.12);K.scale(1,.88);fill('M236 230L300 170L340 260L240 330Z',C.hair);
 fill('M258 446C246 410 238 372 232 336C218 280 238 220 286 188C332 158 408 152 456 184C500 214 510 268 496 324C490 360 480 384 468 404C466 376 462 352 448 334C420 330 396 322 376 306C352 336 312 346 288 344C280 366 276 400 272 440Z',C.hair);
 const L=[[[[310,240],[326,150],[424,112],[506,164]],84],[[[350,230],[410,128],[500,140],[546,218]],86],[[[400,250],[480,180],[526,226],[534,296]],78],[[[430,290],[500,260],[520,310],[502,376]],62],[[[330,230],[284,136],[222,168],[190,232]],84],[[[300,260],[232,206],[212,262],[190,306]],72],[[[284,310],[234,290],[226,336],[202,366]],54],[[[330,210],[310,140],[276,126],[238,138]],50],[[[262,390],[250,420],[250,442],[264,466]],18],[[[466,340],[478,380],[476,410],[464,436]],22]];
 L.forEach(([p,wd],i)=>lock(p.map((q,k)=>[q[0]+w(i)*k*.5,q[1]+w(i+2)*k*.35]),wd,C.hair,1));
 // poni
 for(const[p,wd,i]of[[[[400,250],[380,310],[350,344],[306,366]],44,1],[[[350,240],[330,300],[306,326],[282,384]],40,2],[[[390,262],[410,316],[436,330],[458,362]],40,3],[[[370,270],[386,316],[384,334],[372,356]],22,4]])lock(p.map((q,k)=>[q[0]+w(i)*k*.35,q[1]]),wd,C.hair,1);
 // bidang terang
 for(const[p,wd]of[[[[330,220],[360,156],[430,136],[486,162]],22],[[[372,232],[424,166],[486,170],[522,222]],24],[[[414,262],[474,214],[508,246],[516,300]],20],[[[318,222],[282,166],[238,182],[212,226]],24],[[[296,268],[250,232],[228,262],[212,296]],18],[[[290,332],[286,280],[318,246],[360,236]],24],[[[440,320],[486,290],[500,322],[492,362]],14]])lock(p,wd,C.h2);
 for(const[p,wd]of[[[[388,224],[430,180],[480,180],[506,210]],7],[[[310,214],[284,180],[256,184],[232,206]],7],[[[302,312],[304,280],[326,258],[352,248]],6]])lock(p,wd,C.h3);
 // helai lepas tipis
 for(const[p,i]of[[[[330,170],[340,112],[420,96],[462,116]],1],[[[480,170],[540,160],[570,206],[562,244]],2],[[[240,230],[196,232],[176,280],[182,314]],3]])lock(p.map((q,k)=>[q[0]+w(i)*k*.6,q[1]+w(i+1)*k*.3]),2.8,C.hair)})}
function paper(x,y,r){at(x,y,r,()=>{alpha(.22,()=>fill('M-196 -98H212V122H-196Z',C.ink));const p='M-206 -110L205 -112L207 109L-205 112Z';fill(p,'#f8f1df');inside(p,()=>fill('M120 -120H220V120H40Z','#eee4cb'));K.textAlign='center';K.textBaseline='middle';K.fillStyle=C.ink;K.font='900 37px Inter';K.fillText('MINTA GAJI',0,-64);K.fillStyle='#b9341c';K.font='900 42px Inter';K.fillText('Rp1.000.000.000',0,0,300);line(-140,32,0,27,142,31,5,'#b9341c');K.fillStyle=C.ink;K.font='900 28px Inter';K.fillText('per tahun',0,68)})}
window.frame=(t)=>{const G=cv.getContext('2d');K=G;G.setTransform(S,0,0,S,0,0);G.globalAlpha=1;G.globalCompositeOperation='source-over';
 const up=ss(.1,.46,t),py=905+270*(1-up)-14*Math.sin(PI*cl((t-.46)/.26))+1.5*Math.sin(t*4),pr=-.018*Math.cos(t*2.2)*up,k=ss(1.48,1.74,t),br=2*Math.sin(t*3),bl=c=>Math.max(0,1-Math.abs(t-c)/.09),lk=ss(.5,.68,t),talk=t>1.6?.22+.5*Math.abs(Math.sin((t-1.6)*9)):0;
 const z=1.03+.014*t;G.save();G.translate(360,540);G.scale(z,z);G.translate(-360,-540);G.drawImage(BG,-0,0,W,H);
 torso(br);upper(-1,br);upper(1,br);head({t,dy:20+br*1.2+7*(1-lk)+4*Math.sin(PI*cl((t-1.46)/.3)),rot:.015-.05*k+.008*Math.sin(t*2),turn:mix(-.4,.5,k)-.1*lk,look:[mix(-.1,.55,lk)-.4*k,mix(.85,-.3,lk)+.2*k],eye:mix(.66,.88,lk)-.06*k,blink:Math.max(bl(.54),bl(1.42),bl(2.3)),brow:[.1+.1*lk-.1*k,.1+.2*lk+.7*k],fr:0,mouth:talk});
 at(362,py,pr,()=>{K.translate(-362,0);for(const s of[-1,1])fore(s,64)});paper(362,py,pr);at(362,py,pr,()=>{K.translate(-362,0);for(const s of[-1,1])thumb(s,64)});
 G.drawImage(DK,0,0,W,H);G.restore();G.globalCompositeOperation='soft-light';G.globalAlpha=.5;G.drawImage(GR,0,0,W,H);G.globalAlpha=1;G.globalCompositeOperation='source-over';
 const cp=(window.CAPS||[]).find(c=>t>=c.s&&t<c.e);if(cp){G.font='900 70px Inter';G.textAlign='center';G.textBaseline='middle';G.lineJoin='round';G.lineWidth=15;G.strokeStyle='#17100d';G.strokeText(cp.w,370,1112);G.fillStyle=cp.hot?'#ffbe3d':'#fff8e6';G.fillText(cp.w,370,1112)}
 return cv.toDataURL('image/jpeg',.95)};
window.ready=(async()=>{await document.fonts.load('900 60px Inter');window.CAPS=(await(await fetch('/timing.json')).json()).caps;return true})();
