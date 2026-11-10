<script setup>
defineProps({ field: { type:String, required:true } })
const dots = Array.from({length:80},(_,i)=>({x:42+(i%10)*17,y:25+Math.floor(i/10)*17,solid:(i%10>Math.floor(i/10)+1)&&i%7!==0}))
</script>

<template>
  <svg class="field-art" viewBox="0 0 300 200" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true" focusable="false">
    <g v-if="field === 'backend'">
      <path class="guide" d="M13 16H290M13 184H290M26 6V194M274 6V194" stroke-dasharray="2 5"/>
      <path d="M46 42H113V70H46ZM144 89H221V120H144ZM45 144H113V171H45Z"/>
      <path d="M113 56H130V104H144M182 120V157H113M221 104H253V45H222"/>
      <circle cx="208" cy="45" r="14"/><circle cx="253" cy="157" r="12"/>
      <path d="M182 157H241M253 145V120M72 70V144" stroke-dasharray="4 4"/>
      <g fill="currentColor" stroke="none"><rect x="127" y="101" width="6" height="6"/><circle cx="182" cy="157" r="3"/><circle cx="253" cy="104" r="3"/></g>
      <g class="art-label"><text x="48" y="35">01 / INPUT</text><text x="153" y="109">SERVICE</text><text x="48" y="162">STORE</text><text x="194" y="21">SYSTEM / A</text></g>
      <path d="M9 100H34M21 88V112"/>
    </g>
    <g v-else-if="field === 'testing'">
      <path class="guide" d="M23 15H236V175H23ZM8 99H280M128 3V194" stroke-dasharray="2 5"/>
      <g v-for="(dot,i) in dots" :key="i"><circle v-if="dot.solid" :cx="dot.x" :cy="dot.y" r="2.3" fill="currentColor" stroke="none"/><rect v-else :x="dot.x-2.4" :y="dot.y-2.4" width="4.8" height="4.8" stroke-opacity=".5"/></g>
      <path d="M38 144L74 110L112 126L159 75L197 42" stroke-width="1.8"/>
      <rect x="222" y="115" width="49" height="49" fill="var(--field-art-paper, #f5f0e5)"/><path d="M233 138L243 148L260 128" stroke-width="2"/>
      <g class="art-label"><text x="38" y="190">08 × 10 / VALIDATION MATRIX</text><text x="231" y="105">PASS</text></g>
    </g>
    <g v-else-if="field === 'ai-agent'">
      <path class="guide" d="M15 181H289M16 17L280 161M47 10V190" stroke-dasharray="2 6"/>
      <path d="M29 109C60 109 62 50 106 50S145 91 167 91S195 24 250 24M106 50C129 50 108 151 161 151S204 100 273 132M167 91L219 93M161 151L202 178"/>
      <circle cx="29" cy="109" r="7"/><circle cx="106" cy="50" r="13"/><circle cx="167" cy="91" r="6" fill="currentColor"/>
      <circle cx="250" cy="24" r="6"/><circle cx="161" cy="151" r="9"/>
      <path d="M213 87H225V99H213ZM266 125H280V139H266ZM197 173H207V183H197Z"/>
      <path d="M95 50H117M106 39V61" class="guide"/>
      <g class="art-label"><text x="8" y="135">PROMPT</text><text x="92" y="28">AGENT</text><text x="230" y="80">TOOL / 01</text><text x="212" y="158">EVALUATE</text></g>
    </g>
    <g v-else>
      <path d="M28 24H255V175H28ZM28 49H255M66 24V175M177 49V175M177 126H255M225 126V175M225 156H255"/>
      <path d="M28 175A151 151 0 0 1 179 24M66 160A111 111 0 0 1 177 49M177 126A77 77 0 0 1 254 49M225 175A49 49 0 0 1 176 126M225 156A30 30 0 0 1 255 126"/>
      <path class="guide" d="M9 8H276M9 191H276M11 4V196M273 4V196" stroke-dasharray="2 5"/>
      <g fill="currentColor" stroke="none"><rect x="43" y="34" width="3" height="3"/><rect x="50" y="34" width="3" height="3"/><rect x="57" y="34" width="3" height="3"/><path d="M247 9H259V21H271V33H259V45H247V33H235V21H247Z"/></g>
      <g class="art-label"><text x="84" y="40">LAYOUT / 1 : 1.618</text><text x="18" y="189">GRID INTO FORM</text></g>
    </g>
  </svg>
</template>

<style scoped>
.field-art { display:block; width:100%; height:100%; color:#62472f; pointer-events:none; }
.guide { opacity:.27; }
.art-label { font:7px var(--blog-font-manuscript); letter-spacing:.06em; fill:currentColor; stroke:none; }
</style>
