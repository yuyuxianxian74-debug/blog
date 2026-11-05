# 奶油色复古打字机 · V5 最终细修版

基于用户已认可的 V4，参照本轮三分之四照片和后续多角度参考图细修。保留 V4 文件，未修改博客或另建在线网站。

在线查看器：https://gltf-viewer.donmccurdy.com/ 。先选择本文件夹的 `typewriter_cream.glb`，再在查看器中选择该文件；此网址是通用查看工具，不会自动加载模型。

## 本轮细修

- **上盖与烤漆**：将折边肩部改为真实四分之一圆弧过渡，闭合两侧肩部与端面，细化下缘接缝；外壳粗糙度约 0.32、清漆 0.24，微法线更克制。
- **键帽字样**：字母略放大、加深；印刷油墨与键帽使用对齐的粗糙度图，实测油墨约 0.52、键帽约 0.35，减少高光吞字。保留 45 个按键的名称、布局和初始位置。
- **键盘内部**：功能键也补上短联动臂，增加凹槽内的低位横轴，不改变已认可的键床深度。
- **滚筒与旋钮**：补上端部细卡环、旋钮同心环、弧形侧支架、垫片与紧固件，原点仍在滚筒轴心。
- **回车杆**：金属端头改成真实圆头扁片，边缘有细小倒角。
- **多视角补充**：后背加入 25 条真实圆头通风开口，机壳具有 1.25 mm 壁厚，开口后方有独立凹入挡板；底板改为奶油色，并补充底部固定螺钉。保留四个橡胶脚垫。

后背通风槽不是黑色贴图或贴在表面的黑条。建模脚本对 5 个槽位进行射线比较，验证通过槽的射线命中更深的挡板，槽间射线命中外壳；结果见 `rear_vent_checks.json`。

多角度图用于补充可见结构与比例，不作为工程测量图。保持此前米制坐标、出纸位置和主要控制接口；本轮没有按图中约略尺寸整体缩放模型。

## 交付文件

- 网页运行时模型统一存放于 `../docs/public/models/typewriter-cream.glb`，与本文件夹的 `typewriter_cream.glb` 内容一致。
- `typewriter_cream.glb`：建模脚本导出的规范文件，嵌入全部纹理。
- `typewriter_cream.blend`：可编辑源文件，另含预览摄影棚。
- `build_typewriter.py`：完整建模、纹理生成和导出脚本。
- `render_previews.py`：正面、三分之四、机械特写、后视、左侧和底视图的相机设置。
- `textures/`：六张嵌入 GLB 的 PNG 原图。
- `gltf_validation.json`、`asset_inspection.json`、`threejs_validation.json`、`polish_checks.json`、`rear_vent_checks.json`：验证记录。

## 实测数据

| 指标 | 实测 |
| --- | --- |
| 宽 × 深 × 高（含回车杆） | 39.28 × 28.43 × 15.95 cm |
| 场景三角面 | 136,920 |
| GLB 大小 | 9,686,724 字节（约 9.69 MB） |
| 材质 / 嵌入贴图 | 2 / 6 |
| 独立按键 | 45，另有空格键 |
| 测试场景绘制调用 | 105，含测试地面 |
| Khronos glTF Validator | 0 错误、0 警告 |
| Three.js 实测 | 加载与机械节点通过，0 个页面脚本错误 |

完整包围盒包括伸出的回车杆，左右不对称。脚垫底部约在世界 Y=0.001 m。没有真实设备 FPS 基准；验证浏览器使用软件 WebGL 2，不能把其帧率当作手机性能结论。

## 动画节点与坐标

Blender 为 Z-up、前方 -Y；导出 glTF 为 Y-up、前方 +Z，单位为米。

```text
Typewriter
├── Body
├── Keyboard
│   ├── Keys
│   │   └── Key_A、Key_Q 等 45 个独立按键
│   └── Spacebar
├── Carriage
│   ├── Platen
│   ├── PaperGuide
│   ├── PaperBail
│   ├── ReturnLever
│   └── PaperSpawnPoint
└── Mechanics
    ├── Typebars
    └── Ribbon
```

- 按键与空格键：沿局部 -Y 下压约 0.0025 m，保存并恢复初始位置。
- Platen：绕局部 X 旋转，半径 0.0165 m，旋钮随动。
- Carriage：沿局部 X 横移；建议初期限制 ±0.035 m，再按纸张路径调整。
- ReturnLever：绕局部 Y 旋转，原点在左侧支点。
- PaperBail：绕局部 X 抬起。
- PaperSpawnPoint：Carriage 的子节点，静止世界位置约 `(0, 0.1445, -0.110)` m，局部位置 `(0, 0.0185, 0.003)` m，与 V4 一致。

纸张由 Three.js 独立生成，建议宽度 0.21 m。锚点只定义出口，不包含滚筒包裹路径、碰撞或释放逻辑。打字杆仍为整组组件，没有逐杆绑定或内置机械联动，也没有纸张、飞纸、燃烧或 AnimationClip。

## 材质与纹理

两个 glTF PBR 材质，六张 UV 纹理全部嵌入：

- `enamel_basecolor.png`、`enamel_orm.png`、`enamel_normal.png`：1024²。
- `mechanics_basecolor.png`、`mechanics_orm.png`、`mechanics_normal.png`：2048²。

ORM 中 G 为 Roughness、B 为 Metallic，R 为白色预留值。没有把摄影棚的固定阴影或反射烘焙进贴图。字母来自图集，不是高面数文字几何。清漆使用 `KHR_materials_clearcoat`；未使用 Draco/KTX，无需额外解码器。

## Three.js 接入

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const { scene: model } = await new GLTFLoader().loadAsync('/assets/typewriter_cream_v5.glb');
scene.add(model);
const key = model.getObjectByName('Key_A');
const platen = model.getObjectByName('Platen');
const lever = model.getObjectByName('ReturnLever');
const spawn = model.getObjectByName('PaperSpawnPoint');
const restY = key.position.y;
key.position.y = restY - 0.0025;
platen.rotation.x += 0.2;
lever.rotation.y += 0.1;
model.updateMatrixWorld(true);
const exitWorld = spawn.getWorldPosition(new THREE.Vector3());
```

使用环境反射和左上方柔光检查材质；仅添加环境光不会得到预览中的金属反射。灯光、地面、相机均不在 GLB 中。

## 重建

Blender 4.3.2；Blender Python 需 NumPy 与 Pillow；字体使用系统 DejaVu Sans Mono，仅栅格化进纹理。

```bash
blender -b -t 8 --python build_typewriter.py -- --draft --no-render
blender -b -t 8 --python render_previews.py
python inspect_asset.py
```

已有正确贴图且只改几何时可加 `--reuse-textures`。浏览器检查源码与 npm 锁文件位于 `validation-env/`；安装依赖后，在本目录启动 HTTP 服务，再运行浏览器脚本。`render_previews.py` 使用 1200×960 的主视角与特写、960×768 的后视与侧视图。

## 边界

本版是参照照片可见信息完成的程序化细修资产。背面按新参考补充，但内部传动和装配公差仍简化，没有实物扫描或精密测量依据；不能等同于完整工程复刻。预览保留少量实时渲染采样颗粒。原版与 V4 均保留。

