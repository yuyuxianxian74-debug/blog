<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
const props = defineProps({ active:Boolean })
const host = ref(null)
const failed = ref(false)
let disposed = false
let render = () => {}
let cleanup = () => {}
watch(() => props.active, value => { if (value) render() })
onMounted(async () => {
  try {
    const THREE = await import('three')
    const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')
    if (disposed) return
    const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true })
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = .86
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.setAttribute('role','img')
    renderer.domElement.setAttribute('aria-label','三分之四俯视的奶油色精装书，带弯曲书页与层叠纸边')
    host.value.append(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34,1,.1,30)
    camera.position.set(2.5,4.7,4.3)
    camera.lookAt(0,.15,0)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const environment = pmrem.fromScene(room,.04)
    room.dispose(); pmrem.dispose()
    scene.environment = environment.texture
    scene.environmentIntensity = .28
    scene.add(new THREE.HemisphereLight(0xfff8ed,0x30302d,.38))
    const sun = new THREE.SpotLight(0xffefdb,35,0,Math.PI/5,.85)
    sun.position.set(-3,6,3)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024,1024)
    sun.shadow.normalBias = .015
    scene.add(sun)
    const fill = new THREE.DirectionalLight(0xeaf0f5,.2)
    fill.position.set(4,3,-2); scene.add(fill)
    const book = new THREE.Group()
    book.name = 'ProjectArchiveBook'
    book.rotation.y = -.18
    book.scale.setScalar(1.18)
    scene.add(book)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 512
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff5e3'; ctx.fillRect(0,0,512,512)
    let seed = 71
    for (let i=0;i<28000;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const x=seed%512; seed=(Math.imul(seed,1664525)+1013904223)>>>0
      ctx.fillStyle=i%2?'rgba(122,98,65,.035)':'rgba(255,255,255,.13)'
      ctx.fillRect(x,seed%512,1,i%7===0?3:1)
    }
    ctx.fillStyle='rgba(104,86,60,.30)'; ctx.font='12px Georgia'; ctx.textAlign='center'
    ctx.fillText('THE PROJECT ARCHIVE',256,105)
    ctx.strokeStyle='rgba(117,99,73,.13)'; ctx.lineWidth=1
    for(let y=150;y<370;y+=22){ctx.beginPath();ctx.moveTo(78,y);ctx.lineTo(434,y);ctx.stroke()}
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy())
    const pageMaterial = new THREE.MeshPhysicalMaterial({
      color:0xfffaf0,map:texture,roughness:.68,metalness:0,
      emissive:0xffefd4,emissiveIntensity:.045,
      sheen:.22,sheenColor:0xffefd5,sheenRoughness:.8,
      envMapIntensity:1.35,side:THREE.DoubleSide
    })
    const edgeMaterial = new THREE.MeshPhysicalMaterial({
      color:0xeadcc2,roughness:.82,metalness:0,
      sheen:.18,sheenColor:0xffecd0,sheenRoughness:.85,side:THREE.DoubleSide
    })
    const coverMaterial = new THREE.MeshPhysicalMaterial({
      color:0xf1e1c1,roughness:.32,metalness:0,ior:1.45,
      clearcoat:.35,clearcoatRoughness:.32,
      sheen:.28,sheenColor:0xffe8c7,sheenRoughness:.65,envMapIntensity:2
    })
    function cover(x) {
      const shape = new THREE.Shape()
      const w=1.4,h=2.04,r=.025
      shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r)
      shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2)
      shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r)
      shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2)
      const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:3,steps:1}),coverMaterial)
      mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.035,0);mesh.castShadow=true;mesh.receiveShadow=true
      mesh.name=x<0?'CoverLeft':'CoverRight';book.add(mesh)
    }
    cover(-.74);cover(.74)
    const spine=new THREE.Mesh(new THREE.CylinderGeometry(.10,.10,2.04,24,1,false,0,Math.PI),coverMaterial)
    spine.rotation.x=Math.PI/2;spine.position.y=.03;spine.name='CentralBinding';book.add(spine)
    // Every sheet is a separate subdivided surface, with an immutable rest pose.
    function sheet(side,layer,material) {
      const geometry=new THREE.PlaneGeometry(1,1,48,28)
      const p=geometry.attributes.position,uv=geometry.attributes.uv
      for(let i=0;i<p.count;i++) {
        const t=uv.getX(i),v=uv.getY(i)
        const irregular=.0015*Math.sin(v*107+layer*1.7)*Math.pow(t,12)
        const x=side*(.035+t*1.3+irregular)
        const arch=.17*Math.sin(t*Math.PI*.87)+.075*t
        p.setXYZ(i,x,.10+layer*.005+arch,(.5-v)*1.91+irregular)
      }
      geometry.computeVertexNormals()
      geometry.userData.restPositions=p.array.slice()
      const mesh=new THREE.Mesh(geometry,material)
      mesh.name=`${side<0?'Left':'Right'}Sheet${String(layer).padStart(2,'0')}`
      mesh.castShadow=true;mesh.receiveShadow=true;book.add(mesh)
    }
    for(const side of [-1,1])for(let i=0;i<27;i++)sheet(side,i,i>=24?pageMaterial:edgeMaterial)
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.ShadowMaterial({opacity:.17}))
    ground.rotation.x=-Math.PI/2;ground.position.y=-.04;ground.receiveShadow=true;scene.add(ground)
    render=()=>{if(!disposed)renderer.render(scene,camera)}
    function resize(){
      if(disposed||!host.value)return
      const w=host.value.clientWidth,h=host.value.clientHeight
      if(!w||!h)return
      renderer.setSize(w,h);camera.aspect=w/h
      camera.position.set(2.5,4.7,4.3).multiplyScalar(camera.aspect<1.4?1.4/camera.aspect:1)
      camera.lookAt(0,.15,0);camera.updateProjectionMatrix();render()
    }
    const observer=new ResizeObserver(resize);observer.observe(host.value);resize()
    cleanup=()=>{
      observer.disconnect()
      const geometries=new Set(),materials=new Set()
      scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material)})
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
      texture.dispose();environment.texture.dispose();renderer.dispose();renderer.domElement.remove()
    }
  } catch(error) { failed.value=true; console.error('书籍场景加载失败',error) }
})
onUnmounted(()=>{disposed=true;cleanup()})
</script>

<template><div ref="host" class="project-book"><p v-if="failed">书籍暂时无法加载，请刷新重试。</p></div></template>
<style scoped>
.project-book { width:100%; height:100%; }
.project-book :deep(canvas) { display:block; width:100%; height:100%; }
.project-book p { text-align:center; padding-top:120px; color:var(--hero-muted); font-size:12px; }
</style>
