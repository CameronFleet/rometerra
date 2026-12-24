import bpy,json,numpy as np,math,random,sys,os
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__));A=sys.argv[sys.argv.index('--')+1:];W=int(A[0]);SPP=int(A[1]);which=A[2].split(',');moods=A[3].split(',')
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;random.seed(7)
M=json.load(open(D+'/geo/geo.json'));B=open(D+'/geo/geo.bin','rb').read()
def mat(name,vc=None,glow=True):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
    if vc is None:
        a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='c';n.links.new(a.outputs['Color'],b.inputs['Base Color'])
        g=n.nodes.new('ShaderNodeVertexColor');g.layer_name='g';b.inputs['Emission Color'].default_value=(1,.45,.12,1);k=n.nodes.new('ShaderNodeMath');k.operation='MULTIPLY';k.name='K';k.inputs[1].default_value=0
        n.links.new(g.outputs['Color'],k.inputs[0]);n.links.new(k.outputs[0],b.inputs['Emission Strength'])
    else:b.inputs['Base Color'].default_value=(*vc,1)
    return m
STONE=mat('stone')
mesh={}
def geo(k):
    if k in mesh:return mesh[k]
    q=M[k];n,m,o=q['n'],q['m'],q['at'];v=np.frombuffer(B,'<f4',n*3,o).reshape(-1,3);c=np.frombuffer(B,'<f4',n*4,o+n*12).reshape(-1,4);i=np.frombuffer(B,'<u4',m,o+n*28)
    me=bpy.data.meshes.new(k);me.vertices.add(n);me.vertices.foreach_set('co',np.stack([v[:,0],-v[:,2],v[:,1]],1).astype('f4').ravel())
    me.loops.add(m);me.loops.foreach_set('vertex_index',i.astype('i4'));me.polygons.add(m//3);me.polygons.foreach_set('loop_start',np.arange(0,m,3,dtype='i4'))
    me.update(calc_edges=True)
    for name,col in(('c',np.concatenate([c[:,:3],np.ones((n,1))],1)),('g',np.repeat(c[:,3:],4,1))):
        a=me.attributes.new(name,'FLOAT_COLOR','POINT');a.data.foreach_set('color',col.astype('f4').ravel())
    me.materials.append(STONE);mesh[k]=me;return me
layers={k:[] for k in 'RABCDEH'}
def add(L,k,x,d,z=0,yaw=0,s=1):
    o=bpy.data.objects.new(k,geo(k));o.location=(x,d,z);o.rotation_euler=(0,0,yaw);o.scale=(s,)*3 if not isinstance(s,tuple) else s;S.collection.objects.link(o);layers[L].append(o);return o
def raw(L,name,vs,fs,m):
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.materials.append(m);o=bpy.data.objects.new(name,me);S.collection.objects.link(o);layers[L].append(o);return o
GREEN=mat('green',(.075,.12,.035));CYP=mat('cyp',(.035,.075,.035));BARK=mat('bark',(.12,.07,.04));ROCK=mat('rock',(.42,.3,.19));GRASS=mat('grass',(.2,.24,.08));HILL=mat('hill',(.16,.17,.12))
import bmesh
def blob(sub,sc,j,cone=False):
    bm=bmesh.new()
    if cone:bmesh.ops.create_cone(bm,cap_ends=True,segments=7,radius1=1,radius2=.05,depth=2)
    else:bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    vs=[tuple(c*k*(1+random.uniform(-j,j)) for c,k in zip(v.co,sc)) for v in bm.verts];fs=[[v.index for v in f.verts] for f in bm.faces];bm.free();return vs,fs
def pine(L,x,d,z,h):
    r=h*.07;raw(L,'trunk',[(x+a*r,d+b*r,z+c) for c in(0,h*.72) for a,b in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],BARK)
    for q in range(3):
        vs,fs=blob(2,(h*.42,h*.36,h*.13),.13);ox=random.uniform(-.2,.2)*h;raw(L,'crown',[(x+ox+a,d+b,z+h*(.76+.07*q)+c) for a,b,c in vs],fs,GREEN)
def cypress(L,x,d,z,h):
    vs,fs=blob(0,(h*.12,h*.12,h*.5),.08,True);raw(L,'cyp',[(x+a,d+b,z+h*.52+c) for a,b,c in vs],fs,CYP)
def mound(L,x,d,rx,ry,h,m,top=.55,n=13,base=-30):
    rings=[(1.25,base),(1,h*.12),(.82,h*.55),(top+.04,h*.97),(top,h)];vs=[];fs=[]
    for r,z in rings:
        for i in range(n):
            a=2*math.pi*i/n;j=1+random.uniform(-.07,.07);vs.append((x+rx*r*j*math.cos(a),d+ry*r*j*math.sin(a),z+(random.uniform(-.05,.05)*h if 0<z<h*.9 else 0)))
    for k in range(len(rings)-1):
        for i in range(n):
            a,b=k*n+i,k*n+(i+1)%n;fs+=[(a,b,b+n),(a,b+n,a+n)]
    fs.append([(len(rings)-1)*n+i for i in range(n)]);raw(L,'mound',vs,fs,m)
HOUSE=['balcony','tower','towerLow','leaning','upright','balconyLow','cottage']
# --- D: the sleeping roofs nearest us. A street opens in the middle, so the eye goes in.
for row,(d,z,s) in enumerate([(150,-16,1.0),(178,-15,1.0),(205,-14,1.0),(232,-12,1.0),(262,-9,1.0),(296,-7,1.0),(322,-7,1.0),(346,-6,1.0)]):
    x=-120+row*5
    while x<122:
        k=random.choice(HOUSE[:6]);w=(M[k]['hi'][0]-M[k]['lo'][0]);c=x+w/2
        if not(abs(c-(1+row*1.6))<(7+row*1.7)):add('D',k,c,d+random.uniform(-3,3),z+random.uniform(-2.5,2.5)+(abs(c)*.05),random.choice([0,0,0,math.pi,math.pi/2,-math.pi/2])+random.uniform(-.09,.09))
        x+=w+random.uniform(-.6,1.6)
pine('D',-27,196,-13,29);pine('D',47,236,-10,27);cypress('D',22,226,-10,24);cypress('D',27,229,-10,19);pine('D',-88,250,-6,28);cypress('D',95,240,-6,24)
for d in(236,262,290,318):
    add('D','g-statue',-7-(d-236)*.05,d,-13,0,1.7);add('D','g-statue',12+(d-236)*.05,d,-13,0,1.7)
# --- C: the Forum's temples and the houses behind the roofs
add('C','castor',-24,372,3,math.radians(-28),1.35);add('C','saturn',30,402,2,math.radians(22),1.3);add('C','divi',84,410,2,math.radians(-14),1.2);add('C','divi',-112,400,2,math.radians(16),1.1)
for row,(d,z) in enumerate([(395,-3),(425,0),(450,2)]):
    x=-190
    while x<190:
        k=random.choice(HOUSE);w=(M[k]['hi'][0]-M[k]['lo'][0])*1.1
        if row or not(-46<x<56 or 66<x<104 or -130<x<-94):add('C',k,x+w/2,d,z+random.uniform(-2,3),random.choice([0,math.pi,math.pi/2])+random.uniform(-.1,.1),1.1)
        x+=w+random.uniform(0,5)
add('C','g-obelisk',5,372,3,0,1.9)
for x,d,h in((60,395,24),(66,398,19),(-62,390,27),(-70,392,20),(118,400,26)):cypress('C',x,d,-1,h)
pine('C',-84,398,0,27);pine('C',146,410,0,28)
# --- B: the Capitol on its rock. E: the Colosseum behind it
mound('B',-46,640,60,54,56,ROCK,.86,17);mound('B',-50,628,86,66,26,GRASS,.7,15)
add('B','capitol',-46,640,55,math.radians(20),1.12)
for i,(x,d,z) in enumerate(((-104,590,18),(-86,578,20),(-68,574,21),(-50,570,21),(-32,572,20),(-14,578,19),(2,590,16),(-96,566,8),(-77,556,9),(-58,551,9),(-40,549,9),(-21,553,9),(-3,560,8),(15,574,7),(-116,578,7))):add('B',HOUSE[(i*5)%7],x,d,z,random.choice([0,0,math.pi,math.pi/2])+random.uniform(-.12,.12),1.15)
for x,d,z,h in((9,606,24,26),(17,600,16,30),(-78,583,22,20),(-24,584,24,22)):cypress('B',x,d,z,h)
pine('B',-90,604,36,30);pine('B',2,606,30,30);pine('B',-60,566,14,22)
add('E','colosseum',74,770,4,math.radians(-14),1.12)
for x,h in((16,36),(176,38),(196,30),(-150,40),(-172,34)):pine('E',x,665,2,h)
x=-300
while x<300:
    k=random.choice(HOUSE)
    if not(-120<x<0):add('E',k,x,640+random.uniform(-12,12),random.uniform(0,7),random.choice([0,math.pi,math.pi/2]),1.25)
    x+=15
# --- H: the plain, asleep between the Forum and the aqueduct: there from the start
rh=random.Random(21)
gz=lambda d:-9+42*(d-330)/820
for d,n,sc in((505,17,1.2),(560,17,1.2),(625,17,1.25),(700,17,1.3),(790,18,1.35),(890,18,1.4)):
    span=d*.62
    for i in range(n):
        x=-span/2+span*(i+.5)/n+rh.uniform(-.3,.3)*span/n
        if rh.random()<.84:add('H',rh.choice(HOUSE),x,d+rh.uniform(-20,20),gz(d)-.5,rh.choice([0,0,math.pi,math.pi/2])+rh.uniform(-.2,.2),sc)
for i in range(15):
    d=rh.uniform(520,930);x=rh.uniform(-.3,.3)*d;(pine if i%3 else cypress)('H',x,d,gz(d)-1,rh.uniform(22,32))
# --- A: the aqueduct and the wall, against the hills
for x in range(-420,421):
    if x%9==0:
        for t in range(2):
            pass
q=M['b-bridges-aqspan'];w=q['hi'][0]-q['lo'][0];ph=M['b-bridges-aqpier']['hi'][1]
s=3.1;x=-430
while x<430:
    d=1010+x*.35;add('A','b-bridges-aqspan',x,d,34,math.atan(.35),s);add('A','b-bridges-aqpier',x+w*s/2,d+w*s/2*.35,34,math.atan(.35),s);x+=(w-.35)*s*math.cos(math.atan(.35))
print('AQ',q,M['b-bridges-aqpier'])
def ridge(d,h0,amp,step,m,L='R',seed=1):
    r=random.Random(seed);n=int(2400/step);vs=[];fs=[]
    for i in range(n+1):
        X=-1200+i*step;t=h0+amp*(math.sin(X*.0042+seed)+.55*math.sin(X*.011+seed*2.3)+.18*r.uniform(-1,1))
        vs+=[(X,d-150+r.uniform(-25,25),-20),(X+r.uniform(-.3,.3)*step,d-60+r.uniform(-25,25),t*.55+r.uniform(-4,4)),(X,d,t)]
    for i in range(n):
        a=i*3
        for k in(0,1):fs+=[(a+k,a+k+3,a+k+4),(a+k,a+k+4,a+k+1)]
    raw(L,'ridge',vs,fs,m)
ridge(1500,62,16,42,HILL,seed=2);ridge(2300,112,30,60,HILL,seed=5)
# ground
G=mat('ground',(.44,.32,.2))
for L,z,z1,d0,d1 in(('D',-16,-13,60,362),('C',-15,-2,150,470),('H',-9,33,330,1150),('R',-13,14,200,1400)):raw(L,'g',[(-900,d0,z),(900,d0,z),(900,d1,z1),(-900,d1,z1)],[(0,1,2,3)],G)
# camera: a long lens, a little above the roofs
cam=bpy.data.cameras.new('c');cam.angle=math.radians(31);cam.clip_end=6000;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);co.location=(0,0,52);co.rotation_euler=(math.radians(90),0,0);cam.shift_y=float(A[4]) if len(A)>4 else -.01;S.camera=co
S.render.resolution_x=W;S.render.resolution_y=int(W*.56);S.render.engine='CYCLES';C=S.cycles;C.samples=SPP;C.use_denoising=True;C.max_bounces=4
try:
    P=bpy.context.preferences.addons['cycles'].preferences;P.compute_device_type='METAL';P.get_devices();[setattr(x,'use',True) for x in P.devices];C.device='GPU'
except Exception as e:print(e)
S.render.film_transparent=True;S.view_settings.view_transform='AgX';S.render.image_settings.color_mode='RGBA';S.render.threads_mode='FIXED';S.render.threads=3
W0=bpy.data.worlds.new('w');S.world=W0;W0.use_nodes=True;bg=W0.node_tree.nodes['Background']
sl=bpy.data.lights.new('s','SUN');so=bpy.data.objects.new('s',sl);S.collection.objects.link(so)
def mood(m):
    if m=='dawn':
        sl.energy=11;sl.color=(1,.52,.2);sl.angle=.03;so.rotation_euler=Vector((.93,.13,-.25)).to_track_quat('-Z','Y').to_euler();bg.inputs[0].default_value=(.50,.42,.62,1);bg.inputs[1].default_value=.62;k=1.2;S.view_settings.exposure=0;S.view_settings.look='AgX - Medium High Contrast'
    else:
        sl.energy=.34;sl.color=(.5,.65,1);so.rotation_euler=Vector((-.5,.5,-.7)).to_track_quat('-Z','Y').to_euler();bg.inputs[0].default_value=(.12,.2,.45,1);bg.inputs[1].default_value=.13;k=7.5;S.view_settings.exposure=0;S.view_settings.look='None'
    STONE.node_tree.nodes['K'].inputs[1].default_value=k
for m in moods:
    mood(m)
    for L in which:
        for k,os_ in layers.items():
            for o in os_:o.visible_camera=(L=='all' or k==L)
        S.render.filepath=f'{D}/r/{m}-{L}.png';bpy.ops.render.render(write_still=True)
