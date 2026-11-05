"""Package only current, actually validated model and newly rendered previews."""
from pathlib import Path
from PIL import Image
import json,struct,hashlib,shutil,zipfile,re
import numpy as np
base=Path(__file__).resolve().parent;model=base/'typewriter_cream.glb'
asset=json.loads((base/'asset_inspection.json').read_text());stats=json.loads((base/'model_stats.json').read_text());val=json.loads((base/'gltf_validation.json').read_text());browser=json.loads((base/'threejs_validation.json').read_text());vents=json.loads((base/'rear_vent_checks.json').read_text())
for name in ['asset_inspection.json','gltf_validation.json','threejs_validation.json','rear_vent_checks.json']:
 assert (base/name).stat().st_mtime>=model.stat().st_mtime,name+' is stale'
assert val['issues']['numErrors']==0 and val['issues']['numWarnings']==0
assert not browser['pageErrors'] and browser['loaded'] and browser['triangles']==asset['instanced_triangles']
assert all(browser['mechanics'].values()) and all(browser['mechanicsAfterInteraction'].values())
assert vents['actual_apertures_verified'] and min(t['recess_depth_m'] for t in vents['sampled_slots'])>.003
views={'front':(1200,960),'3quarter':(1200,960),'detail':(1200,960),'rear':(960,768),'left':(960,768),'bottom':(960,768)}
for name,size in views.items():
 f=base/('typewriter_preview_'+name+'.png');assert f.stat().st_mtime>=model.stat().st_mtime,f.name+' is stale'
 with Image.open(f) as im:assert im.size==size;im.verify()
raw=model.read_bytes();jlen=struct.unpack_from('<I',raw,12)[0];gltf=json.loads(raw[20:20+jlen]);nodes={x['name']:x for x in gltf['nodes']};keys={k:v for k,v in nodes.items() if k.startswith('Key_')}
previous=base.parent/'typewriter-refined/typewriter_cream.glb'
if previous.exists():
 old=previous.read_bytes();n=struct.unpack_from('<I',old,12)[0];oldnodes={x['name']:x for x in json.loads(old[20:20+n])['nodes']};oldkeys={k:v for k,v in oldnodes.items() if k.startswith('Key_')};assert keys.keys()==oldkeys.keys()
 for key in keys:assert np.allclose(keys[key].get('translation',[0,0,0]),oldkeys[key].get('translation',[0,0,0]),atol=1e-7)
 assert np.allclose(nodes['PaperSpawnPoint']['translation'],oldnodes['PaperSpawnPoint']['translation'],atol=1e-7)
c=np.asarray(Image.open(base/'textures/mechanics_basecolor.png'))[:768,:1024,:3];r=np.asarray(Image.open(base/'textures/mechanics_orm.png'))[:768,:1024,1];valid=np.zeros((768,1024),bool)
for i in range(44):valid[i//8*128:(i//8+1)*128,i%8*128:(i%8+1)*128]=True
ink=(c.max(axis=2)<100)&valid;cap=(c.min(axis=2)>180)&valid;assert np.median(r[ink])>np.median(r[cap])+25
checks={'independent_keys':len(keys),'preserved_v4_key_names_and_rest_positions':previous.exists(),'paper_spawn_preserved':previous.exists(),'ink_roughness':float(np.median(r[ink])/255),'keycap_roughness':float(np.median(r[cap])/255),'rear_slots':vents['slots'],'vent_depth_verified':True};(base/'polish_checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2))
sha=hashlib.sha256(raw).hexdigest();summary={'asset':'typewriter_cream.glb','version':5,'sha256':sha,'bytes':len(raw),'triangles':asset['instanced_triangles'],'gltfValidator':{'errors':0,'warnings':0},'threejs':browser,'polish_checks':checks,'rendered_views':list(views),'viewer':'https://gltf-viewer.donmccurdy.com/','visual_limitations':'Reference-based procedural refinement; simplified internal transmission, not a measured scan.'};(base/'verification_summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
table=f'''| 指标 | 实测 |
| --- | --- |
| 宽 × 深 × 高（含回车杆） | {stats['dimensions_blender_xyz_m'][0]*100:.2f} × {stats['dimensions_blender_xyz_m'][1]*100:.2f} × {stats['dimensions_blender_xyz_m'][2]*100:.2f} cm |
| 场景三角面 | {asset['instanced_triangles']:,} |
| GLB 大小 | {len(raw):,} 字节（约 {len(raw)/1e6:.2f} MB） |
| 材质 / 嵌入贴图 | {asset['materials']} / {len(asset['images'])} |
| 独立按键 | {len(keys)}，另有空格键 |
| 测试场景绘制调用 | {browser['drawCalls']}，含测试地面 |
| Khronos glTF Validator | 0 错误、0 警告 |
| Three.js 实测 | 加载与机械节点通过，0 个页面脚本错误 |
'''
p=base/'README.md';text=p.read_text();text=re.sub(r'(## 实测数据\n\n).*?(\n完整包围盒)',lambda m:m[1]+table+m[2],text,flags=re.S);text=text.replace('后视及左侧视图的相机设置','后视、左侧和底视图的相机设置');p.write_text(text)
shutil.copyfile(model,base/'typewriter_cream_v5.glb')
files=['typewriter_cream.glb','typewriter_cream.blend','build_typewriter.py','render_previews.py','README.md','inspect_asset.py','repair_tangents.py','package_delivery.py','asset_inspection.json','model_stats.json','gltf_validation.json','threejs_validation.json','verification_summary.json','polish_checks.json','rear_vent_checks.json','threejs_load_preview.png']
files += ['typewriter_preview_'+name+'.png' for name in views]
files += [str(p.relative_to(base)) for p in sorted((base/'textures').glob('*.png'))]
files += ['validation-env/'+n for n in ['validate.cjs','viewer.html','browser_test.py','package.json','package-lock.json']]
with zipfile.ZipFile(base/'typewriter_cream_v5_package.zip','w',zipfile.ZIP_DEFLATED) as z:
 for name in files:z.write(base/name,name)
with zipfile.ZipFile(base/'typewriter_cream_v5_package.zip') as z:assert z.testzip() is None
print(json.dumps({'status':'verified_and_packaged','sha256':sha,'model_bytes':len(raw),'triangles':asset['instanced_triangles'],'previews':list(views),'zip_bytes':(base/'typewriter_cream_v5_package.zip').stat().st_size},ensure_ascii=False,indent=2))
