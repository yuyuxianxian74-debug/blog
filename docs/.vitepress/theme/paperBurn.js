// UV-space erosion stays attached to the paper as its geometry bends and turns.
export function createPaperMaterial(THREE, texture) {
  const burn = { value: 0 }
  const material = new THREE.MeshStandardMaterial({
    color: 0xe6dcc7, roughness: .87, metalness: 0,
    side: THREE.DoubleSide, transparent: true, map: texture || null
  })
  material.userData.burn = burn
  material.customProgramCacheKey = () => 'paper-edge-burn-v3'
  material.onBeforeCompile = shader => {
    shader.uniforms.paperBurn = burn
    shader.vertexShader = 'varying vec2 paperUV;\n' + shader.vertexShader
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\npaperUV = uv;')
    shader.fragmentShader = `
      uniform float paperBurn;
      varying vec2 paperUV;
      float paperHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float paperNoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(paperHash(i), paperHash(i + vec2(1, 0)), f.x),
          mix(paperHash(i + vec2(0, 1)), paperHash(i + vec2(1, 1)), f.x), f.y);
      }
    ` + shader.fragmentShader
    // A restrained ink bleed on the reverse, rather than a second bold mirrored print.
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, diffuse, .88);
    `)
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float grain = paperNoise(paperUV * 12.0) * .14 + paperNoise(paperUV * 43.0) * .035;
      float remaining = paperUV.y + grain - paperBurn * 1.19;
      if (remaining < 0.0) discard;
      float charBand = (1.0 - smoothstep(.006, .095, remaining)) * step(.015, paperBurn);
      vec3 charColor = mix(vec3(.055, .025, .012), vec3(.32, .13, .045), smoothstep(.012, .09, remaining));
      diffuseColor.rgb = mix(diffuseColor.rgb, charColor, charBand);
    `)
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      float ember = (1.0 - smoothstep(.003, .014, remaining)) * step(.015, paperBurn);
      totalEmissiveRadiance += vec3(.48, .095, .012) * ember;
    `)
  }
  return material
}
