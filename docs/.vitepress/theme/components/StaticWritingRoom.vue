<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'

const host = ref(null)
const status = ref('loading')
let disposed = false
let disposeScene = () => {}

onMounted(async () => {
  try {
    const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
      import('three'),
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/environments/RoomEnvironment.js')
    ])
    if (disposed) return
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.setAttribute('aria-label', '奶油色复古机械打字机')
    renderer.domElement.setAttribute('role', 'img')
    host.value.append(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 10)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const environment = pmrem.fromScene(room, .04)
    room.dispose()
    pmrem.dispose()
    scene.environment = environment.texture
    scene.environmentIntensity = .65
    scene.add(new THREE.HemisphereLight(0xfff8ed, 0x746451, 1.1))
    const sun = new THREE.DirectionalLight(0xffefdb, 2.3)
    sun.position.set(-.5, .85, .5)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.camera.left = -.5
    sun.shadow.camera.right = .5
    sun.shadow.camera.top = .5
    sun.shadow.camera.bottom = -.5
    sun.shadow.camera.near = .05
    sun.shadow.camera.far = 3
    sun.shadow.normalBias = .0007
    sun.shadow.bias = -.00015
    sun.shadow.radius = 3
    scene.add(sun)
    const fill = new THREE.DirectionalLight(0xeaf0f5, .45)
    fill.position.set(.5, .3, -.4)
    scene.add(fill)
    let observer
    disposeScene = () => {
      observer?.disconnect()
      scene.traverse(object => {
        object.geometry?.dispose()
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of materials) {
          if (!material) continue
          for (const value of Object.values(material)) if (value?.isTexture) value.dispose()
          material.dispose()
        }
      })
      environment.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }

    const { scene: model } = await new GLTFLoader().loadAsync(withBase('/models/typewriter-cream.glb'))
    if (disposed) {
      scene.add(model)
      disposeScene()
      return
    }
    scene.add(model)
    model.traverse(object => {
      if (object.isMesh) {
        object.castShadow = true
        object.receiveShadow = true
      }
    })
    model.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(model)
    const center = bounds.getCenter(new THREE.Vector3())
    camera.position.copy(center).add(new THREE.Vector3(-.52, .65, 1.2))
    camera.lookAt(center)
    camera.updateMatrixWorld()
    sun.target.position.copy(center)
    scene.add(sun.target)

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(3, 3),
      new THREE.ShadowMaterial({ color: 0x5c4531, opacity: .23 })
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = bounds.min.y - .0005
    floor.receiveShadow = true
    scene.add(floor)

    const viewBounds = bounds.clone().applyMatrix4(camera.matrixWorldInverse)
    const viewSize = viewBounds.getSize(new THREE.Vector3())
    function resize() {
      if (disposed || !host.value) return
      const width = host.value.clientWidth
      const height = host.value.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height)
      const aspect = width / height
      const halfHeight = Math.max(viewSize.y / 2, viewSize.x / (2 * aspect)) * 1.18
      camera.left = -halfHeight * aspect
      camera.right = halfHeight * aspect
      camera.top = halfHeight
      camera.bottom = -halfHeight
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    }
    observer = new ResizeObserver(resize)
    observer.observe(host.value)
    status.value = 'ready'
    resize()
  } catch (error) {
    disposeScene()
    if (!disposed) {
      status.value = 'error'
      console.error('打字机模型加载失败', error)
    }
  }
})
onUnmounted(() => {
  disposed = true
  disposeScene()
})
</script>

<template>
  <section class="static-writing-room" aria-labelledby="diary-title">
    <div class="window-glow" aria-hidden="true" />
    <div class="static-room-copy">
      <p class="room-edition">A PERSONAL ARCHIVE / VOL. 01</p>
      <h1 id="diary-title"><a :href="withBase('/posts/')">MY DIARY</a></h1>
      <p class="room-caption">Between code &amp; life.</p>
    </div>
    <div ref="host" class="static-model">
      <p v-if="status === 'loading'" class="model-status" role="status">写作室正在准备中…</p>
      <div v-if="status === 'error'" class="model-error" role="status">
        <img :src="withBase('/images/typewriter-preview.png')" alt="奶油色复古打字机预览">
        <p>三维模型暂时无法加载，已显示预览图。</p>
      </div>
    </div>
    <div class="room-colophon"><span>THE WRITING DESK</span><a :href="withBase('/posts/')">翻开手记 ↗</a></div>
  </section>
</template>

<style scoped>
.static-writing-room {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #f4f0e7;
  color: #3b3329;
  min-height: min(850px, calc(100svh - 64px));
  padding: 60px 0 24px;
}
.window-glow {
  position: absolute;
  z-index: -1;
  inset: -40% -35% -20% -35%;
  transform: rotate(-29deg);
  background: linear-gradient(90deg, transparent 32%, #fffdf4d9 43%, #fff9e6b3 51%, transparent 67%);
  filter: blur(30px);
  pointer-events: none;
}
.static-room-copy { position: relative; text-align: center; padding: 0 20px; }
.room-edition { font-size: 10px; letter-spacing: .2em; color: #7d7160; }
.static-room-copy h1 { font: 400 clamp(52px, 7.5vw, 100px)/1.1 Georgia, 'Times New Roman', serif; letter-spacing: -.045em; margin: 20px 0 14px; }
.static-room-copy h1 a { color: inherit; text-decoration: none; }
.room-caption { font-size: 12px; color: #796e60; }
.static-model { position: relative; width: min(100%, 900px); height: clamp(300px, 42vw, 490px); margin: -5px auto 0; }
.static-model :deep(canvas) { display: block; max-width: 100%; }
.model-status { position: absolute; inset: 40% 0 auto; text-align: center; color: #7d7160; font-size: 12px; }
.model-error { text-align: center; color: #7d7160; font-size: 12px; }
.model-error img { max-height: 340px; max-width: 100%; object-fit: contain; }
.room-colophon { display: flex; justify-content: space-between; gap: 12px; padding: 0 clamp(20px, 5vw, 64px); font-size: 10px; letter-spacing: .1em; color: #7d7160; }
.room-colophon a { color: inherit; }
@media (max-width: 639px) {
  .static-writing-room { padding-top: 50px; min-height: 650px; }
  .static-model { height: 360px; margin-top: 10px; }
  .static-room-copy h1 { font-size: clamp(46px, 13vw, 72px); }
  .room-edition { font-size: 8px; }
  .room-colophon { font-size: 8px; }
}
</style>

