import bpy,math,random,time,sys,numpy as np
from mathutils import Vector as V,Matrix,noise,Quaternion
P=__import__('os').environ.get('BL','/tmp/bl')+'/';D=bpy.data;C=bpy.context;R=random.Random(3);pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True);S=C.scene;col=S.collection
def lin(h):
    c=[((h>>s)&255)/255 for s in(16,8,0)];return tuple((x/12.92 if x<.04045 else((x+.055)/1.055)**2.4) for x in c)+(1,)
class M:  # pembuat material ringkas
    def __init__(s,n,c=0xffffff,rough=.6,**k):
        s.m=D.materials.new(n);s.m.use_nodes=True;s.t=s.m.node_tree;s.b=next(x for x in s.t.nodes if x.type=='BSDF_PRINCIPLED');s.set('Base Color',lin(c));s.set('Roughness',rough)
        for a,v in k.items():s.set(a.replace('_',' '),v)
    def set(s,a,v):s.b.inputs[a].default_value=v
    def n(s,ty,**k):
        x=s.t.nodes.new('ShaderNode'+ty)
        for a,v in k.items():
            if a in x.inputs:x.inputs[a].default_value=v
            else:setattr(x,a,v)
        return x
    def l(s,a,b):s.t.links.new(a,b)
    def var(s,c1,c2,scale=6,detail=6,lo=.35,hi=.65):  # variasi warna noise
        t=s.n('TexCoord');q=s.n('TexNoise',Scale=scale,Detail=detail);r=s.n('ValToRGB');r.color_ramp.elements[0].color=lin(c1);r.color_ramp.elements[1].color=lin(c2);r.color_ramp.elements[0].position=lo;r.color_ramp.elements[1].position=hi
        s.l(t.outputs['Object'],q.inputs['Vector']);s.l(q.outputs[0],r.inputs[0]);s.l(r.outputs[0],s.b.inputs['Base Color']);return s
    def bump(s,scale=200,st=.15,dist=.002,detail=3):
        t=s.n('TexCoord');q=s.n('TexNoise',Scale=scale,Detail=detail);b=s.n('Bump',Strength=st,Distance=dist);s.l(t.outputs['Object'],q.inputs['Vector']);s.l(q.outputs[0],b.inputs['Height']);s.l(b.outputs[0],s.b.inputs['Normal']);return s
    def img(s,f,uv=True):
        i=s.n('TexImage');i.image=D.images.load(P+f);s.l(i.outputs[0],s.b.inputs['Base Color']);s.i=i;return s
def add(n,me,m=None,sm=True):
    o=D.objects.new(n,me);col.objects.link(o)
    if m:me.materials.append(m.m if isinstance(m,M) else m)
    if sm and hasattr(me,'polygons'):me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
import bmesh
def bm(f):
    b=bmesh.new();f(b);me=D.meshes.new('m');b.to_mesh(me);b.free();return me
def ball(n,p,r,m,seg=48,rot=None):
    o=add(n,bm(lambda b:bmesh.ops.create_uvsphere(b,u_segments=seg,v_segments=seg//2,radius=1)),m);o.location=p;o.scale=r if hasattr(r,'__len__') else(r,)*3
    if rot:o.rotation_euler=rot
    return o
def box(n,p,s,m,bev=.006,rot=None,seg=3):
    o=add(n,bm(lambda b:bmesh.ops.create_cube(b,size=1)),m,False);o.location=p;o.scale=s
    C.view_layer.objects.active=o;o.data.transform(Matrix.Diagonal((*s,1)));o.scale=(1,1,1)
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='ANGLE';o.data.polygons.foreach_set('use_smooth',[True]*6);w=o.modifiers.new('w','WEIGHTED_NORMAL')
    if rot:o.rotation_euler=rot
    return o
def cyl(n,p,r,h,m,r2=None,seg=48,rot=None,bev=0):
    o=add(n,bm(lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)),m,False);o.location=p
    o.data.polygons.foreach_set('use_smooth',[len(q.vertices)==4 for q in o.data.polygons])
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3;q.limit_method='ANGLE'
    if rot:o.rotation_euler=rot
    return o
def lathe(n,p,prof,m,seg=64):
    def f(b):
        rs=[[b.verts.new((r*math.cos(a*2*pi/seg),r*math.sin(a*2*pi/seg),z)) for a in range(seg)] for r,z in prof]
        uv=b.loops.layers.uv.new()
        for i in range(len(rs)-1):
            for a in range(seg):
                q=b.faces.new((rs[i][a],rs[i][(a+1)%seg],rs[i+1][(a+1)%seg],rs[i+1][a]))
                for lp,(u,v) in zip(q.loops,((a,i),(a+1,i),(a+1,i+1),(a,i+1))):lp[uv].uv=(u/seg,(prof[v][1]-prof[0][1])/max(1e-6,max(z for _,z in prof)-prof[0][1]))
    o=add(n,bm(f),m);o.location=p;return o
def tube(n,pts,rad,m,res=12,cyc=False,rs=None):
    c=D.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=rad;c.bevel_resolution=6;c.resolution_u=res;c.use_fill_caps=True;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1);s.use_cyclic_u=cyc
    for i,q in enumerate(pts):
        b=s.bezier_points[i];b.co=q;b.handle_left_type=b.handle_right_type='AUTO'
        if rs:b.radius=rs[i]
    return add(n,c,m)
def remesh(n,objs,vox,m,smooth=12,mat=True):  # satukan bola/tabung menjadi satu bentuk tanah liat
    C.view_layer.update();dg=C.evaluated_depsgraph_get();b=bmesh.new()
    for o in objs:
        e=o.evaluated_get(dg);me=D.meshes.new_from_object(e);me.transform(o.matrix_world);b.from_mesh(me);D.objects.remove(o)
    me=D.meshes.new(n);b.to_mesh(me);b.free();o=add(n,me,m);me.materials.clear();me.materials.append(m.m)
    q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=vox;q.use_smooth_shade=True;q=o.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=smooth
    C.view_layer.update();me=D.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get()));o.modifiers.clear();o.data=me;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));return o
def empty(n,p):o=D.objects.new(n,None);col.objects.link(o);o.location=p;return o
def par(o,e):o.parent=e;o.matrix_parent_inverse=Matrix.Translation(-V(e.location))
# ---------- material ----------
skin=M('kulit',0xd9966c,.46,Subsurface_Weight=.22,Subsurface_Scale=.03,Specular_IOR_Level=.4);skin.b.inputs['Subsurface Radius'].default_value=(1,.32,.16);skin.var(0xd99a72,0xe8b18a,7,4)
skin.bump(420,.10,.0012)
nosem=M('hidung',0xd67b58,.40,Subsurface_Weight=.3,Subsurface_Scale=.03,Specular_IOR_Level=.5).bump(420,.10,.0012);nosem.b.inputs['Subsurface Radius'].default_value=(1,.3,.15)
white=M('mata',0xf3ede2,.12,Specular_IOR_Level=.7);iris=M('iris',0x3a2216,.1);black=M('hitam',0x0c0a0a,.08);lip=M('bibir',0x8f4434,.5);browm=M('alis',0x1d120d,.75)
def knit(name,c1,c2,nu,nv):  # rajutan V dari UV
    m=M(name,c1,.88,Sheen_Weight=.35,Sheen_Roughness=.5);uv=m.n('UVMap');s=m.n('SeparateXYZ');m.l(uv.outputs[0],s.inputs[0])
    def ma(op,a,b=None,c=None):
        x=m.n('Math',operation=op)
        for i,v in enumerate((a,b,c)):
            if v is None:continue
            if isinstance(v,(int,float)):x.inputs[i].default_value=v
            else:m.l(v,x.inputs[i])
        return x.outputs[0]
    u=ma('MULTIPLY',s.outputs[0],nu);v=ma('MULTIPLY',s.outputs[1],nv);fu=ma('ABSOLUTE',ma('SUBTRACT',ma('FRACT',u),.5));k=ma('FRACT',ma('ADD',v,ma('MULTIPLY',fu,-1.3)))
    h=ma('MULTIPLY',ma('SINE',ma('MULTIPLY',k,pi)),ma('SINE',ma('MULTIPLY',fu,2*pi)));h=ma('POWER',ma('MAXIMUM',h,.0001),.6)
    r=m.n('ValToRGB');r.color_ramp.elements[0].color=lin(c2);r.color_ramp.elements[1].color=lin(c1);r.color_ramp.elements[1].position=.75;m.l(h,r.inputs[0]);m.l(r.outputs[0],m.b.inputs['Base Color'])
    b=m.n('Bump',Strength=.9,Distance=.004);m.l(h,b.inputs['Height']);m.l(b.outputs[0],m.b.inputs['Normal']);return m
sweat=knit('rajut',0xe07a1c,0x7d3a08,74,66);rib=knit('rib',0x1f5a78,0x0d2c3d,60,7);sleeve=knit('lengan',0xe07a1c,0x7d3a08,34,60)
wood=M('kayu',0x8a4a2c,.42);t=wood.n('TexCoord');mp=wood.n('Mapping');mp.inputs['Scale'].default_value=(1.2,14,14);nn=wood.n('TexNoise',Scale=5,Detail=9,Distortion=.6);r=wood.n('ValToRGB');r.color_ramp.elements[0].color=lin(0x5a2817);r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].color=lin(0xa8623c);r.color_ramp.elements[1].position=.7
wood.l(t.outputs['Object'],mp.inputs[0]);wood.l(mp.outputs[0],nn.inputs['Vector']);wood.l(nn.outputs[0],r.inputs[0]);wood.l(r.outputs[0],wood.b.inputs['Base Color']);b=wood.n('Bump',Strength=.15,Distance=.003);wood.l(nn.outputs[0],b.inputs['Height']);wood.l(b.outputs[0],wood.b.inputs['Normal'])
plas=M('plastik',0xcbbfa4,.42).var(0xb9ab8e,0xd5cab1,3,8);plas.bump(500,.12,.001);dplas=M('plastik2',0x5f7f88,.5).bump(300,.1,.001);dark=M('gelap',0x17171a,.35)
wallm=M('dinding',0x9c8f78,.9).var(0x8b7f6a,0xa89b84,4,8);wallm.bump(60,.35,.006,6);teal=M('kusen',0x2d6e70,.5).bump(90,.15,.002);slat=M('bilah',0xe9d6b8,.45);enam=M('enamel',0xffffff,.2,Coat_Weight=.6).img('mug.png');blue=M('biru',0x1c4fa8,.3);papm=M('kertas',0xffffff,.8).img('paper.png');red=M('merah',0xb8301f,.4);yel=M('kuning',0xe6ac2c,.5);green=M('daun',0x2f6b33,.45,Subsurface_Weight=.1);terr=M('gerabah',0xb8593a,.8).bump(120,.3,.003);chairm=M('kursi',0x54305c,.95,Sheen_Weight=.5).bump(700,.6,.003);tee=M('kaset',0x2a2a30,.4)
# ---------- ruang ----------
box('dinding',(-1.05,.75,1.5),(1.5,.08,3),wallm,0);box('dinding2',(.75,.75,.45),(2.2,.08,1.02),wallm,0);box('kusenV',(-.28,.70,1.6),(.07,.13,1.4),teal,.008);box('kusenH',(.7,.66,.97),(2.05,.20,.05),teal,.008)
sk=M('langit');sk.img('sky.png');sk.l(sk.i.outputs[0],sk.b.inputs['Emission Color']);sk.set('Emission Strength',2.0)
def quad(n,p,w,h,m,rx=pi/2,rz=0,curve=0,nx=24):
    def f(b):
        uv=b.loops.layers.uv.new();vs=[[b.verts.new(((i/nx-.5)*w,j*h/8-h/2,curve*(4*(i/nx-.5)**2))) for i in range(nx+1)] for j in range(9)]
        for j in range(8):
            for i in range(nx):
                q=b.faces.new((vs[j][i],vs[j][i+1],vs[j+1][i+1],vs[j+1][i]))
                for lp,(a,c) in zip(q.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))):lp[uv].uv=(a/nx,c/8)
    o=add(n,bm(f),m);o.location=p;o.rotation_euler=(rx,0,rz);return o
quad('langit',(.75,1.7,1.75),3.2,2.4,sk)
for i in range(30):box('bilah',(.75,.60,1.02+i*.048),(1.96,.044,.0035),slat,.001,rot=(math.radians(24+R.uniform(-2,2)),R.uniform(-.004,.004),0),seg=1)
for x in(.05,.62,1.2):cyl('tali',(x,.572,1.7),.0022,1.5,slat,seg=8)
quad('kal',(-.535,.702,1.70),.40,.50,M('kal',0xffffff,.8).img('cal.png'),rz=0,curve=.012);tube('spiral',[(-.735+.02*i,.695,1.955+(.008 if i%2 else -.008)) for i in range(21)],.0025,dark,4)
quad('pos',(-.50,.70,1.27),.24,.24,M('pos',0xffffff,.7).img('pos.png'),rz=.0).rotation_euler=(pi/2,.09,0)
# rak ambang: tanaman, piala
def plant(x,y,z,s=1):
    lathe('pot',(x,y,z),[(0,0),(.055*s,0),(.075*s,.11*s),(.082*s,.115*s),(.082*s,.13*s),(.07*s,.13*s),(.066*s,.11*s),(0,.108*s)],terr)
    for i in range(16):
        a=i*2.4;l=s*R.uniform(.16,.27);t=R.uniform(.25,.75);pts=[(x,y,z+.11*s),(x+math.cos(a)*l*t*.35,y+math.sin(a)*l*t*.35,z+.11*s+l*.6),(x+math.cos(a)*l*t,y+math.sin(a)*l*t,z+.11*s+l*(1.15-t*.45))]
        o=tube('daun',pts,.012*s,green,10,rs=[.5,1.5,.1])
plant(.98,.63,.995,1.0);ball('bola',(.66,.60,1.025),.032,yel);box('radio',(.80,.62,1.03),(.12,.08,.07),M('radio',0xa8683a,.5),.01)
# ---------- meja & benda ----------
DZ=.76;box('meja',(0,-.67,DZ-.03),(2.4,.78,.06),wood,.012);box('laci',(0,-1.03,DZ-.17),(2.4,.04,.22),M('laci',0x6f6a5e,.6).bump(90,.2,.002),.01)
def crt(x,y,rz):
    e=empty('crt',(x,y,DZ));L=[box('cpu',(x,y,DZ+.055),(.42,.40,.11),plas,.012),box('grill',(x+.02,y-.201,DZ+.055),(.30,.01,.07),dplas,.004)]
    for i in range(14):L.append(box('g',(x-.09+i*.013,y-.208,DZ+.055),(.004,.006,.05),dark,.001,seg=1))
    L+= [cyl('leher',(x,y,DZ+.125),.10,.03,dplas),box('mon',(x,y-.10,DZ+.30),(.42,.10,.34),plas,.025,seg=5),box('mon2',(x,y+.06,DZ+.30),(.36,.26,.28),plas,.05,seg=5)]
    for z in(.24,.36):L.append(box('lub',(x+.215,y-.09,DZ+z),(.012,.03,.018),dark,.002))
    L.append(box('stk',(x+.2125,y-.08,DZ+.30),(.004,.05,.035),yel,.001,rot=(.2,0,0)));L.append(box('stk2',(x+.2125,y-.10,DZ+.20),(.004,.04,.04),red,.001,rot=(-.3,0,0)))
    for o in L:par(o,e)
    e.rotation_euler=(0,0,rz)
crt(-.545,-.80,.42)
mx,my=-.20,-.90;lathe('mug',(mx,my,DZ),[(0,.002),(.040,.002),(.043,.006),(.043,.094),(.0455,.097),(.043,.099),(.0395,.096),(.0395,.01),(0,.01)],enam);lathe('mugrim',(mx,my,DZ),[(.0425,.0935),(.0462,.0955),(.0462,.099),(.041,.0995)],blue);tube('mughdl',[(mx+.041,my,DZ+.078),(mx+.072,my,DZ+.072),(mx+.074,my,DZ+.038),(mx+.041,my,DZ+.026)],.0058,M('emw',0xeee6d4,.2,Coat_Weight=.6),rs=[1.2,1,1,1.2])
for i,(c,a,b) in enumerate([(blue,.12,.05),(red,-.18,.1),(yel,.05,-.16),(dark,-.08,-.05)]):o=cyl('pena',(mx+a*.09,my+b*.1,DZ+.095),.0042,.13,c,seg=12,rot=(b*2.2,a*2.2,0));cyl('ujung',o.matrix_basis@V((0,0,.072)),.0042,.014,dark,r2=.001,seg=12,rot=(b*2.2,a*2.2,0))
pts=[];n=52
for i in range(n*8):
    t=i/(n*8);a=t*n*2*pi;x=-.62+.86*t;y=-1.0+.03*math.sin(t*7)+.10*t*t;pts.append((x,y+.011*math.cos(a),DZ+.013+.011*math.sin(a)))
c=D.curves.new('kabel','CURVE');c.dimensions='3D';c.bevel_depth=.0028;c.bevel_resolution=3;s=c.splines.new('POLY');s.points.add(len(pts)-1)
for q,p in zip(s.points,pts):q.co=(*p,1)
add('kabel',c,dark)
for i,(x,y,c_) in enumerate([(.27,-.93,red),(.31,-.90,green),(.245,-.885,yel)]):o=ball('permen',(x,y,DZ+.010),(.016,.011,.010),M('gel%d'%i,[0xd8301f,0x3fa03a,0xe9b020][i],.15,Transmission_Weight=.7,IOR=1.35),rot=(0,0,i*1.1))
box('nota',(.40,-.80,DZ+.012),(.13,.10,.024),M('nota',0xf1d264,.8),.002,rot=(0,0,.3))
# kursi
o=box('kursi',(.03,.27,1.02),(.52,.10,.56),chairm,.05,rot=(-.08,0,0),seg=8)
# ---------- tokoh ----------
HZ=1.40;head=empty('kepala',(0,0,HZ-.22))
def B(p,r):return ball('x',p,r,skin,40)
hd=remesh('kepalaM',[B((0,.01,HZ+.06),(.142,.150,.140)),B((0,-.01,HZ-.075),(.168,.150,.125)),B((.075,-.045,HZ-.085),(.080,.085,.080)),B((-.075,-.045,HZ-.085),(.080,.085,.080)),B((0,-.055,HZ-.135),(.085,.080,.058))],.006,skin,14);par(hd,head)
nk=remesh('leherM',[cyl('x',(0,.02,HZ-.25),.078,.22,skin),B((0,.02,HZ-.36),(.105,.085,.05))],.007,skin,16)
nose=remesh('hidungM',[ball('x',(0,-.185,HZ-.032),(.033,.036,.036),nosem),ball('x',(0,-.160,HZ+.012),(.017,.028,.036),nosem)],.0035,nosem,8);par(nose,head)
for s_ in(-1,1):
    e=remesh('telinga',[B((s_*.176,.02,HZ-.02),(.022,.030,.046)),B((s_*.186,.028,HZ-.005),(.018,.034,.036))],.004,skin,6);par(e,head);par(ball('lubang',(s_*.196,.012,HZ-.012),(.007,.014,.022),nosem),head)
# mata: bola + kelopak setengah bola
eyes=[];lids=[]
def half(n,p,r,m):
    o=add(n,bm(lambda b:(bmesh.ops.create_uvsphere(b,u_segments=48,v_segments=32,radius=r),bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,0),plane_no=(0,0,1),clear_inner=True))),m);o.location=p;q=o.modifiers.new('s','SOLIDIFY');q.thickness=.004;return o
for s_ in(-1,1):
    p=V((s_*.057,-.121,HZ+.026));e=empty('mata',p);par(e,head);w=ball('w',p,.034,white);par(w,e)
    for r_,y_,m_ in((.0165,-.0305,iris),(.0095,-.0335,black)):q=ball('i',p+V((0,y_,0)),(r_,.0045,r_),m_);par(q,e)
    q=ball('kilau',p+V((-.006,-.0385,.007)),.0024,M('kil',0xffffff,.2,Emission_Color=(1,1,1,1),Emission_Strength=2));par(q,e);eyes.append(e)
    u=half('kelopak',p,.0368,skin);par(u,head);u.rotation_euler=(math.radians(-20),0,0);l=half('kelopakb',p,.0362,skin);par(l,head);l.rotation_euler=(math.radians(216),0,0);lids.append((u,l))
# alis dari helai
def curvesobj(n,strands,rad,m,taper=True):
    c=D.hair_curves.new(n);c.add_curves([len(s) for s in strands]);co=np.array([p for s in strands for p in s],dtype='f').reshape(-1);c.attributes['position'].data.foreach_set('vector',co) if 'position' in c.attributes else c.points.foreach_set('position',co)
    a=c.attributes.get('radius') or c.attributes.new('radius','FLOAT','POINT');a.data.foreach_set('value',np.concatenate([[rad*(1-.75*(i/(len(s)-1))**2) if taper else rad for i in range(len(s))] for s in strands]).astype('f'));o=D.objects.new(n,c);col.objects.link(o);c.materials.append(m);return o
hm=D.materials.new('rambut');hm.use_nodes=True;tr=hm.node_tree;tr.nodes.clear();h=tr.nodes.new('ShaderNodeBsdfHairPrincipled');out=tr.nodes.new('ShaderNodeOutputMaterial');tr.links.new(h.outputs[0],out.inputs[0]);h.parametrization='COLOR';h.inputs['Color'].default_value=lin(0x3a2015);h.inputs['Roughness'].default_value=.32;h.inputs['Radial Roughness'].default_value=.45
brows=[]
for s_ in(-1,1):
    st=[]
    for i in range(420):
        t=R.random();x=s_*(.022+.075*t);z=HZ+.088+.012*math.sin(t*pi*.9)-.006*t+R.gauss(0,.0045)*(1-.5*t);y=-.150+.030*t*t-.004;d=V((s_*.018,.0025,.007*(1-2*t)+.002));st.append([V((x,y,z))+d*k/3+V((0,-.003*math.sin(k),0)) for k in range(4)])
    e=empty('alis',(s_*.058,-.15,HZ+.09));par(e,head);o=curvesobj('alisM',st,.0012,hm);par(o,e);brows.append(e)
mouth=tube('mulut',[(-.036,-.146,HZ-.108),(-.016,-.1590,HZ-.117),(.014,-.1600,HZ-.116),(.052,-.139,HZ-.092)],.0042,lip,rs=[.5,1,1,.6]);par(mouth,head)
# rambut keriting: gumpalan helai spiral yang berakar di tengkorak
cap=ball('kulitkepala',(0,.018,HZ+.066),(.142,.150,.141),M('akar',0x21130c,.9));par(cap,head)
cen=V((0,.018,HZ+.062));strs=[];N=430
for i in range(N):
    z=1-(i+.5)/N*1.28;a=i*2.39996;q=math.sqrt(max(0,1-z*z));d=V((q*math.cos(a),q*math.sin(a),z))
    front=-d.y
    if front>.25 and d.z<.52+.10*math.sin(d.x*9):continue
    if d.z<-.10 and d.y<.1:continue
    if abs(d.x)>.8 and d.z<.12 and d.y<.25:continue
    root=cen+V((d.x*.143,d.y*.150,d.z*.142));ln=R.uniform(.075,.125)*(1.15 if d.z>.45 else .72);rad=R.uniform(.010,.017);turn=R.uniform(1.6,2.8);ph=R.uniform(0,6.28);dr=(d+V((R.gauss(0,.28),R.gauss(0,.28)-.12*max(0,d.z),R.gauss(0,.2)))).normalized()
    u=dr.orthogonal().normalized();v=dr.cross(u)
    for k in range(34):
        oa=R.uniform(0,6.28);ob=.0060*math.sqrt(R.random());jit=R.uniform(.9,1.1);pj=R.gauss(0,.14);s=[]
        for j in range(22):
            t=j/21;g=min(1,t*3);an=ph+pj+turn*2*pi*t;pp=root+dr*(ln*jit*t)+V((0,0,-.05*t*t*(1-d.z)*.8))+(u*math.cos(an)+v*math.sin(an))*rad*g+(u*math.cos(oa)+v*math.sin(oa))*ob*(1-.35*t);s.append(pp)
        strs.append(s)
hair=curvesobj('rambutM',strs,.00062,hm);par(hair,head);print('helai',len(strs))
# badan
bod=lathe('badan',(0,.05,.66),[(.200,0),(.215,.10),(.222,.22),(.215,.32),(.185,.40),(.135,.445),(.100,.462)],sweat,96);bod.scale=(1.12,.80,1)
def ring(n,p,R0,r0,m,sx=1,sy=1,rot=None,seg=80):
    def f(b):
        uv=b.loops.layers.uv.new();K=14;vs=[[b.verts.new(((R0+r0*math.cos(2*pi*j/K))*math.cos(2*pi*i/seg)*sx,(R0+r0*math.cos(2*pi*j/K))*math.sin(2*pi*i/seg)*sy,r0*1.5*math.sin(2*pi*j/K))) for j in range(K)] for i in range(seg)]
        for i in range(seg):
            for j in range(K):
                q=b.faces.new((vs[i][j],vs[(i+1)%seg][j],vs[(i+1)%seg][(j+1)%K],vs[i][(j+1)%K]))
                for lp,(a,c) in zip(q.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))):lp[uv].uv=(a/seg,c/K)
    o=add(n,bm(f),m);o.location=p
    if rot:o.rotation_mode='QUATERNION';o.rotation_quaternion=rot
    return o
ring('kerah',(0,.035,1.125),.103,.017,rib,1.05,.88)
# lengan sebagai tabung ber-UV, pergelangan, tangan; dibangun terhadap kertas (dianimasikan bersama)
PW,PH=.47,.257
hold=empty('pegang',(0,-.46,.965))
pap=quad('kertas',(0,-.46,.965),PW,PH,papm,rx=pi/2-.10,curve=.018);pap.modifiers.new('s','SOLIDIFY').thickness=.0025;par(pap,hold)
def sweep(n,f,rad,m,ns=40,seg=40):
    me=D.meshes.new(n);vs=[];uvs=[]
    fr=[(i,j) for i in range(ns) for j in range(seg)];me.from_pydata([(0,0,0)]*(ns+1)*(seg+1) ,[],[(i*(seg+1)+j,i*(seg+1)+j+1,(i+1)*(seg+1)+j+1,(i+1)*(seg+1)+j) for i,j in fr]);uv=me.uv_layers.new();
    for q,(i,j) in zip(me.polygons,fr):
        for li,(a,b) in zip(q.loop_indices,((i,j),(i,j+1),(i+1,j+1),(i+1,j))):uv.data[li].uv=(b/seg,a/ns)
    o=add(n,me,m);o['s']=1;return o
def setsweep(o,p0,p1,p2,r0,r1,ns=40,seg=40):
    co=[]
    for i in range(ns+1):
        t=i/ns;c=p0*(1-t)**2+p1*2*t*(1-t)+p2*t*t;d=((p1-p0)*(1-t)+(p2-p1)*t).normalized();u=d.cross(V((0,0,1))).normalized();v=u.cross(d);r=r0+(r1-r0)*t+.006*math.sin(t*19)*math.exp(-((t-.55)/.2)**2)
        for j in range(seg+1):a=2*pi*j/seg;co+=list(c+(u*math.cos(a)+v*math.sin(a))*r)
    o.data.vertices.foreach_set('co',co);o.data.update()
arms=[];cuffs=[]
def capsule(a,b,r):return tube('x',[a,(V(a)+V(b))/2,b],r,skin,8)
for s_ in(-1,1):
    x=s_*(PW/2+.018);y=-.448;z=.945;L=[ball('x',(x+s_*.012,y+.012,z),(.034,.030,.044),skin)]
    for k in range(3):zz=z+.030-k*.029;L+=[capsule((x+s_*.018,y+.022,zz),(x-s_*.040,y+.030,zz+.004),.0128),ball('x',(x-s_*.044,y+.030,zz+.004),.0132,skin)]
    L+=[capsule((x+s_*.008,y-.012,z+.022),(x-s_*.042,y-.036,z+.030),.0135),ball('x',(x-s_*.044,y-.037,z+.030),.0148,skin)]
    h_=remesh('tangan',L,.0036,skin,5);par(h_,hold);wr=V((x+s_*.034,y+.030,z-.030));arms.append((sweep('lengan',None,.05,sleeve),s_,wr));c_=ring('manset',wr,.036,.010,rib);cuffs.append(c_)
def pose(dz=0,dy=0,tilt=0,yaw=0,nod=0,roll=0,look=(0,0),lid=0,brow=(0,0),smile=0):
    hold.location=(0,-.46+dy,.965+dz);hold.rotation_euler=(0,tilt,0);C.view_layer.update();mw=Matrix.Translation(hold.location)@Matrix.Rotation(tilt,4,'Y')@Matrix.Translation(-V((0,-.46,.965)))
    for (o,s_,wr),c_ in zip(arms,cuffs):
        w=mw@wr;p0=V((s_*.095,.055,1.015));p1=V((s_*.395,-.02,min(.93,.84+dz*.5)));setsweep(o,p0,p1,w,.088,.040);d=(w-p1).normalized();c_.location=w;c_.rotation_mode='QUATERNION';c_.rotation_quaternion=V((0,0,1)).rotation_difference(d)
    head.rotation_euler=(nod,roll,yaw)
    for e in eyes:e.rotation_euler=(look[1],0,look[0])
    for u,l in lids:u.rotation_euler[0]=math.radians(-18+42*lid);l.rotation_euler[0]=math.radians(218-14*lid)
    for e,b_ in zip(brows,brow):e.location.z=HZ+.09+b_*.016;e.rotation_euler=(0,0,0)
# ---------- cahaya & kamera ----------
def area(n,p,tgt,size,e,c):
    l=D.lights.new(n,'AREA');l.size=size;l.energy=e;l.color=c;o=D.objects.new(n,l);col.objects.link(o);o.location=p;o.rotation_euler=(V(tgt)-V(p)).to_track_quat('-Z','Y').to_euler();return o
area('kunci',(-1.5,-1.7,2.3),(0,-.1,1.25),.7,46,(1,.86,.70));area('isi',(1.7,-1.9,1.5),(0,0,1.2),1.6,11,(.72,.84,1));area('tepi',(.95,.50,1.95),(0,0,1.45),.5,26,(1,.90,.76));area('tepi2',(-.8,.55,1.9),(0,0,1.45),.35,9,(.75,.88,1))
w=D.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.75,1);w.node_tree.nodes['Background'].inputs[1].default_value=.16
cd=D.cameras.new('k');cam=D.objects.new('k',cd);col.objects.link(cam);S.camera=cam;cd.lens=58;cd.sensor_fit='VERTICAL';cd.sensor_height=36;cd.dof.use_dof=True;cd.dof.aperture_fstop=3.4
def camera(p,t):cam.location=p;cam.rotation_euler=(V(t)-V(p)).to_track_quat('-Z','Y').to_euler();cd.dof.focus_distance=(V((0,-.17,1.40))-V(p)).length
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=6;S.cycles.transparent_max_bounces=6;S.cycles.caustics_reflective=S.cycles.caustics_refractive=False;S.render.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
def shoot(f,w=540,spp=48):
    S.render.resolution_x=w;S.render.resolution_y=w*16//9;S.cycles.samples=spp;S.render.image_settings.file_format='PNG';S.render.filepath=f;t=time.time();bpy.ops.render.render(write_still=True);return time.time()-t
CAM=((.07,-2.45,1.37),(-.012,0,1.205))
if __name__=='__main__':
    w,spp=int(sys.argv[1]),int(sys.argv[2]);pose(look=(-.0,0),brow=(0,.8));camera(*CAM);print('waktu',shoot(P+'out/a.png',w,spp))
