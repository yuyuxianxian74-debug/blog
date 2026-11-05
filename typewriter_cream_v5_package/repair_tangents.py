"""Normalize degenerate exporter tangents on tiny UV islands; preserve normals and UVs."""
import json,struct,math
from pathlib import Path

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
if __name__=='__main__':print('Degenerate tangents repaired:',repair_tangents(Path(__file__).with_name('typewriter_cream.glb')))
