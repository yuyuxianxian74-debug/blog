"""Blender 4.3+: blender -b -t 8 --python build_typewriter.py -- --draft
No downloaded model, no external assets. Textures and legends generated here.
"""
import bpy, math, json, sys, os, argparse, struct
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from mathutils import Vector
from math import sin, cos, pi
P=argparse.ArgumentParser();P.add_argument('--draft',action='store_true');P.add_argument('--no-render',action='store_true');P.add_argument('--cycles',action='store_true');P.add_argument('--samples',type=int,default=64);P.add_argument('--reuse-textures',action='store_true')
args=P.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
OUT=Path(__file__).resolve().parent;TEX=OUT/'textures';TEX.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for block in list(bpy.data.materials):bpy.data.materials.remove(block)
rng=np.random.default_rng(8031)
ROWS=[['1','2','3','4','5','6','7','8','9','0'],['Q','W','E','R','T','Y','U','I','O','P'],['A','S','D','F','G','H','J','K','L',';'],['Z','X','C','V','B','N','M',',','.','/']]
GLYPHS=[c for row in ROWS for c in row]+['TAB','SHIFT','BACK','LOCK']
SLOTS={c:i for i,c in enumerate(GLYPHS)}
TILES={'nickel':(1024,0,512,512),'steel':(1536,0,512,512),'rubber':(1024,512,512,512),'bakelite':(1536,512,512,512),'ribbon':(1024,1024,512,512),'red':(1536,1024,512,512),'badge':(0,1024,1024,256),'underside':(0,1536,512,512),'ivory':(512,1536,512,512),'agedsteel':(1024,1536,512,512)}
def smooth_noise(n,scale=1):
 a=rng.integers(0,256,(n,n),dtype=np.uint8);a=np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(scale))).astype(np.float32);return (a-a.mean())/(a.std()+1e-6)
def save(a,name):Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(TEX/name,optimize=True)
def make_textures():
 n=1024;fine=smooth_noise(n,.6);broad=smooth_noise(n,18)
 base=np.zeros((n,n,3),np.float32);base[:]=[237,226,206];base+=(broad*.30+fine*.12)[:,:,None];save(base,'enamel_basecolor.png')
 orm=np.zeros((n,n,3),np.float32);orm[:,:,0]=255;orm[:,:,1]=82+fine*.9+broad*.9;save(orm,'enamel_orm.png')
 # Restrained tangent-space orange-peel, without baked illumination.
 h=smooth_noise(n,1);gy,gx=np.gradient(h);normal=np.zeros((n,n,3),np.float32);normal[:,:,0]=128-gx*1.0;normal[:,:,1]=128-gy*1.0;normal[:,:,2]=255;save(normal,'enamel_normal.png')
 n=2048;base=np.zeros((n,n,3),np.float32);base[:]=[24,25,24];orm=np.zeros_like(base);orm[:,:,0]=255;orm[:,:,1]=95;normal=np.zeros_like(base);normal[:]=[128,128,255]
 def fill(rect,col,rough,metal,mode=''):
  x,y,w,h=rect;noise=smooth_noise(max(w,h),1)[:h,:w];base[y:y+h,x:x+w]=np.array(col)[None,None,:]+noise[:,:,None]*.35;orm[y:y+h,x:x+w,1]=rough*255+noise*1.0;orm[y:y+h,x:x+w,2]=metal*255
  if mode=='rubber':
   yy,xx=np.mgrid[:h,:w];height=np.sin(xx*.65)*.4+noise*.45;dy,dx=np.gradient(height);normal[y:y+h,x:x+w,0]=128-dx*5;normal[y:y+h,x:x+w,1]=128-dy*3
  if mode=='metal':
   lines=smooth_noise(w,2)[0,:];orm[y:y+h,x:x+w,1]+=lines[None,:]*2
  if mode=='cloth':
   yy,xx=np.mgrid[:h,:w];weave=(np.sin(xx*pi/2)*np.sin(yy*pi/2));normal[y:y+h,x:x+w,0]=128+weave*2;normal[y:y+h,x:x+w,1]=128-weave*2
 fill(TILES['nickel'],[188,193,195],.25,.98,'metal');fill(TILES['steel'],[68,72,75],.43,.90,'metal');fill(TILES['rubber'],[20,21,20],.78,0,'rubber');fill(TILES['bakelite'],[24,25,23],.30,0);fill(TILES['ribbon'],[19,13,18],.88,0,'cloth');fill(TILES['red'],[126,28,27],.34,0);fill(TILES['underside'],[38,40,39],.66,.65);fill(TILES['ivory'],[231,222,203],.35,0);fill(TILES['agedsteel'],[158,158,151],.36,.94,'metal')
 img=Image.fromarray(np.clip(base,0,255).astype(np.uint8));draw=ImageDraw.Draw(img)
 ink_mask=Image.new('L',(n,n),0);ink_draw=ImageDraw.Draw(ink_mask)
 font_paths=['/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf','/usr/share/fonts/truetype/liberation2/LiberationMono-Regular.ttf']
 fontfile=next((f for f in font_paths if Path(f).exists()),None)
 def font(size):return ImageFont.truetype(fontfile,size) if fontfile else ImageFont.load_default()
 for i,c in enumerate(GLYPHS):
  x=(i%8)*128;y=(i//8)*128
  draw.rectangle((x,y,x+127,y+127),fill=(231,222,203));f=font(48 if len(c)==1 else 21);draw.text((x+64,y+65),c,font=f,fill=(43,41,35),anchor='mm',stroke_width=0)
  ink_draw.text((x+64,y+65),c,font=f,fill=255,anchor='mm',stroke_width=0)
  if c.isdigit():draw.text((x+64,y+29),')!@#$%^&*('[int(c)],font=font(20),fill=(57,54,46),anchor='mm');ink_draw.text((x+64,y+29),')!@#$%^&*('[int(c)],font=font(20),fill=255,anchor='mm')
  orm[y:y+128,x:x+128,1]=.35*255;orm[y:y+128,x:x+128,2]=0
 draw.rectangle((0,1024,1023,1279),fill=(25,29,28));draw.text((512,1152),'A T E L I E R',font=font(105),fill=(221,219,201),anchor='mm')
 # Matte printing ink has its own roughness footprint, aligned with the letter texture.
 ink=np.asarray(ink_mask,dtype=np.float32)/255.0
 orm[:,:,1]=orm[:,:,1]*(1-ink)+132*ink
 save(np.asarray(img),'mechanics_basecolor.png');save(orm,'mechanics_orm.png');save(normal,'mechanics_normal.png')
if not args.reuse_textures or not all((TEX/name).exists() for name in ['enamel_basecolor.png','enamel_orm.png','enamel_normal.png','mechanics_basecolor.png','mechanics_orm.png','mechanics_normal.png']):make_textures()
def srgb(h):
 vs=[int(h[i:i+2],16)/255 for i in (0,2,4)];return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in vs)
def image(name,noncolor=False):
 im=bpy.data.images.load(str(TEX/name),check_existing=True);im.colorspace_settings.name='Non-Color' if noncolor else 'sRGB';im.pack();return im
def pbr(name,prefix,coat=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.22
 uv=n.new('ShaderNodeUVMap');uv.uv_map='UVMap'
 def tex(file,noncolor):
  t=n.new('ShaderNodeTexImage');t.image=image(file,noncolor);l.new(uv.outputs['UV'],t.inputs['Vector']);return t
 al=tex(prefix+'_basecolor.png',False);l.new(al.outputs['Color'],p.inputs['Base Color'])
 orm=tex(prefix+'_orm.png',True);sep=n.new('ShaderNodeSeparateColor');l.new(orm.outputs['Color'],sep.inputs['Color']);l.new(sep.outputs['Green'],p.inputs['Roughness']);l.new(sep.outputs['Blue'],p.inputs['Metallic'])
 nm=tex(prefix+'_normal.png',True);nn=n.new('ShaderNodeNormalMap');nn.inputs['Strength'].default_value=1.0;l.new(nm.outputs['Color'],nn.inputs['Color']);l.new(nn.outputs['Normal'],p.inputs['Normal']);return m
paint=pbr('Warm ivory enamel | UV PBR','enamel',.24);atlas=pbr('Mechanical atlas | UV PBR','mechanics',0)
def group(name,parent=None,loc=(0,0,0)):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.parent=parent;o.location=loc;return o
root=group('Typewriter');body=group('Body',root);kb=group('Keyboard',root);keys=group('Keys',kb);car=group('Carriage',root,(0,.113,.126));mech=group('Mechanics',root)
root['units']='meters';root['axes']='glTF: +Y up, +Z front, X right';root['assetVersion']='5.0';root['design']='Original portable typewriter design; reference-inspired, not a branded replica'
def mesh(name,v,f,mat,parent,uv=None,smooth=True):
 d=bpy.data.meshes.new(name);d.from_pydata(v,[],f);d.update();o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.parent=parent;d.materials.append(mat)
 for p in d.polygons:p.use_smooth=smooth
 layer=d.uv_layers.new(name='UVMap')
 if uv:
  for poly in d.polygons:
   for li in poly.loop_indices:layer.data[li].uv=uv[d.loops[li].vertex_index]
 return o
def uv_atlas(o,tile):
 o['atlasTile']=tile
 x,y,w,h=TILES[tile];d=o.data;uv=d.uv_layers.get('UVMap') or d.uv_layers.new(name='UVMap')
 # Dominant-axis planar mapping in each polygon, padded to stay in the atlas cell.
 coords=[v.co for v in d.vertices];mn=[min(p[i] for p in coords) for i in range(3)];mx=[max(p[i] for p in coords) for i in range(3)]
 for p in d.polygons:
  axis=max(range(3),key=lambda i:abs(p.normal[i]));axes=[i for i in range(3) if i!=axis]
  for li in p.loop_indices:
   co=d.vertices[d.loops[li].vertex_index].co;a,b=[(co[i]-mn[i])/max(mx[i]-mn[i],1e-8) for i in axes];uv.data[li].uv=((x+w*(.06+.88*a))/2048,1-(y+h*(.06+.88*b))/2048)
 return o
def bevel(o,w=.001,seg=3):
 m=o.modifiers.new('Manufactured edge bevel','BEVEL');m.width=w;m.segments=seg
 n=o.modifiers.new('Area weighted normals','WEIGHTED_NORMAL');n.keep_sharp=True;return o
def box(name,loc,size,parent,tile='steel',mat=None,r=.0006):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.parent=parent;o.data.materials.append(mat or atlas)
 if mat!=paint:uv_atlas(o,tile)
 if r:bevel(o,r,3)
 return o
def lathe(name,profile,parent,tile='steel',segments=32,cap=True):
 v=[];uv=[]
 for z,r in profile:
  for i in range(segments):t=2*pi*i/segments;v.append((r*cos(t),r*sin(t),z));uv.append((i/segments,z))
 f=[]
 for j in range(len(profile)-1):
  for i in range(segments):k=(i+1)%segments;f.append((j*segments+i,j*segments+k,(j+1)*segments+k,(j+1)*segments+i))
 if cap:f.extend([tuple(reversed(range(segments))),tuple((len(profile)-1)*segments+i for i in range(segments))])
 o=mesh(name,v,f,atlas,parent);uv_atlas(o,tile)
 for p in o.data.polygons:
  if len(p.vertices)>4:p.use_smooth=False
 return o
def cyl(name,loc,r,d,parent,tile='steel',axis='Z',segments=32):
 # Profile creates a clean edge radius, with flat end faces.
 b=min(.00045,r*.08,d*.20);o=lathe(name,[(-d/2,r-b),(-d/2+b,r),(d/2-b,r),(d/2,r-b)],parent,tile,segments);o.location=loc
 if axis=='X':o.rotation_euler[1]=pi/2
 elif axis=='Y':o.rotation_euler[0]=pi/2
 return o
def rod(name,a,b,r,parent,tile='steel',segments=12):
 a=Vector(a);b=Vector(b);o=cyl(name,(a+b)/2,r,(b-a).length,parent,tile,segments=segments);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def path(name,points,r,parent,tile='nickel'):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=4;cu.bevel_resolution=1;cu.bevel_depth=r;s=cu.splines.new('BEZIER');s.bezier_points.add(len(points)-1)
 for p,c in zip(s.bezier_points,points):p.co=c;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.parent=parent;bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False);o.data.materials.append(atlas);uv_atlas(o,tile);return o
def blade(name,points,width,thickness,parent):
 v=[];f=[]
 for i,p in enumerate(points):
  p=Vector(p);direction=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])
  side=Vector((-direction.y,direction.x,0)).normalized()*width/2
  for sx,sz in [(-1,-1),(1,-1),(1,1),(-1,1)]:v.append(tuple(p+side*sx+Vector((0,0,sz*thickness/2))))
 for i in range(len(points)-1):
  for k in range(4):f.append((i*4+k,i*4+(k+1)%4,(i+1)*4+(k+1)%4,(i+1)*4+k))
 f += [(3,2,1,0),tuple((len(points)-1)*4+k for k in range(4))]
 ob=mesh(name,v,f,atlas,parent,smooth=False);uv_atlas(ob,'steel');bevel(ob,.00008,1);return ob
# Rounded rectangles with real straight edges, rather than inflated superellipses.
NQ=12;NE=12;N=4*(NQ+NE)
def outline(w,d,cy,r):
 points=[]
 corners=[(w/2-r,cy+d/2-r,0),(-w/2+r,cy+d/2-r,pi/2),(-w/2+r,cy-d/2+r,pi),(w/2-r,cy-d/2+r,3*pi/2)]
 for idx,(cx,yy,start) in enumerate(corners):
  for i in range(NQ):
   a=start+i*pi/2/(NQ-1);points.append((cx+r*cos(a),yy+r*sin(a)))
  last=points[-1];ncx,ncy,na=corners[(idx+1)%4];nxt=(ncx+r*cos(na),ncy+r*sin(na))
  for i in range(NE):
   t=(i+1)/(NE+1);points.append((last[0]*(1-t)+nxt[0]*t,last[1]*(1-t)+nxt[1]*t))
 return points
def surface_z(y):return .040+.235*(y+.145)
def shell_ring(w,d,cy,r,z):return [(x,y,z(y) if callable(z) else z) for x,y in outline(w,d,cy,r)]
outer=[shell_ring(.317,.264,-.003,.018,.018),shell_ring(.333,.279,-.003,.020,.023),shell_ring(.342,.285,-.003,.022,.031),shell_ring(.343,.284,-.003,.022,lambda y:surface_z(y)-.004),shell_ring(.339,.280,-.003,.022,surface_z)]
hole=outline(.286,.160,-.062,.013)
# Rear centre of opening follows typebasket crescent, under a separate ribbon cover.
def holepoint(x,y):
 blend=max(0,min(1,(y+.012)/.048));return (x,y+.091*math.exp(-(x/.073)**4)*blend)
hole=[holepoint(x,y) for x,y in hole]
inner=[(x,y,surface_z(y)-.001) for x,y in hole];innerdown=[(x*.999,y,surface_z(y)-.010) for x,y in hole]
rings=outer+[inner,innerdown];v=[p for rr in rings for p in rr];f=[]
for j in range(len(rings)-1):
 for i in range(N):k=(i+1)%N;f.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
shell=mesh('ContinuousStampedShell',v,f,paint,body)
# Gentle subdivision gives continuous shoulders without ballooning the shell.
su=shell.modifiers.new('Continuous shoulder subdivision','SUBSURF');su.levels=2;su.render_levels=2
box('BasePan',(0,-.003,.018),(.316,.261,.009),body,mat=paint,r=.007)
for xx in [-.110,.110]:
 for yy in [-.085,.085]:
  cyl('BasePlateFastener',(xx,yy,.0129),.0023,.0012,body,'agedsteel',segments=20)
  box('BasePlateScrewSlot',(xx,yy,.0122),(.0027,.0004,.0002),body,'steel',r=.00005)
# Shadow line at the lower housing joint, kept fine.
perim=outline(.330,.276,-.003,.019);path('LowerPanelSeam',[(x,y,.024) for x,y in perim+[perim[0]]],.00022,body,'underside')
for x in [-.128,.128]:
 for y in [-.106,.094]:cyl('Foot',(x,y,.009),.012,.016,body,'rubber',segments=24)
# Sloped keybed below the cap stems.
keybed=box('SlopedKeyboardBed',(0,-.066,.047),(.279,.161,.004),kb,'underside',r=.006);keybed.rotation_euler[0]=math.radians(14)
# Raised ribbon cowl: a manufactured rounded top and folded vertical front apron.
NX=64;NY=18;v=[];f=[]
for j in range(NY+1):
 t=j/NY
 for i in range(NX+1):
  x=-.155+i*.310/NX
  front=.010+.081*math.exp(-(x/.074)**4)
  back=.128-.008*(abs(x)/.155)**14
  y=front*(1-t)+back*t
  z=.103+.006*sin(pi*t)+.002*(1-(x/.155)**2)
  v.append((x,y,z))
for j in range(NY):
 for i in range(NX):a=j*(NX+1)+i;f.append((a,a+1,a+NX+2,a+NX+1))
# The same mesh continues down to a thin rolled lower edge. Several rows round the bend.
prev=list(range(NX+1))
fillet=.0042
shoulder_profile=[(fillet*(1-cos(a*pi/180)),-fillet*sin(a*pi/180)) for a in [15,30,45,60,75,90]]
shoulder_profile += [(.020,-fillet),(.023,-.0036),(.0245,-.0021),(.0252,-.0003)]
for depth,forward in shoulder_profile:
 current=[]
 for i in range(NX+1):
  x,y,z=v[i];current.append(len(v));v.append((x,y+forward,z-depth))
 for i in range(NX):f.append((prev[i+1],prev[i],current[i],current[i+1]))
 prev=current
hood=mesh('SculptedRibbonCowl',v,f,paint,body)
solid=hood.modifiers.new('Folded enamel sheet thickness','SOLIDIFY');solid.thickness=.0012
bevel(hood,.00065,3)
# Continuous side shoulders bridge the outer case to the removable raised cowl.
# A cubic cross-section rounds from a near-vertical sidewall into the lid.
for side in [-1,1]:
 verts=[];faces=[];ny=24;nx=10
 for j in range(ny+1):
  t=j/ny;yy=.006+.123*t;z0=surface_z(yy)-.0012;z1=.103+.006*sin(pi*t)+.0003
  rise=max(.0004,z1-z0)
  for i in range(nx+1):
   u=i/nx;inv=1-u
   xx=inv**3*.1680+3*inv*inv*u*.1680+3*inv*u*u*.1580+u**3*.1530
   zz=inv**3*z0+3*inv*inv*u*(z0+rise*.62)+3*inv*u*u*(z0+rise)+u**3*(z0+rise)
   verts.append((side*xx,yy,zz))
 for j in range(ny):
  for i in range(nx):
   q=j*(nx+1)+i;face=(q,q+1,q+nx+2,q+nx+1)
   faces.append(tuple(reversed(face)) if side>0 else face)
 end_bottom=len(verts);verts.append((side*.1530,.006,verts[0][2]))
 front_face=tuple(list(range(nx+1))+[end_bottom]);faces.append(front_face if side>0 else tuple(reversed(front_face)))
 shoulder=mesh('ContinuousSideShoulder_'+str(side),verts,faces,paint,body);shoulder.data.polygons[-1].use_smooth=False
 wall=shoulder.modifiers.new('Folded shoulder thickness','SOLIDIFY');wall.thickness=.0012;wall.offset=-1
 bevel(shoulder,.00045,2)
# Hairline panel joint at the lower folded edge.
frontline=[]
for i in range(NX+1):
 x,y,z=v[i];frontline.append((x,y-.0002,z-.0253))
path('CowlLowerJoint',frontline,.00018,body,'underside')
# Two low-profile latches instead of an invented large manufacturer logo.
for side in [-1,1]:
 cyl('CowlLatch',(side*.139,.005,.089),.0018,.0012,body,'agedsteel','Y',20)
# Small fasteners and two control selectors, integrated into body shoulders.
for x in [-.157,.157]:
 for y in [-.108,.052]:
  z=surface_z(y)+.0005;cyl('ShellScrew',(x,y,z),.0017,.0007,body,'nickel',segments=16);box('ScrewSlot',(x,y,z+.0004),(.0022,.00035,.00015),body,'steel',r=.00005)
box('RibbonSelector',(.137,-.010,.080),(.005,.008,.004),kb,'steel',r=.001)
# Reusable hardware: thin rolled rim and visible steel stem, without extruded lettering.
hardware=[]
hardware.append(cyl('KeyStemTemplate',(0,0,-.004),.0015,.010,keys,'steel',segments=16))
hardware.append(lathe('KeyRimTemplate',[(-.0015,.0082),(-.0010,.0090),(.0005,.0091),(.0010,.0088),(.0008,.0085)],keys,'nickel',32,cap=False))
# Join once; each key links to this mesh data.
bpy.ops.object.select_all(action='DESELECT')
for o in hardware:o.select_set(True)
bpy.context.view_layer.objects.active=hardware[0];bpy.ops.object.join();hw=hardware[0];hw.name='SharedKeyHardwareTemplate';hw.location=(0,0,0)
# Compensate the active object's origin when joining, so stem remains below rim.
# Join retained its original origin at z=-.004.
for vert in hw.data.vertices:vert.co.z-=.004
shared=hw.data
bpy.data.objects.remove(hw,do_unlink=True)
def keytop(name,glyph,parent):
 seg=32;v=[];f=[];uv=[];slot=SLOTS[glyph];cx=(slot%8)*128+64;cy=(slot//8)*128+64
 profile=[(-.0013,.0087),(-.0005,.0094),(.0039,.0094),(.0052,.0086),(.0049,.0046)]
 for z,r in profile:
  for k in range(seg):
   a=2*pi*k/seg;xx=r*cos(a);yy=r*sin(a);v.append((xx,yy,z));uv.append(((cx+xx/.0094*57)/2048,1-(cy-yy/.0094*57)/2048))
 for j in range(len(profile)-1):
  for k in range(seg):n=(k+1)%seg;f.append((j*seg+k,j*seg+n,(j+1)*seg+n,(j+1)*seg+k))
 v.append((0,0,.00465));uv.append((cx/2048,1-cy/2048));center=len(v)-1
 for k in range(seg):f.append(((len(profile)-1)*seg+k,(len(profile)-1)*seg+(k+1)%seg,center))
 return mesh(name,v,f,atlas,parent,uv)
def makekey(glyph,loc,name=None):
 k=group(name or ('Key_'+(glyph if glyph.isalnum() else 'Symbol_'+str(ord(glyph)))),keys,loc);k['pressAxis']='Blender -Z; glTF -Y';k['pressTravelMeters']=.0025
 o=bpy.data.objects.new('Hardware_'+k.name,shared);bpy.context.collection.objects.link(o);o.parent=k
 keytop('Cap_'+k.name,glyph,k);return k
for ri,row in enumerate(ROWS):
 y=-.015-ri*.0242;z=.079-ri*.0080
 for i,g in enumerate(row):
  pitch=.0213;offset=[-.001,-.003,.002,.006][ri];x=(i-(len(row)-1)/2)*pitch+offset;makekey(g,(x,y,z))
# Mechanical functional keys, same independent linkage.
makekey('TAB',(-.124,-.0392,.071),'Key_Tab');makekey('LOCK',(-.123,-.0634,.063),'Key_Lock');makekey('SHIFT',(-.120,-.0876,.055),'Key_ShiftLeft');makekey('SHIFT',(.130,-.0876,.055),'Key_ShiftRight');makekey('BACK',(.121,-.0392,.071),'Key_Backspace')
# Small stamped key levers connect each cap stem to the sloped bed.
for key in list(keys.children):
 if key.type!='EMPTY':continue
 x,y,z=key.location
 link=blade('KeyActuator',[(x,y,z-.006),(x,y+.011,z-.014),(x,y+.026,z-.021)],.0016,.0006,kb);uv_atlas(link,'agedsteel')
# Low mechanical cross-shafts are inside the recess, beneath the key stems.
for ri in range(4):
 y=-.015-ri*.0242;z=.079-ri*.0080
 rod('KeyCrossShaft',(-.129,y+.010,z-.014),(.135,y+.010,z-.014),.0010,kb,'agedsteel',16)
space=group('Spacebar',kb,(0,-.121,.050));space['pressAxis']='Blender -Z; glTF -Y';space['pressTravelMeters']=.0025
box('SpacebarCap',(0,0,0),(.172,.014,.008),space,'ivory',r=.0025)
for x in [-.054,.054]:rod('SpacebarLink',(x,.003,-.002),(x,.016,-.013),.001,space,'steel')
# Carriage and roller, pivot exactly on the platen axle.
car['travelAxis']='local X';car['recommendedTravelMeters']=.035
box('CarriageBed',(0,.001,-.023),(.339,.041,.008),car,'steel',r=.002)
rod('CarriageRail',(-.166,-.024,-.025),(.166,-.024,-.025),.0027,car,'nickel')
platen=group('Platen',car);platen['rotationAxis']='local X';platen['radiusMeters']=.0165
cyl('RubberPlaten',(0,0,0),.0165,.279,platen,'rubber','X',80)
for side in [-1,1]:
 for idx in range(3):
  band=lathe('PlatenEndRetainer',[(-.00030,.0165),(-.00012,.0168),(.00012,.0168),(.00030,.0165)],platen,'bakelite',48,cap=False)
  band.location=(side*(.1355+idx*.0015),0,0);band.rotation_euler[1]=pi/2
rod('PlatenAxle',(-.174,0,0),(.174,0,0),.0038,platen,'steel')
for side in [-1,1]:
 x=side*.162
 knob=cyl(('Left' if side<0 else 'Right')+'PlatenKnob',(x,0,0),.0145,.015,platen,'ivory','X',48)
 cyl('KnobHub',(x+side*.008,0,0),.005,.0012,platen,'nickel','X',32)
 face=lathe('KnobFaceRing',[(0,.0095),(.00035,.0098),(.00035,.0119),(0,.0122)],platen,'ivory',48,cap=False);face.location=(x+side*.0077,0,0);face.rotation_euler[1]=side*pi/2
 for k in range(36):
  a=k*2*pi/36;rod('KnobFlute',(x-.0055,.01435*cos(a),.01435*sin(a)),(x+.0055,.01435*cos(a),.01435*sin(a)),.00022,platen,'ivory',6)
 # Cast carriage cheeks with genuine axle collar.
 profile=[(-.017,-.023),(-.021,-.014),(-.020,.003),(-.014,.017),(-.006,.022),(.007,.022),(.018,.014),(.022,.003),(.021,-.022)]
 profile.reverse()
 vv=[]
 for xx in [-.0032,.0032]:
  vv += [(side*.1455+xx,yy,zz) for yy,zz in profile]
 count=len(profile);ff=[tuple(reversed(range(count))),tuple(count+i for i in range(count))]
 for idx in range(count):j=(idx+1)%count;ff.append((idx,j,count+j,count+idx))
 cheek=mesh('ArchedCarriageSupport',vv,ff,paint,car,smooth=False);bevel(cheek,.0022,4)
 cyl('BracketUpperWasher',(side*.1492,.008,.014),.0032,.0012,car,'agedsteel','X',24)
 cyl('BracketUpperBolt',(side*.1501,.008,.014),.0018,.0012,car,'nickel','X',20)
 cyl('BearingCollar',(side*.1495,0,0),.0085,.0022,car,'nickel','X',32)
 # Visible screw at support, below axle.
 cyl('BracketBolt',(side*.1495,-.004,-.014),.002,.0012,car,'steel','X',16)
# Small rear paper table (metal support, not paper) with visible ends.
guide=group('PaperGuide',car)
box('RearPaperTable',(0,.019,.014),(.267,.0018,.041),guide,mat=paint,r=.0025)
for x in [-.110,.110]:box('PaperScaleTrack',(x,.0177,.015),(.0015,.0007,.031),guide,'nickel',r=.0003)
# Front ruler on a slim rail: ticks from geometry, readable at macro distance.
box('PaperRuler',(0,-.018,-.006),(.272,.005,.005),car,'steel',r=.0005)
for i in range(61):
 x=-.129+i*.0043;box('ScaleTick',(x,-.02055,-.005),(.00022,.00014,.0027 if i%5==0 else .0015),car,'nickel',r=0)
bail=group('PaperBail',car,(0,0,0));bail['rotationAxis']='local X'
rod('BailStraightBar',(-.139,-.019,.012),(.139,-.019,.012),.00135,bail,'nickel',24)
for side in [-1,1]:path('BailSideArm',[(side*.142,.001,-.008),(side*.141,-.010,.007),(side*.139,-.019,.012)],.00135,bail,'nickel')
for x in [-.088,.088]:cyl('BailRubberRoller',(x,-.019,.012),.0037,.012,bail,'rubber','X',32)
ret=group('ReturnLever',car,(-.148,.005,-.009));ret['rotationAxis']='glTF local Y (Blender Z)';ret['recommendedAngleRadians']=.25
# Flat metal return lever, shaped and joined to its bearing pivot.
arm=blade('ReturnLeverArm',[(0,0,0),(-.012,-.006,.013),(-.034,-.043,.010),(-.058,-.080,.003)],.0058,.0018,ret)
uv_atlas(arm,'nickel')
pp=[]
for center_y,start in [(.007,0),(-.007,pi)]:
 for idx in range(17):
  a=start+idx*pi/16;pp.append((.0064*cos(a),center_y+.0064*sin(a)))
vv=[(x,y,z) for z in [-.0014,.0014] for x,y in pp];count=len(pp)
ff=[tuple(reversed(range(count))),tuple(count+i for i in range(count))]
for idx in range(count):j=(idx+1)%count;ff.append((idx,j,count+j,count+idx))
grip=mesh('RoundedReturnPaddle',vv,ff,atlas,ret,smooth=False);grip.location=(-.062,-.090,.003);grip.rotation_euler[2]=math.radians(-20);uv_atlas(grip,'nickel');bevel(grip,.00035,3)
cyl('ReturnPivot',(0,0,0),.004,.009,ret,'steel','Z',24)
# Resting typebasket: short radial bent arms around a semicircular segment.
# They terminate along an inner arc, instead of all being suspended at one apex.
typebars=group('Typebars',mech)
box('TypebasketTray',(0,.052,.068),(.145,.078,.003),mech,'underside',r=.014)
points=[]
for i in range(49):
 a=-1.15+2.30*i/48;points.append((.070*sin(a),.080-.058*cos(a),.080))
path('SegmentUpperRail',points,.0012,typebars,'agedsteel')
path('SegmentLowerRail',[(x,y,z-.005) for x,y,z in points],.0015,typebars,'steel')
for i in range(44):
 a=-1.13+2.26*i/43
 points=[(.070*sin(a),.080-.058*cos(a),.080),(.060*sin(a),.080-.050*cos(a),.081),(.050*sin(a),.080-.042*cos(a),.091),(.043*sin(a),.080-.037*cos(a),.0965)]
 ob=blade('Typebar_%02d'%i,points,.0020,.00065,typebars);uv_atlas(ob,'agedsteel')
 tip=points[-1];slug=box('TypeSlug_%02d'%i,tip,(.0018,.003,.0022),typebars,'steel',r=.00015);slug.rotation_euler[2]=-a
 pivot=points[0];rod('SegmentPin',(pivot[0],pivot[1],pivot[2]-.004),(pivot[0],pivot[1],pivot[2]+.001),.0006,typebars,'nickel',10)
# Stamped semicircular type-segment shield below the printing point.
vv=[(0,.078,.114)]
for i in range(49):
 a=pi+i*pi/48;vv.append((.034*cos(a),.078,.114+.034*sin(a)))
ff=[(0,i+1,i) for i in range(1,49)]
shield=mesh('TypeSegmentShield',vv,ff,atlas,mech,smooth=False);uv_atlas(shield,'agedsteel')
solid=shield.modifiers.new('Pressed steel plate thickness','SOLIDIFY');solid.thickness=.0015;bevel(shield,.0003,2)
for x in [-.013,.013]:
 cyl('SegmentShieldScrew',(x,.0768,.105),.0018,.001,mech,'nickel','Y',20)
 box('ShieldScrewSlot',(x,.0761,.105),(.0020,.0002,.00035),mech,'steel',r=.00005)
# Ribbon spools are mostly covered by the hood; proper hubs and connecting ribbon.
for side in [-1,1]:
 x=side*.105;y=.063;z=.074
 cyl('RibbonSpool',(x,y,z),.020,.004,mech,'bakelite',segments=40)
 cyl('SpoolAxle',(x,y,z+.003),.0035,.006,mech,'steel',segments=24)
ribbon=group('Ribbon',mech)
# Short visible strip directly in front of the platen printing point.
box('InkRibbon',(0,.091,.114),(.043,.0007,.006),ribbon,'ribbon',r=.00015)
for x in [-.023,.023]:
 box('RibbonLiftGuide',(x,.091,.113),(.0025,.003,.014),mech,'nickel',r=.0004)
 rod('RibbonGuideSupport',(x,.087,.101),(x,.091,.108),.001,mech,'steel')
# Carriage-attached spawn anchor; its local Y-up export exit is above platen front tangent.
spawn=group('PaperSpawnPoint',car,(0,-.003,.0185));spawn['paperWidthMeters']=.210;spawn['exitDirection']='glTF local +Y';spawn['platenLocalCenter']=[0,0,0];spawn['note']='Anchor only. Paper needs a curved feed path behind and over the platen, independent mesh.'
# Reference-backed rear cooling slots: real openings in a thin, closed enamel skin.
# Keep subdivision level 2 to retain the already-approved front silhouette.
wall=shell.modifiers.new('Stamped shell wall thickness','SOLIDIFY');wall.thickness=.00125;wall.offset=-1;wall.use_even_offset=True
cutters=[]
for idx in range(25):
 bpy.ops.mesh.primitive_cube_add(size=1,location=((idx-12)*.0063,.140,.063));cut=bpy.context.object;cut.name='RearVentCut_%02d'%idx;cut.dimensions=(.0023,.026,.030);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 bev=cut.modifiers.new('Rounded slot ends','BEVEL');bev.width=.0011;bev.segments=3;bpy.ops.object.modifier_apply(modifier=bev.name);cutters.append(cut)
bpy.ops.object.select_all(action='DESELECT')
for cut in cutters:cut.select_set(True)
bpy.context.view_layer.objects.active=cutters[0];bpy.ops.object.join();vent_cutters=bpy.context.object;vent_cutters.name='RearVentCutters_REMOVE_BEFORE_EXPORT';bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
boolean=shell.modifiers.new('25 real rear ventilation apertures','BOOLEAN');boolean.operation='DIFFERENCE';boolean.solver='EXACT';boolean.object=vent_cutters
weighted=shell.modifiers.new('Rear panel weighted normals','WEIGHTED_NORMAL');weighted.keep_sharp=True
box('RecessedRearVentBaffle',(0,.1315,.063),(.164,.001,.034),body,'underside',r=.0005)
root['rearVentSlots']=25
# Finalize bevels; smart UV is only needed on painted parts, atlas parts retain authored UVs.
bpy.ops.object.select_all(action='DESELECT')
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':continue
 bpy.context.view_layer.objects.active=o;o.select_set(True)
 for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 if o.get('atlasTile') and paint not in list(o.data.materials):uv_atlas(o,o['atlasTile'])
 if paint in list(o.data.materials):
  if not o.data.uv_layers:o.data.uv_layers.new(name='UVMap')
  bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.015);bpy.ops.object.mode_set(mode='OBJECT')
 o.select_set(False)
bpy.data.objects.remove(vent_cutters,do_unlink=True)
# Join static siblings per moving assembly; keep hardware mesh instances shared.
for parent in [body,kb,car,platen,guide,bail,ret,typebars,mech,ribbon,space]:
 obs=[o for o in parent.children if o.type=='MESH' and not o.name.startswith('Hardware_')]
 if len(obs)>1:
  bpy.ops.object.select_all(action='DESELECT')
  for o in obs:o.select_set(True)
  bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();bpy.context.object.name=parent.name+'_Geometry';bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
seen_meshes=set()
for o in list(bpy.context.scene.objects):
 if o.type=='MESH' and o.data.as_pointer() not in seen_meshes:
  original_data=o.data
  linked=[other for other in bpy.context.scene.objects if other.type=='MESH' and other.data==original_data]
  if len(linked)>1:o.data=original_data.copy()
  bpy.context.view_layer.objects.active=o
  tri=o.modifiers.new('Export triangulation for consistent tangent space','TRIANGULATE');tri.keep_custom_normals=True;bpy.ops.object.modifier_apply(modifier=tri.name)
  for other in linked:other.data=o.data
  seen_meshes.add(o.data.as_pointer())
bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.update()
# All materials/image data are self-contained and exportable, not Blender-only noise graphs.
bpy.ops.export_scene.gltf(filepath=str(OUT/'typewriter_cream.glb'),export_format='GLB',use_selection=True,export_extras=True,export_yup=True,export_materials='EXPORT',export_texcoords=True,export_normals=True,export_tangents=True)
def repair_tangents(path):
 data=bytearray(Path(path).read_bytes());jlen=struct.unpack_from('<I',data,12)[0];g=json.loads(data[20:20+jlen]);binary_start=28+jlen;corrected=0;seen=set()
 def location(ai,i):
  a=g['accessors'][ai];v=g['bufferViews'][a['bufferView']];components={'VEC3':3,'VEC4':4}[a['type']];return binary_start+v.get('byteOffset',0)+a.get('byteOffset',0)+i*v.get('byteStride',components*4)
 for mesh in g['meshes']:
  for p in mesh['primitives']:
   ti=p['attributes']['TANGENT'];ni=p['attributes']['NORMAL']
   if ti in seen:continue
   seen.add(ti)
   for i in range(g['accessors'][ti]['count']):
    off=location(ti,i);t=struct.unpack_from('<4f',data,off)
    if sum(x*x for x in t[:3])<1e-12:
     n=struct.unpack_from('<3f',data,location(ni,i));axis=min(range(3),key=lambda k:abs(n[k]));b=[0.,0.,0.];b[axis]=1.;u=(n[1]*b[2]-n[2]*b[1],n[2]*b[0]-n[0]*b[2],n[0]*b[1]-n[1]*b[0]);length=math.sqrt(sum(x*x for x in u));assert length>0;u=[x/length for x in u];struct.pack_into('<4f',data,off,*u,t[3] if abs(t[3])==1 else 1.);corrected+=1
 Path(path).write_bytes(data);return corrected

print('Tangent fallback count',repair_tangents(OUT/'typewriter_cream.glb'))
# Model statistics before adding any studio objects.
modelobjects=[o for o in bpy.context.scene.objects if o.type=='MESH'];points=[o.matrix_world@Vector(v) for o in modelobjects for v in o.bound_box];mn=[min(p[i] for p in points) for i in range(3)];mx=[max(p[i] for p in points) for i in range(3)]
stats={'dimensions_blender_xyz_m':[mx[i]-mn[i] for i in range(3)],'bounds_blender_min':mn,'bounds_blender_max':mx,'object_meshes':len(modelobjects),'unique_meshes':len({o.data.as_pointer() for o in modelobjects}),'blender_triangles_visible_instances':sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in modelobjects),'glb_bytes':(OUT/'typewriter_cream.glb').stat().st_size,'keys':len(keys.children),'paper_spawn_blender_world':list(spawn.matrix_world.translation),'paper_spawn_gltf_world':[spawn.matrix_world.translation.x,spawn.matrix_world.translation.z,-spawn.matrix_world.translation.y]}
(OUT/'model_stats.json').write_text(json.dumps(stats,indent=2))
# Confirm the slots have actual depth: compare rays through openings and between openings.
bpy.context.view_layer.update();depsgraph=bpy.context.evaluated_depsgraph_get();vent_checks=[]
for idx in [4,8,12,16,20]:
 center=(idx-12)*.0063
 hit0,loc0,*_=bpy.context.scene.ray_cast(depsgraph,Vector((center,.22,.063)),Vector((0,-1,0)),distance=.3)
 hit1,loc1,*_=bpy.context.scene.ray_cast(depsgraph,Vector((center+.00315,.22,.063)),Vector((0,-1,0)),distance=.3)
 assert hit0 and hit1,'Rear vent ray missed model'
 depth=float(loc1.y-loc0.y);assert depth>.003,('Vent not physically open',idx,depth)
 vent_checks.append({'slot':idx,'through_slot_hit_y':float(loc0.y),'panel_hit_y':float(loc1.y),'recess_depth_m':depth})
(OUT/'rear_vent_checks.json').write_text(json.dumps({'slots':25,'sampled_slots':vent_checks,'actual_apertures_verified':True},indent=2))
# Studio is segregated and added only after GLB export.
studio=bpy.data.collections.new('Studio_NOT_EXPORTED');bpy.context.scene.collection.children.link(studio)
def studio_obj(o):
 for c in list(o.users_collection):c.objects.unlink(o)
 studio.objects.link(o);return o
def studio_mat(name,col,rough):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;return m
floor=box('StudioFloor',(0,0,-.0005),(200,200,.001),None,mat=studio_mat('Neutral warm grey',(.35,.33,.29),.80),r=0);studio_obj(floor)
# Camera-left large window + restrained fill and rim; no baked illumination in asset textures.
def area(name,loc,energy,size,color,target=(0,0,.06),size_y=None):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=energy;o.data.shape='RECTANGLE';o.data.size=size;o.data.size_y=size_y or size;o.data.color=color;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();studio_obj(o)
area('Window_upper_left',(-.38,-.26,.58),10,.38,(1,.94,.85),size_y=.52);area('Right_bounce',(.36,-.12,.28),1.8,.42,(.83,.90,1));area('Rear_rim',(.06,.38,.40),4,.30,(1,.98,.92),size_y=.16)
scene=bpy.context.scene;scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.32,.35,.39,1);scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.30
scene.render.engine='CYCLES' if args.cycles else 'BLENDER_EEVEE_NEXT'
if args.cycles:scene.cycles.samples=args.samples;scene.cycles.use_denoising=False
else:
 scene.eevee.taa_render_samples=32 if args.draft else args.samples
 scene.eevee.use_raytracing=True
 scene.eevee.ray_tracing_options.resolution_scale='2'
scene.render.resolution_x=1000 if args.draft else 1500;scene.render.resolution_y=800 if args.draft else 1200;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
bpy.ops.object.camera_add();cam=bpy.context.object;cam.name='ProductCamera';studio_obj(cam);scene.camera=cam;cam.data.type='PERSP';cam.data.lens=60
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'typewriter_cream.blend'))
views=[('front',(0,-.66,.38),(0,-.005,.065),.0),('3quarter',(.43,-.56,.36),(0,0,.065),.0),('detail',(-.22,-.25,.27),(-.025,.040,.093),.0)]
for name,loc,target,dof in views:
 cam.location=loc;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=60 if name!='detail' else 68;cam.data.dof.use_dof=False
 if name=='3quarter':bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'typewriter_cream.blend'))
 if not args.no_render:
  scene.render.filepath=str(OUT/('typewriter_preview_'+name+'.png'));bpy.ops.render.render(write_still=True)
print('TYPEWRITER_BUILD_COMPLETE',json.dumps(stats))
