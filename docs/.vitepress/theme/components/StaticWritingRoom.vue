<script setup>
import { computed, inject, onBeforeMount, onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { createPaperMaterial } from '../paperBurn.js'
import { createPaperTextures } from '../paperText.js'
import BeijingClock from './BeijingClock.vue'
import VPNavBarSearch from 'vitepress/dist/client/theme-default/components/VPNavBarSearch.vue'

const host = ref(null)
const status = ref('loading')
const dayPoster = withBase('/images/typewriter-poster-day.webp')
const nightPoster = withBase('/images/typewriter-poster-night.webp')
const posterStyle = {
  '--room-poster-day': `url("${dayPoster}")`,
  '--room-poster-night': `url("${nightPoster}")`
}
const debug = ref(false)
const markerVisible = ref(true)
let setMarkerVisible = () => {}
let replayFeed = () => {}
const feedPhase = ref('ready')
const leaving = ref(false)
const section = ref('diary')
const currentSection = computed(() => section.value === 'diary'
  ? { title: 'MY DIARY', description: 'THE WRITING DESK', cta: '翻开手记 ↗', target: '/mailbox' }
  : { title: 'MY PROJECTS', description: 'THE PROJECT ARCHIVE', cta: '探索我的作品 ↗', target: '/projects/' })
let departureTarget = '/mailbox'
const departureAnimationLimit = 3200
const changePage = inject('paperNavigate')
let beginDeparture = () => {}
function openDiary(event) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (status.value !== 'ready') return
  event.preventDefault()
  if (leaving.value) return
  departureTarget = currentSection.value.target
  leaving.value = true
  beginDeparture()
}
let disposed = false
let disposeScene = () => {}

onBeforeMount(() => {
  document.dispatchEvent(new Event('writing-room-enter'))
})

onMounted(async () => {
  debug.value = import.meta.env.DEV && new URLSearchParams(location.search).get('paper-debug') === '1'
  const lightBackdrop = document.documentElement.dataset.heroTone === 'light'
  const poster = new Image()
  poster.fetchPriority = 'high'
  poster.src = lightBackdrop ? dayPoster : nightPoster
  await poster.decode().catch(() => {})
  if (disposed) return

  try {
    const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
      import('three'),
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/environments/RoomEnvironment.js')
    ])
    if (disposed) return
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = .86
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    renderer.domElement.setAttribute('aria-label', '奶油色复古机械打字机')
    renderer.domElement.setAttribute('role', 'img')
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.value.append(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 10)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const environment = pmrem.fromScene(room, .04)
    room.dispose()
    pmrem.dispose()
    scene.environment = environment.texture
    scene.environmentIntensity = .28
    scene.add(new THREE.HemisphereLight(0xfff8ed, 0x30302d, .38))
    const sun = new THREE.SpotLight(0xffefdb, 3.2, 0, Math.PI / 7, .85, 0)
    sun.position.set(-.8, 1.2, .6)
    sun.castShadow = true
    sun.shadow.mapSize.set(512, 512)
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
    const fill = new THREE.DirectionalLight(0xeaf0f5, .2)
    fill.position.set(.5, .3, -.4)
    scene.add(fill)
    let observer
    let visibilityObserver
    let sceneVisible = true
    let frame = 0
    let departureTimer
    let motionPreference
    let onMotionChange
    let onVisibilityChange
    let manuscriptTextures = []
    const modelRequest = new AbortController()

    function disposeObjects(root, extraTextures = []) {
      const geometries = new Set()
      const materials = new Set()
      const textures = new Set(extraTextures)
      root.traverse(object => {
        if (object.geometry) geometries.add(object.geometry)
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of objectMaterials) {
          if (material) materials.add(material)
        }
      })
      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) {
        for (const value of Object.values(material)) {
          if (value?.isTexture) textures.add(value)
        }
        material.dispose()
      }
      const bitmaps = new Set()
      for (const texture of textures) {
        if (typeof ImageBitmap === 'function' && texture.image instanceof ImageBitmap) bitmaps.add(texture.image)
        texture.dispose()
      }
      for (const bitmap of bitmaps) bitmap.close()
    }

    disposeScene = () => {
      disposeScene = () => {}
      modelRequest.abort()
      observer?.disconnect()
      visibilityObserver?.disconnect()
      cancelAnimationFrame(frame)
      window.clearTimeout(departureTimer)
      motionPreference?.removeEventListener('change', onMotionChange)
      if (onVisibilityChange) document.removeEventListener('visibilitychange', onVisibilityChange)
      document.removeEventListener('blog-search-change', syncSearch)
      disposeObjects(scene, manuscriptTextures)
      scene.clear()
      sun.shadow.dispose()
      environment.dispose()
      renderer.forceContextLoss()
      renderer.dispose()
      renderer.domElement.remove()
    }

    const loader = new GLTFLoader()
    const modelUrl = withBase('/models/typewriter-cream.glb')
    const modelBase = THREE.LoaderUtils.extractUrlBase(modelUrl)
    async function loadTypewriter() {
      const useOriginalModel = import.meta.env.DEV && new URLSearchParams(location.search).get('typewriter') === 'full'
      if (!useOriginalModel) {
        try {
          const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js')
          if (MeshoptDecoder.supported) {
            const response = await fetch(withBase('/models/typewriter-cream-lite.glb'), { signal: modelRequest.signal })
            if (!response.ok) throw new Error(`Lightweight typewriter unavailable (${response.status})`)
            loader.setMeshoptDecoder(MeshoptDecoder)
            return await loader.parseAsync(await response.arrayBuffer(), modelBase)
          }
        } catch (error) {
          if (disposed) throw error
          console.warn('轻量打字机模型加载失败，切换到原模型。', error)
        }
      }

      if (typeof DecompressionStream === 'function') {
        try {
          const response = await fetch(`${modelUrl}.gz`, { signal: modelRequest.signal })
          if (!response.ok || !response.body) throw new Error('Compressed model unavailable')
          // Vite serves .gz with Content-Encoding, so Fetch has already decoded it.
          const stream = response.headers.get('Content-Encoding') === 'gzip'
            ? response.body
            : response.body.pipeThrough(new DecompressionStream('gzip'))
          const bytes = await new Response(stream).arrayBuffer()
          return await loader.parseAsync(bytes, modelBase)
        } catch (error) {
          if (disposed) throw error
        }
      }
      const response = await fetch(modelUrl, { signal: modelRequest.signal })
      if (!response.ok) throw new Error(`Typewriter model unavailable (${response.status})`)
      return loader.parseAsync(await response.arrayBuffer(), modelBase)
    }
    const { scene: model } = await loadTypewriter()
    if (disposed) {
      disposeObjects(model)
      return
    }
    scene.add(model)
    const keyLabels = {
      Backspace: '←', Lock: 'LOCK', ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT', Tab: 'TAB',
      Symbol_44: ',', Symbol_46: '.', Symbol_47: '/', Symbol_59: ';'
    }
    const softenedMaterials = new Set()
    model.traverse(object => {
      if (!object.isMesh) return
      if (object.name.startsWith('Cap_Key_')) {
        const keyName = object.name.slice('Cap_Key_'.length)
        const label = keyLabels[keyName] || keyName
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 256
        const context = canvas.getContext('2d')
        context.fillStyle = '#f5e5ca'
        context.fillRect(0, 0, 256, 256)
        context.fillStyle = '#5b4838'
        context.font = label.length > 1 ? 'bold 44px "Courier New"' : 'bold 136px "Courier New"'
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        context.fillText(label, 128, 132)
        const texture = new THREE.CanvasTexture(canvas)
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
        object.geometry = object.geometry.clone()
        object.geometry.computeBoundingBox()
        const box = object.geometry.boundingBox
        const positions = object.geometry.attributes.position
        const uv = new Float32Array(positions.count * 2)
        for (let index = 0; index < positions.count; index++) {
          uv[index * 2] = (positions.getX(index) - box.min.x) / (box.max.x - box.min.x)
          uv[index * 2 + 1] = (box.max.z - positions.getZ(index)) / (box.max.z - box.min.z)
        }
        object.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
        object.material = new THREE.MeshPhysicalMaterial({
          map: texture, roughness: .63, metalness: .015,
          clearcoat: .08, clearcoatRoughness: .55
        })
      } else if (!softenedMaterials.has(object.material)) {
        const material = object.material
        softenedMaterials.add(material)
        const isEnamel = material.name.includes('Warm ivory enamel')
        if (isEnamel) material.color.setHex(0xfff0d9)
        material.roughnessMap = null
        material.roughness = isEnamel ? .68 : .6
        material.metalness *= isEnamel ? .18 : .5
        material.normalScale.multiplyScalar(isEnamel ? .28 : .55)
        material.clearcoat = isEnamel ? .1 : .04
        material.clearcoatRoughness = .54
        material.needsUpdate = true
      }
      object.castShadow = true
      object.receiveShadow = true
    })
    const anchor = model.getObjectByName('PaperSpawnPoint')
    if (!anchor) throw new Error('模型中没有 PaperSpawnPoint')
    const paperWidth = anchor.userData.paperWidthMeters || .21
    const paperHeight = .16
    const platen = model.getObjectByName('Platen')
    const carriage = model.getObjectByName('Carriage')
    const returnLever = model.getObjectByName('ReturnLever')
    const paperBail = model.getObjectByName('PaperBail')
    const keySequence = ['A', 'J', 'E', 'F', 'K', 'R', 'S', 'L', 'D', 'U', 'T', 'N']
      .map(letter => model.getObjectByName('Key_' + letter))
      .filter(Boolean)
      .map(node => ({
        node, y: node.position.y,
        travel: node.userData.pressTravelMeters || .0025
      }))
    const radius = (platen?.userData.radiusMeters || .0165) + .0007
    const exitAngle = Math.atan2(anchor.position.y, anchor.position.z)
    let geometry = new THREE.PlaneGeometry(paperWidth, paperHeight, 10, 32)
    let vertices = geometry.attributes.position
    const wrapRows = 8
    const columns = 11
    const rows = 32
    function shapePaper(exposedHeight) {
      for (let index = 0; index < vertices.count; index++) {
        const row = Math.floor(index / columns)
        const u = row / rows
        let y
        let z
        if (row >= rows - wrapRows) {
          const t = (rows - row) / wrapRows
          const angle = Math.PI + (exitAngle - Math.PI) * t
          const exitRadius = Math.hypot(anchor.position.y, anchor.position.z)
          const r = radius + (exitRadius - radius) * t
          y = r * Math.sin(angle) - anchor.position.y
          z = r * Math.cos(angle) - anchor.position.z
        } else {
          const height = (1 - u / (1 - wrapRows / rows)) * exposedHeight
          y = height
          z = -.008 * (height / paperHeight) ** 2
        }
        vertices.setXYZ(index, vertices.getX(index), y, z)
      }
      vertices.needsUpdate = true
      geometry.computeVertexNormals()

    }
    shapePaper(paperHeight)
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    manuscriptTextures = createPaperTextures(THREE, renderer.capabilities.getMaxAnisotropy())
    let paper = new THREE.Mesh(geometry, createPaperMaterial(THREE, manuscriptTextures[0]))
    paper.name = 'FeedPaper'
    paper.castShadow = false
    paper.receiveShadow = true
    anchor.add(paper)
    model.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(model)
    bounds.expandByVector(new THREE.Vector3(.04, 0, 0))
    const center = bounds.getCenter(new THREE.Vector3())
    camera.position.copy(center).add(new THREE.Vector3(-.52, .65, 1.2))
    camera.lookAt(center)
    camera.updateMatrixWorld()
    sun.target.position.copy(center)
    sun.target.position.y = bounds.min.y + .10
    scene.add(sun.target)

    // Spread dust across the light shaft and fade it toward the rim and desk.
    const dustCount = 76
    const dustBase = new Float32Array(dustCount * 3)
    const dustColors = new Float32Array(dustCount * 4)
    const beamAxis = sun.target.position.clone().sub(sun.position)
    const beamSide = new THREE.Vector3().crossVectors(beamAxis, camera.up).normalize()
    const beamUp = new THREE.Vector3().crossVectors(beamAxis, beamSide).normalize()
    for (let i = 0; i < dustCount; i++) {
      const t = .38 + (i * .61803398875 % 1) * .59
      const spread = Math.sqrt(i * .754877666 % 1)
      const angle = i * 2.39996323
      const radius = (.02 + t * .075) * spread
      const point = sun.position.clone().addScaledVector(beamAxis, t)
      point.addScaledVector(beamSide, Math.cos(angle) * radius)
      point.addScaledVector(beamUp, Math.sin(angle) * radius)
      dustBase.set(point.toArray(), i * 3)
      const variation = .46 + .54 * (i * .56984029 % 1)
      const alpha = variation * (1 - .65 * spread ** 2) * (1 - THREE.MathUtils.smoothstep(t, .69, 1))
      dustColors.set([1, 1, 1, alpha], i * 4)
    }
    const dustGeometry = new THREE.BufferGeometry()
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustBase.slice(), 3))
    dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 4))
    const dustSprite = document.createElement('canvas')
    dustSprite.width = dustSprite.height = 32
    const dustContext = dustSprite.getContext('2d')
    const halo = dustContext.createRadialGradient(16, 16, 0, 16, 16, 16)
    halo.addColorStop(0, '#fff')
    halo.addColorStop(.32, '#fff8')
    halo.addColorStop(1, '#fff0')
    dustContext.fillStyle = halo
    dustContext.fillRect(0, 0, 32, 32)
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(dustSprite),
      color: lightBackdrop ? 0xae8354 : 0xffe9bc,
      size: .0036, vertexColors: true, transparent: true,
      opacity: lightBackdrop ? .54 : .72, depthWrite: false,
      blending: lightBackdrop ? THREE.NormalBlending : THREE.AdditiveBlending,
      toneMapped: false
    }))
    scene.add(dust)
    let dustTime = 0
    function driftDust(seconds) {
      dustTime += seconds
      const positions = dustGeometry.attributes.position
      for (let i = 0; i < dustCount; i++) {
        positions.setXYZ(i, dustBase[i * 3] + Math.sin(dustTime * .25 + i) * .006,
          dustBase[i * 3 + 1] + Math.sin(dustTime * .18 + i * 2) * .004,
          dustBase[i * 3 + 2] + Math.cos(dustTime * .2 + i) * .004)
      }
      positions.needsUpdate = true
    }

    const floorY = bounds.min.y - .0005
    const beamFootprint = sun.position.clone().addScaledVector(beamAxis, (floorY - sun.position.y) / beamAxis.y)
    const deskDirection = new THREE.Vector3(beamAxis.x, 0, beamAxis.z).normalize()
    const deskMask = document.createElement('canvas')
    deskMask.width = deskMask.height = 128
    const deskContext = deskMask.getContext('2d')
    const falloff = deskContext.createRadialGradient(64, 64, 0, 64, 64, 64)
    falloff.addColorStop(0, '#fff')
    falloff.addColorStop(.22, '#ddd')
    falloff.addColorStop(.52, '#777')
    falloff.addColorStop(.76, '#272727')
    falloff.addColorStop(1, '#000')
    deskContext.fillStyle = falloff
    deskContext.fillRect(0, 0, 128, 128)

    // Follow the spotlight to the desk and let the floor shadow fall over the glow.
    const lightPool = new THREE.Mesh(
      new THREE.PlaneGeometry(1.26, .95),
      new THREE.MeshBasicMaterial({
        color: lightBackdrop ? 0xfff7de : 0xc29a6c,
        alphaMap: new THREE.CanvasTexture(deskMask),
        transparent: true,
        opacity: lightBackdrop ? .48 : .32,
        depthWrite: false,
        toneMapped: false
      })
    )
    lightPool.position.copy(beamFootprint).addScaledVector(deskDirection, -.19)
    lightPool.position.y = floorY - .0005
    lightPool.rotation.x = -Math.PI / 2
    lightPool.rotateZ(-Math.atan2(deskDirection.z, deskDirection.x))
    lightPool.renderOrder = -2
    scene.add(lightPool)

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(3, 3),
      new THREE.ShadowMaterial({
        color: lightBackdrop ? 0x6b5540 : 0x13110f,
        opacity: lightBackdrop ? .25 : .34,
        depthWrite: false
      })
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = floorY
    floor.receiveShadow = true
    floor.renderOrder = -1
    scene.add(floor)

    const paperShadowRay = new THREE.Vector3()
    const paperShadowEdge = new THREE.Vector3()
    function createPaperShadow() {
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          color: lightBackdrop ? 0x6a543f : 0x1b140e,
          alphaMap: lightPool.material.alphaMap,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          toneMapped: false
        })
      )
      shadow.rotation.x = -Math.PI / 2
      shadow.visible = false
      shadow.renderOrder = -1
      scene.add(shadow)
      return shadow
    }

    function updatePaperShadow(entry) {
      const { mesh, shadow, age } = entry
      const height = mesh.position.y - floorY
      paperShadowRay.copy(mesh.position).sub(sun.position)
      if (height <= 0 || paperShadowRay.y >= -.12) {
        shadow.visible = false
        return
      }
      shadow.position.copy(mesh.position).addScaledVector(paperShadowRay, -height / paperShadowRay.y)
      shadow.position.y = floorY + .0002
      const distance = Math.hypot(shadow.position.x - lightPool.position.x, shadow.position.z - lightPool.position.z)
      const withinLight = 1 - THREE.MathUtils.smoothstep(distance, .14, .50)
      const heightFade = 1 - THREE.MathUtils.smoothstep(height, .16, .62)
      const departureFade = burnTime < 0 ? 1 : 1 - THREE.MathUtils.smoothstep(burnTime, 0, .65)
      shadow.material.opacity = .24 * withinLight * heightFade * departureFade
        * THREE.MathUtils.smoothstep(age, 0, .15) * mesh.material.opacity
      shadow.visible = shadow.material.opacity > .003
      if (!shadow.visible) return

      paperShadowEdge.set(1, 0, 0).applyQuaternion(mesh.quaternion)
      shadow.rotation.z = -Math.atan2(paperShadowEdge.z, paperShadowEdge.x)
      const softness = 1 + height * 1.4
      shadow.scale.set(paperWidth * 1.4 * softness, paperHeight * (.85 + height) * softness, 1)
    }

    const marker = new THREE.Group()
    if (debug.value) {
      marker.add(new THREE.AxesHelper(.035))
      marker.add(new THREE.Mesh(
        new THREE.SphereGeometry(.0016, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xb94834, depthTest: false })
      ))
      anchor.add(marker)
    }
    setMarkerVisible = visible => {
      marker.visible = visible
      renderer.render(scene, camera)
    }

    const viewBounds = bounds.clone().applyMatrix4(camera.matrixWorldInverse)
    const viewSize = viewBounds.getSize(new THREE.Vector3())
    function resize() {
      if (disposed || !host.value) return
      const width = host.value.clientWidth
      const height = host.value.clientHeight
      if (!width || !height) return
      const roomElement = host.value.closest('.static-writing-room')
      const overhead = host.value.getBoundingClientRect().top - roomElement.getBoundingClientRect().top
      const roomWidth = roomElement.clientWidth
      const sideSpace = Math.max(0, (roomWidth - width) / 2)
      const deskExtension = parseFloat(getComputedStyle(host.value).marginBottom)
      const sceneHeight = height + overhead + deskExtension
      renderer.setSize(roomWidth, sceneHeight)
      renderer.domElement.style.position = 'absolute'
      renderer.domElement.style.top = -overhead + 'px'
      renderer.domElement.style.left = -sideSpace + 'px'
      renderer.domElement.style.maxWidth = 'none'
      renderer.domElement.style.maskImage = `linear-gradient(#000 calc(100% - ${deskExtension * .72}px), transparent)`
      const aspect = width / height
      const halfHeight = Math.max(viewSize.y / 2, viewSize.x / (2 * aspect)) * 1.18
      const lateralView = 2 * halfHeight * sideSpace / height
      camera.left = -halfHeight * aspect - lateralView
      camera.right = halfHeight * aspect + lateralView
      camera.top = halfHeight + 2 * halfHeight * overhead / height
      camera.bottom = -halfHeight - 2 * halfHeight * deskExtension / height
      camera.updateProjectionMatrix()

      // Draw the visible beam along the same projected axis as the dust.
      const source = sun.position.clone().project(camera)
      const target = beamFootprint.clone().project(camera)
      const endX = (target.x + 1) * roomWidth / 2
      const endY = (1 - target.y) * sceneHeight / 2
      const dx = (target.x - source.x) * roomWidth / 2
      const dy = (source.y - target.y) * sceneHeight / 2
      const startY = -64
      const startX = endX + (startY - endY) * dx / dy
      const length = Math.hypot(endX - startX, endY - startY)
      roomElement.style.setProperty('--beam-x', `${startX}px`)
      roomElement.style.setProperty('--beam-y', `${startY}px`)
      roomElement.style.setProperty('--beam-angle', `${Math.atan2(dy, dx)}rad`)
      roomElement.style.setProperty('--beam-length', `${length * 1.17}px`)
      renderer.shadowMap.needsUpdate = true
      renderer.render(scene, camera)
    }
    observer = new ResizeObserver(resize)
    observer.observe(host.value)
    visibilityObserver = new IntersectionObserver(([entry]) => {
      sceneVisible = entry.isIntersecting
      syncFrame()
    })
    visibilityObserver.observe(host.value)
    resize()

    motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
    const initialHeight = .035
    const feedDistance = paperHeight - initialHeight
    const rollerRadius = platen?.userData.radiusMeters || .0165
    const initialRotation = platen?.rotation.x || 0
    const initialCarriageX = carriage?.position.x || 0
    const initialCarriageY = carriage?.position.y || 0
    const initialCarriageZ = carriage?.position.z || 0
    const initialBailX = paperBail?.rotation.x || 0
    const initialCarriageTilt = carriage?.rotation.z || 0
    const initialLeverY = returnLever?.rotation.y || 0
    const carriageTravel = Math.min(carriage?.userData.recommendedTravelMeters || .035, .035)
    let elapsed = 0
    let previousTime = 0
    const coarsePointer = matchMedia('(pointer: coarse)')
    let searchOpen = !!document.querySelector('.VPLocalSearchBox')
    function syncSearch() {
      searchOpen = !!document.querySelector('.VPLocalSearchBox')
      syncFrame()
    }
    document.addEventListener('blog-search-change', syncSearch)
    let lastProgress = -1
    let releaseStarted = false
    let sheetNumber = 0
    let burnTime = -1
    const burnDelay = .1
    const burnDuration = 1.5
    const burnStagger = .018
    const ashTail = .22
    const feedPause = 50
    const feedDuration = 700
    const releaseDuration = 240
    const keyStrikeInterval = .27
    let ash = null
    let navigating = false
    function enterDiary(skipTransition = false) {
      if (disposed || navigating) return
      navigating = true
      window.clearTimeout(departureTimer)
      feedPhase.value = 'navigating'
      const url = withBase(departureTarget)
      if (changePage && !skipTransition) changePage(url, { fromBlack: !motionPreference.matches })
      else location.assign(url)
    }
    beginDeparture = () => {
      feedPhase.value = 'finishing'
      if (motionPreference.matches) {
        enterDiary()
        return
      }
      // The frame-based burn can stall on a slow or suspended renderer.
      departureTimer = window.setTimeout(() => enterDiary(true), departureAnimationLimit)
      syncFrame()
    }
    const flyingPages = []
    const turn = new THREE.Quaternion()
    const angles = new THREE.Euler()
    let minimumOffset = 0
    let maximumOffset = 0
    function canAnimate() {
      return !disposed && !motionPreference.matches && !document.hidden &&
        (leaving.value || (sceneVisible && !searchOpen))
    }

    function syncFrame() {
      if (canAnimate()) {
        if (!frame) frame = requestAnimationFrame(tick)
      } else {
        cancelAnimationFrame(frame)
        frame = 0
        previousTime = 0
      }
    }

    onVisibilityChange = syncFrame
    document.addEventListener('visibilitychange', onVisibilityChange)

    function setFeed(progress, seconds = 0) {
      const envelope = Math.min(1, progress / .06, (1 - progress) / .06)
      const pulse = (Math.sin(seconds * Math.PI * 8) + .18 * Math.sin(seconds * Math.PI * 16)) / 1.18
      const vibration = pulse * envelope
      const strike = Math.floor(seconds / keyStrikeInterval)
      const strikeTime = (seconds % keyStrikeInterval) / .135
      const depression = strikeTime < 1 ? Math.sin(strikeTime * Math.PI) ** .8 * envelope : 0
      const activeKey = keySequence.length ? (strike * 7 + sheetNumber * 5) % keySequence.length : -1
      for (const [index, key] of keySequence.entries()) {
        key.node.position.y = key.y - (index === activeKey ? key.travel * depression : 0)
      }
      if (debug.value && host.value && activeKey >= 0) {
        const depth = keySequence[activeKey].travel * depression
        host.value.dataset.keyDepth = Math.max(Number(host.value.dataset.keyDepth || 0), depth).toFixed(5)
      }
      shapePaper(initialHeight + feedDistance * progress)
      if (platen) platen.rotation.x = initialRotation - feedDistance * progress / rollerRadius + .045 * vibration
      const swing = Math.sin(progress * Math.PI * 4) * Math.sin(progress * Math.PI)
      const returnPhase = Math.max(0, (progress - .78) / .22)
      if (carriage) {
        carriage.position.x = initialCarriageX + carriageTravel * .18 * swing + .020 * vibration
        carriage.position.y = initialCarriageY + .00065 * vibration
        carriage.position.z = initialCarriageZ + .0005 * vibration
        carriage.rotation.z = initialCarriageTilt + .002 * vibration
      }
      if (debug.value && host.value && carriage) {
        const offset = carriage.position.x - initialCarriageX
        minimumOffset = Math.min(minimumOffset, offset)
        maximumOffset = Math.max(maximumOffset, offset)
        host.value.dataset.carriageOffset = offset.toFixed(5)
        host.value.dataset.carriageRange = [minimumOffset, maximumOffset].map(value => value.toFixed(5)).join(',')
      }
      if (paperBail) paperBail.rotation.x = initialBailX + .005 * vibration
      if (returnLever) {
        returnLever.rotation.y = initialLeverY + .18 * Math.sin(Math.PI * returnPhase)
      }
    }

    function removeFlyingPage(entry) {
      scene.remove(entry.mesh, entry.shadow)
      entry.mesh.geometry.dispose()
      entry.mesh.material.dispose()
      entry.shadow.geometry.dispose()
      entry.shadow.material.dispose()
      flyingPages.splice(flyingPages.indexOf(entry), 1)
    }

    function detachPaper() {
      model.updateMatrixWorld(true)
      scene.attach(paper)
      paper.frustumCulled = false
      paper.receiveShadow = false
      const nextGeometry = geometry.clone()
      const pivot = geometry.boundingBox.getCenter(new THREE.Vector3())
      const worldPivot = paper.localToWorld(pivot.clone())
      geometry.translate(-pivot.x, -pivot.y, -pivot.z)
      paper.position.copy(worldPivot)
      const lane = sheetNumber % 12
      const direction = lane % 2 ? 1 : -1
      const spread = [.72, 1.12, .9, 1.38, 1.0, 1.5][lane % 6]
      const rise = [.72, 1.16, .9, 1.4][Math.floor(lane / 2) % 4]
      const spin = [.85, 1.3, 1.05, 1.55][lane % 4]
      const crosswind = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
      const distanceLayer = lane % 3
      const flightProfiles = [
        {
          path: [[0,0,0],[.01,.05,.02],[.06,.15,.05],[.13,.11,.02],[.10,.27,-.04],[.20,.36,-.11],[.35,.52,-.18]],
          rotation: [[0,0,0],[.18,.25,.08],[.55,1.48,.3],[-.25,2.65,.7],[.3,3.35,.4],[-.2,4.7,1.1],[.45,6.1,1.4]]
        },
        {
          path: [[0,0,0],[.03,.03,.04],[.14,.07,.09],[.22,.13,.04],[.15,.24,-.02],[.27,.29,-.10],[.42,.45,-.15]],
          rotation: [[0,0,0],[.45,.2,-.1],[.8,.65,.5],[.15,1.6,1.2],[-.5,2.8,1.8],[.4,3.5,2.4],[.2,4.9,3.1]]
        },
        {
          path: [[0,0,0],[.04,.035,.01],[.17,.06,.04],[.24,.17,.01],[.15,.25,-.08],[.35,.40,-.12],[.45,.55,-.2]],
          rotation: [[0,0,0],[-.2,.7,.15],[.4,1.6,.7],[.65,2.6,1.1],[-.3,3.2,.8],[.2,4.8,1.6],[-.4,6.4,2.1]]
        },
        {
          path: [[0,0,0],[.005,.06,.01],[-.04,.15,.05],[.10,.23,.02],[-.05,.30,-.04],[.12,.40,-.08],[.30,.56,-.17]],
          rotation: [[0,0,0],[.15,.25,-.1],[-.65,.9,-.4],[.4,2.15,.3],[.65,2.8,.8],[-.3,4.2,.35],[.5,5.5,1.2]]
        }
      ]
      const profile = flightProfiles[lane % flightProfiles.length]
      const path = new THREE.CatmullRomCurve3(profile.path.map(([x, y, z]) =>
        crosswind.clone().multiplyScalar(x * direction * spread)
          .add(new THREE.Vector3(0, y * rise, z * (distanceLayer === 2 ? 1.7 : .8)))))
      const rotations = new THREE.CatmullRomCurve3(profile.rotation.map(([x, y, z]) =>
        new THREE.Vector3(x, y * direction * spin, z * direction)))
      // Bend follows the lift, edge-on turn, recovery and next gust.
      const flex = new THREE.CatmullRomCurve3([
        [0,0,0], [1.2,.65,.3], [.35,1.25,.6], [-.8,.25,-.5],
        [.55,-.85,.4], [1.0,.6,-.2], [.2,-.3,.1]
      ].map(([curl, bend, twist]) => new THREE.Vector3(curl, bend, twist)))
      flyingPages.push({
        mesh: paper, origin: paper.position.clone(), orientation: paper.quaternion.clone(),
        base: new Float32Array(vertices.array), age: 0, lane: sheetNumber++, path, rotations, flex,
        duration: 12 + (lane % 4) * .9, pivotY: pivot.y, shadow: createPaperShadow()
      })
      if (flyingPages.length > 18) removeFlyingPage(flyingPages[0])
      if (leaving.value) {
        nextGeometry.dispose()
        burnTime = 0
        const points = []
        const origins = []
        for (const entry of flyingPages) {
          entry.mesh.updateWorldMatrix(true, false)
          const positions = entry.mesh.geometry.attributes.position
          for (let i = 0; i < 4; i++) {
            const index = (entry.lane * 29 + i * 67) % positions.count
            const point = new THREE.Vector3().fromBufferAttribute(positions, index).applyMatrix4(entry.mesh.matrixWorld)
            origins.push(point)
            points.push(point.x, point.y, point.z)
          }
        }
        const ashGeometry = new THREE.BufferGeometry()
        ashGeometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
        ash = new THREE.Points(ashGeometry, new THREE.PointsMaterial({ color: 0x715b48, size: .002, transparent: true, opacity: .65, depthWrite: false }))
        ash.userData.origins = origins
        scene.add(ash)
        return
      }
      const next = new THREE.Mesh(nextGeometry, createPaperMaterial(THREE, manuscriptTextures[sheetNumber % manuscriptTextures.length]))
      next.name = 'FeedPaper'
      next.receiveShadow = true
      anchor.add(next)
      paper = next
      geometry = next.geometry
      vertices = geometry.attributes.position
      elapsed = 0
      lastProgress = -1
      releaseStarted = false
      setFeed(0)
    }

    function updateFlyingPages(seconds) {
      for (const entry of [...flyingPages]) {
        entry.age += seconds
        if (entry.age >= entry.duration && burnTime < 0) {
          removeFlyingPage(entry)
          continue
        }
        const t = entry.age
        const progress = Math.min(1, t / entry.duration)
        const direction = entry.lane % 2 ? 1 : -1
        entry.path.getPoint(progress, entry.mesh.position).add(entry.origin)
        const rotation = entry.rotations.getPoint(progress)
        angles.set(rotation.x, rotation.y, rotation.z)
        entry.mesh.quaternion.copy(entry.orientation).multiply(turn.setFromEuler(angles))
        entry.mesh.scale.setScalar(1)
        const flexNow = entry.flex.getPoint(progress)
        const flexLag = entry.flex.getPoint(Math.max(0, progress - .18 / entry.duration))
        const positions = entry.mesh.geometry.attributes.position
        for (let index = 0; index < positions.count; index++) {
          const x = entry.base[index * 3]
          const y = entry.base[index * 3 + 1]
          const v = Math.max(0, Math.min(1, (y + entry.pivotY + .03) / (paperHeight + .03)))
          const leadingEdge = .5 + direction * x / paperWidth
          const response = .65 * leadingEdge + .35 * v
          const curl = direction * THREE.MathUtils.lerp(flexLag.x, flexNow.x, response)
          const bend = THREE.MathUtils.lerp(flexLag.y, flexNow.y, response)
          const twist = THREE.MathUtils.lerp(flexLag.z, flexNow.z, response)
          const across = x / paperWidth
          const along = y / (paperHeight + .03)
          const lateral = across * curl
          const vertical = along * bend
          const curvedX = Math.abs(curl) > .00001 ? Math.sin(lateral) * paperWidth / curl : x
          const curvedY = Math.abs(bend) > .00001 ? Math.sin(vertical) * (paperHeight + .03) / bend : y
          const edgeZ = Math.abs(curl) > .00001 ? (1 - Math.cos(lateral)) * paperWidth / curl : 0
          const tipZ = Math.abs(bend) > .00001 ? (1 - Math.cos(vertical)) * (paperHeight + .03) / bend : 0
          positions.setXYZ(index, curvedX, curvedY, entry.base[index * 3 + 2] + edgeZ + tipZ + .012 * across * along * twist)
        }
        positions.needsUpdate = true
        entry.mesh.geometry.computeVertexNormals()
        entry.mesh.material.transparent = true
        entry.mesh.material.opacity = burnTime < 0 ? Math.min(1, (entry.duration - t) / .65) : 1
        updatePaperShadow(entry)
      }
      if (debug.value && host.value) {
        host.value.dataset.flyingCount = String(flyingPages.length)
        host.value.dataset.sheetsReleased = String(sheetNumber)
      }
    }

    function tick(time) {
      frame = 0
      if (!canAnimate()) return
      // Throttle continuous rendering only. Keep departure at native refresh.
      const interval = 1000 / (coarsePointer.matches ? 30 : 60)
      if (!leaving.value && previousTime && time - previousTime < interval - 1) {
        syncFrame()
        return
      }
      const delta = previousTime ? Math.min(time - previousTime, 100) : 0
      previousTime = time
      driftDust(Math.min(delta / 1000, .05))
      if (burnTime >= 0) {
        // Count presented frames: a stalled/background tab must not skip the burn.
        const burnDelta = Math.min(delta / 1000, .05)
        burnTime += burnDelta
        feedPhase.value = navigating ? 'navigating' : 'burning'
        updateFlyingPages(burnDelta * .18)
        for (const [index, entry] of flyingPages.entries()) {
          entry.mesh.material.userData.burn.value = THREE.MathUtils.clamp((burnTime - burnDelay - index * burnStagger) / burnDuration, 0, 1)
        }
        if (ash) {
          const positions = ash.geometry.attributes.position
          for (let i = 0; i < positions.count; i++) {
            const age = Math.max(0, burnTime - .45 - (i % 9) * .08)
            const origin = ash.userData.origins[i]
            positions.setXYZ(i, origin.x + Math.sin(i * 2.3 + age * 2) * age * .008, origin.y + age * .035, origin.z + Math.cos(i * 1.7) * age * .008)
          }
          positions.needsUpdate = true
          const burnEnd = burnDelay + burnDuration + Math.max(0, flyingPages.length - 1) * burnStagger
          ash.material.opacity = Math.min(.65, Math.max(0, (burnTime - .35) * 1.5)) * THREE.MathUtils.clamp((burnEnd + ashTail - burnTime) / ashTail, 0, 1)
        }
        renderer.render(scene, camera)
        const allBurned = flyingPages.every(entry => entry.mesh.material.userData.burn.value >= 1)
        if (host.value) host.value.dataset.burnProgress = Math.min(...flyingPages.map(entry => entry.mesh.material.userData.burn.value), 1).toFixed(3)
        const burnCompleteAt = burnDelay + burnDuration + Math.max(0, flyingPages.length - 1) * burnStagger
        // Keep the glowing erosion readable, then close the scene to full black
        // only after the final sheet has disappeared.
        const burnRatio = THREE.MathUtils.clamp(burnTime / burnCompleteAt, 0, 1)
        const closingRatio = THREE.MathUtils.clamp((burnTime - burnCompleteAt) / ashTail, 0, 1)
        const shade = .55 * burnRatio * burnRatio + .45 * closingRatio * closingRatio * (3 - 2 * closingRatio)
        host.value?.closest('.static-writing-room').style.setProperty('--scene-shade', shade.toFixed(4))
        if (allBurned && burnTime > burnCompleteAt + ashTail) enterDiary()
        syncFrame()
        return
      }
      elapsed += leaving.value ? delta * 2 : delta
      const timeInFeed = Math.max(0, elapsed - feedPause)
      const position = Math.min(1, timeInFeed / feedDuration)
      const progress = position * position * (3 - 2 * position)
      if (progress !== lastProgress) {
        setFeed(progress, timeInFeed / 1000)
        lastProgress = progress
      }
      if (progress >= 1) {
        if (!releaseStarted) {
          releaseStarted = true
          setFeed(1)
        }
        const release = Math.min(1, (timeInFeed - feedDuration) / releaseDuration)
        const ease = release * release * (3 - 2 * release)
        shapePaper(paperHeight)
        // Unroll the trailing edge before it clears the platen.
        for (let row = rows - wrapRows; row <= rows; row++) {
          const tail = (row - (rows - wrapRows)) / wrapRows
          for (let column = 0; column < columns; column++) {
            const index = row * columns + column
            vertices.setY(index, vertices.getY(index) * (1 - ease) - .03 * tail * ease)
            vertices.setZ(index, vertices.getZ(index) * (1 - ease))
          }
        }
        vertices.needsUpdate = true
        geometry.computeVertexNormals()
        paper.position.y = .05 * ease
        if (platen) platen.rotation.x = initialRotation - (feedDistance + .05 * ease) / rollerRadius
        feedPhase.value = 'releasing'
        if (release === 1) detachPaper()
      } else {
        feedPhase.value = elapsed < feedPause ? 'loaded' : 'feeding'
      }
      updateFlyingPages(document.hidden ? 0 : delta / 1000)
      renderer.render(scene, camera)
      syncFrame()
    }
    replayFeed = () => {
      if (leaving.value) return
      cancelAnimationFrame(frame)
      frame = 0
      elapsed = 0
      previousTime = 0
      lastProgress = -1
      minimumOffset = 0
      maximumOffset = 0
      releaseStarted = false
      sheetNumber = 0
      if (debug.value && host.value) host.value.dataset.keyDepth = '0'
      for (const entry of [...flyingPages]) removeFlyingPage(entry)
      paper.position.set(0, 0, 0)
      if (motionPreference.matches) {
        setFeed(1)
        feedPhase.value = 'complete'
        renderer.render(scene, camera)
      } else {
        setFeed(0)
        renderer.render(scene, camera)
        feedPhase.value = 'loaded'
        syncFrame()
      }
    }
    onMotionChange = () => {
      if (leaving.value && motionPreference.matches) enterDiary()
      else replayFeed()
    }
    motionPreference.addEventListener('change', onMotionChange)
    replayFeed()
    renderer.domElement.removeAttribute('aria-hidden')
    status.value = 'ready'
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
  <section class="static-writing-room vp-raw" :class="{ 'is-leaving': leaving }" :aria-busy="leaving" aria-labelledby="diary-title">
    <div class="window-glow" aria-hidden="true" />
    <BeijingClock class="room-clock" />
    <VPNavBarSearch v-if="!leaving" class="room-search" />
    <div class="static-room-copy">
      <p class="room-edition">A PERSONAL ARCHIVE / VOL. 01</p>
      <h1 id="diary-title">
        <a :href="withBase(currentSection.target)" :aria-disabled="leaving" @click="openDiary" @contextmenu="$event.pointerType === 'touch' && $event.preventDefault()">
          <span :class="{ 'projects-title': section === 'projects' }">{{ currentSection.title }}</span>
        </a>
      </h1>
      <div class="room-switch" role="group" aria-label="首页内容切换">
        <button type="button" :aria-pressed="section === 'diary'" :disabled="leaving" @click="section = 'diary'"><span>DIARY</span></button>
        <span aria-hidden="true">&amp;</span>
        <button type="button" :aria-pressed="section === 'projects'" :disabled="leaving" @click="section = 'projects'"><span>PROJECTS</span></button>
      </div>
    </div>
    <div ref="host" class="static-model" :class="{ 'is-model-ready': status === 'ready' }" :style="posterStyle" :data-feed-phase="feedPhase">
      <div class="model-poster" role="img" aria-label="奶油色复古打字机预览" :aria-hidden="status === 'ready'" />
    </div>
    <label v-if="debug && status === 'ready'" class="paper-debug-control">
      <input v-model="markerVisible" type="checkbox" @change="setMarkerVisible(markerVisible)">
      显示出纸锚点 · 纸宽 210 mm
    </label>
    <button v-if="debug && status === 'ready'" class="feed-replay" type="button" @click="replayFeed">重新开始送纸与飞行</button>
    <div class="room-colophon"><span>{{ currentSection.description }}</span><a :href="withBase(currentSection.target)" :aria-disabled="leaving" @click="openDiary">{{ currentSection.cta }}</a></div>
    <div class="scene-dim" aria-hidden="true" />
  </section>
</template>

<style scoped>
.static-writing-room {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background:
    radial-gradient(ellipse 74% 55% at 44% 76%, rgb(var(--desk-ambient, 177 135 89) / .09), transparent),
    var(--hero-wall, #181918);
  color: var(--hero-ink, #e5ddce);
  min-height: 100svh;
  padding: 60px 0 24px;
}
:global(html[data-hero-tone='light'] .static-writing-room) { --desk-ambient: 255 250 222; }
.window-glow {
  --ray-light: 255 230 178;
  --ray-haze: 209 170 119;
  --ray-strength: .48;
  position: absolute;
  z-index: -1;
  inset: 0;
  pointer-events: none;
  mask-image: linear-gradient(to right, transparent, #000 clamp(14px, 4vw, 40px), #000);
}
.window-glow::before {
  content: '';
  position: absolute;
  left: var(--beam-x, 12%);
  top: var(--beam-y, -64px);
  width: var(--beam-length, 83vmin);
  height: clamp(100px, 31vw, 345px);
  transform: translateY(-50%) rotate(var(--beam-angle, 55deg));
  transform-origin: left center;
  background:
    radial-gradient(ellipse 98% 31% at 0% 49%, rgb(var(--ray-light) / var(--ray-strength)), rgb(var(--ray-light) / .19) 34%, rgb(var(--ray-light) / .065) 65%, transparent 100%),
    radial-gradient(ellipse 100% 50% at 6% 51%, rgb(var(--ray-haze) / .24), rgb(var(--ray-haze) / .10) 48%, rgb(var(--ray-haze) / .03) 77%, transparent 100%);
  mask-image: conic-gradient(from 0deg at -16% 50%, transparent 59deg, #0004 73deg, #000 83deg 97deg, #0004 107deg, transparent 121deg);
}
:global(html[data-hero-tone='light'] .window-glow) {
  --ray-light: 255 253 238;
  --ray-haze: 207 158 94;
  --ray-strength: .83;
}
.static-room-copy { position: relative; z-index: 2; text-align: center; padding: 0 20px; }
.room-clock { position: absolute; top: 20px; right: clamp(20px, 5vw, 64px); z-index: 3; padding: 0; color: var(--hero-ink, #e5ddce); pointer-events: none; }
.room-clock :deep(span) { color: var(--hero-muted, #b1a99b); }
.room-search.VPNavBarSearch {
  position: absolute;
  z-index: 4;
  top: 6px;
  left: clamp(8px, 4vw, 52px);
  padding: 0;
}
.room-search :deep(.DocSearch-Button) {
  min-width: 44px;
  min-height: 44px;
  color: var(--hero-ink, #e5ddce);
  background: transparent;
}
.room-search :deep(.DocSearch-Search-Icon) { color: inherit; }
.room-search :deep(.DocSearch-Button:focus-visible) { outline: 2px solid currentColor; }
@media (max-width: 380px) {
  .room-clock :deep(span) { display: none; }
}
.room-edition { font-size: 10px; letter-spacing: .2em; color: var(--hero-muted, #b1a99b); }
.static-room-copy h1 { font: 400 clamp(46px, 7vw, 90px)/1.1 var(--blog-font-manuscript); letter-spacing: -.04em; margin: 20px 0 14px; }
.static-room-copy h1 { container-type: inline-size; }
.static-room-copy h1 a {
  display: inline-block;
  vertical-align: top;
  max-width: 100%;
  overflow-wrap: anywhere;
  color: inherit;
  text-decoration: none;
}
.static-room-copy h1 a span { display: block; }
/* MY PROJECTS occupies about 6.16em. Allow wrapping at large accessibility sizes. */
.projects-title { font-size: clamp(.8em, 16cqi, 1em); }
.room-switch { display:flex; justify-content:center; align-items:baseline; gap:12px; font:12px var(--blog-font-manuscript); letter-spacing:.09em; color:var(--hero-muted, #aaa294); }
.room-switch button { padding:3px 0; border:0; border-bottom:1px solid transparent; background:none; color:inherit; font:inherit; letter-spacing:inherit; cursor:pointer; transition:color .2s, border-color .2s; }
@media (hover:hover) and (pointer:fine) {
  .room-switch button:hover { color:var(--hero-ink, #e5ddce); }
}
@media (pointer:coarse) {
  .room-switch button { min-width:44px; min-height:44px; }
}
/* Keep the label and its underline at full width during touch feedback. */
.room-switch button[data-touch-pressed] { scale: none; }
@media (any-pointer:coarse) and (prefers-reduced-motion:no-preference) {
  .room-switch button {
    transition:color .2s, border-color .2s,
      opacity var(--blog-press-duration) var(--blog-interaction-easing);
  }
}
.room-switch button:focus-visible { color:var(--hero-ink, #e5ddce); }
.room-switch button[aria-pressed='true'] { color:var(--hero-ink, #e5ddce); }
.room-switch button:focus-visible { outline:1px solid currentColor; outline-offset:4px; }
.static-model { position: relative; width: min(100%, 900px); height: clamp(300px, 42vw, 490px); margin: -5px auto clamp(46px, 7vw, 108px); }
.model-poster {
  position: absolute;
  /* The exported camera has 42% overscan around the same fitting box as the live scene. */
  inset: -21%;
  background: var(--room-poster-night) center / contain no-repeat;
  pointer-events: none;
}
:global(html[data-hero-tone='light']) .model-poster { background-image: var(--room-poster-day); }
.static-model :deep(canvas) { display: block; max-width: 100%; pointer-events: none; opacity: 0; }
.model-poster, .static-model :deep(canvas) { transition: opacity .28s ease; }
.is-model-ready .model-poster { opacity: 0; }
.is-model-ready :deep(canvas) { opacity: 1; }
.paper-debug-control { display: flex; justify-content: center; gap: 8px; font-size: 11px; color: #796e60; margin-bottom: 12px; }
.feed-replay { display: block; margin: 0 auto 18px; background: transparent; border-bottom: 1px solid #9d907c; color: #796e60; font: inherit; font-size: 11px; cursor: pointer; }
.room-colophon { display: flex; justify-content: space-between; gap: 12px; padding: 0 clamp(20px, 5vw, 64px); font-size: 10px; letter-spacing: .1em; color: var(--hero-muted, #b1a99b); }
.room-colophon a { color: inherit; }
.static-room-copy, .window-glow { transition: opacity .6s ease; }
.scene-dim { position: fixed; inset: 0; z-index: 90; background: #080808; opacity: var(--scene-shade, 0); pointer-events: none; }
.is-leaving .scene-dim { pointer-events: auto; }
.is-leaving a { cursor: wait; }
@media (prefers-reduced-motion: reduce) {
  .static-room-copy, .window-glow, .model-poster, .static-model :deep(canvas) { transition: none; }
}
@media (max-width: 639px) {
  .static-writing-room { padding-top: 50px; min-height: 100svh; }
  .static-model { height: 360px; margin-top: 10px; }
  .static-room-copy h1 { font-size: clamp(38px, 10.5vw, 64px); }
  .room-edition { font-size: 8px; }
  .room-colophon { font-size: 8px; }
}
</style>
