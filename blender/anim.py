import sys
sys.argv=['x']+sys.argv[1:]
exec(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'scene.py')).read().split("if __name__")[0])
w,spp,a,b=map(int,sys.argv[1:5]);tag=sys.argv[5];FPS=12
def ss(a,b,t):t=min(1,max(0,(t-a)/(b-a)));return t*t*(3-2*t)
def bl(t,c):return max(0,1-abs(t-c)/.11)
S.cycles.adaptive_threshold=.05
for f in range(a,b):
    t=f/FPS;up=ss(.12,.50,t);ov=.018*math.sin(pi*min(1,max(0,(t-.50)/.25)));fw=ss(.38,.62,t);sh=.004*math.sin(t*30)*ss(.6,.7,t)*(1-ss(1.0,1.2,t))
    lk=ss(.65,.8,t);k=ss(1.65,1.85,t);nod=.10*(1-ss(.45,.75,t))+.05*math.sin(pi*min(1,max(0,(t-2.2)/.5)))
    pose(dz=-.27*(1-up)+ov+sh,dy=.255*(1-fw),tilt=.03*math.sin(t*3)*fw,yaw=-.05+.09*ss(1.6,1.95,t),nod=nod,roll=.07*k,look=(-.05*k,.35*(1-lk)),lid=max(bl(t,.62),bl(t,1.42),bl(t,2.72),.25*(1-lk)),brow=(-.1+.1*k,.2+1.1*k))
    camera((CAM[0][0],CAM[0][1]+.10*t/3,CAM[0][2]),CAM[1]);print('F',f,round(shoot(P+'out/%s%03d.png'%(tag,f),w,spp),1),flush=True)
