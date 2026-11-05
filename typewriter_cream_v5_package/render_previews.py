import bpy,sys,argparse
from pathlib import Path
from mathutils import Vector
out=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(out/'typewriter_cream.blend'))
s=bpy.context.scene;s.render.engine='BLENDER_EEVEE_NEXT';s.eevee.use_raytracing=True;s.render.resolution_percentage=100
cam=s.camera
parser=argparse.ArgumentParser();parser.add_argument('--views',default='all');args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
# Rear first to verify the newly supplied reference; final front/detail retain high resolution.
views=[('rear',(-.012,.76,.30),(-.012,.02,.075),60,24,960,768),('3quarter',(-.43,-.56,.43),(0,0,.075),60,32,1200,960),('front',(0,-.66,.40),(0,-.005,.075),60,32,1200,960),('detail',(-.18,-.19,.30),(-.02,.045,.105),64,32,1200,960),('left',(-.63,-.015,.20),(0,0,.075),60,24,960,768),('bottom',(0,-.005,-.57),(0,-.005,.025),60,16,960,768)]
for name,loc,target,lens,samples,width,height in sorted(views,key=lambda item:{'3quarter':0,'left':1,'rear':2,'front':3,'detail':4,'bottom':5}[item[0]]):
 if args.views!='all' and name not in args.views.split(','):continue
 cam.data.type='ORTHO' if name=='bottom' else 'PERSP'
 if name=='bottom':
  cam.data.ortho_scale=.43;bpy.data.objects['StudioFloor'].hide_render=True
  bpy.ops.object.light_add(type='AREA',location=(-.22,-.18,-.32));under=bpy.context.object;under.name='UndersideInspectionLight';under.data.energy=6;under.data.shape='DISK';under.data.size=.35;under.rotation_euler=(Vector((0,0,.02))-under.location).to_track_quat('-Z','Y').to_euler()
 cam.location=loc;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens
 s.eevee.taa_render_samples=samples;s.render.resolution_x=width;s.render.resolution_y=height
 if name=='3quarter':bpy.ops.wm.save_as_mainfile(filepath=str(out/'typewriter_cream.blend'))
 s.render.filepath=str(out/('typewriter_preview_'+name+'.png'));bpy.ops.render.render(write_still=True);print('PREVIEW_READY',name,flush=True)
