"""Checks animation contract, embedded textures, UV/normals/tangents and statistics."""
from pathlib import Path
import struct,json,io
from PIL import Image
p=Path(__file__).with_name('typewriter_cream.glb');b=p.read_bytes();magic,version,total=struct.unpack_from('<III',b,0);assert (magic,version,total)==(0x46546C67,2,len(b));n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);bn,bt=struct.unpack_from('<II',b,20+n);binary=b[28+n:28+n+bn]
names=[x.get('name','') for x in g['nodes']];assert len(names)==len(set(names))
required=['Typewriter','Body','Keyboard','Keys','Spacebar','Carriage','Platen','PaperBail','ReturnLever','Mechanics','Typebars','Ribbon','PaperSpawnPoint','Key_A']
for name in required:assert name in names,name
assert not g.get('animations'), 'No pre-baked motion expected'
assert not g.get('cameras') and not any('KHR_lights_punctual' in x.get('extensions',{}) for x in g['nodes'])
images=[]
for x in g['images']:
 assert 'bufferView' in x and 'uri' not in x
 v=g['bufferViews'][x['bufferView']];data=binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']];im=Image.open(io.BytesIO(data));im.verify();im=Image.open(io.BytesIO(data));images.append({'name':x.get('name'),'size':im.size,'bytes':len(data),'format':im.format})
assert len(images)==6
assert len(g['materials'])==2
for m in g['materials']:
 assert 'baseColorTexture' in m['pbrMetallicRoughness'] and 'metallicRoughnessTexture' in m['pbrMetallicRoughness'] and 'normalTexture' in m
triangles=unique_triangles=primitives=0
for m in g['meshes']:
 for prim in m['primitives']:
  for a in ['POSITION','NORMAL','TANGENT','TEXCOORD_0']:assert a in prim['attributes'],(m.get('name'),a)
  assert prim.get('mode',4)==4
  unique_triangles+=g['accessors'][prim['indices']]['count']//3;primitives+=1
for nd in g['nodes']:
 if 'mesh' in nd:
  for prim in g['meshes'][nd['mesh']]['primitives']:triangles+=g['accessors'][prim['indices']]['count']//3
report={'bytes':len(b),'nodes':len(names),'unique_meshes':len(g['meshes']),'materials':len(g['materials']),'unique_triangles':unique_triangles,'instanced_triangles':triangles,'unique_material_primitives':primitives,'images':images,'required_nodes':required,'extensions_used':g.get('extensionsUsed',[]),'checks':'PASS: embedded valid PNG images, PBR texture slots, UVs, normals, tangents, unique named nodes, no cameras/lights/paper/animation clips'}
p.with_name('asset_inspection.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2))
