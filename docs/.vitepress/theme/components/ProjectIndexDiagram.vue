<script setup>
import { useId } from 'vue'

defineProps({ field: { type: String, required: true } })

const arrowId = useId()
const arrow = `url(#${arrowId})`
const labels = {
  backend: '请求从 API 进入 Service，由 Service 访问数据库和缓存',
  testing: '测试输入经过用例矩阵，输出测试结果',
  'ai-agent': '任务交给 Agent，工具执行后的结果反馈给 Agent',
  creative: '从曲线草图到贝塞尔动效，再到交互界面'
}
const testResults = [
  [true, true, false, true],
  [true, false, true, true],
  [false, true, true, false],
  [true, true, false, true]
]
</script>

<template>
  <svg class="index-diagram" viewBox="0 0 360 155" role="img" :aria-label="labels[field]" focusable="false">
    <defs>
      <marker :id="arrowId" viewBox="0 0 8 8" markerWidth="7" markerHeight="7" refX="7" refY="4" orient="auto">
        <path d="M0 0L8 4 0 8Z" fill="currentColor" stroke="none" />
      </marker>
    </defs>
    <path class="guide" d="M10 18H350M10 137H350M17 11V144M343 11V144" />
    <path class="registration" d="M12 18H22M17 13V23M338 18H348M343 13V23M12 137H22M17 132V142M338 137H348M343 132V142" />

    <g v-if="field === 'backend'">
      <rect x="34" y="34" width="68" height="30" />
      <rect x="148" y="57" width="80" height="30" />
      <rect x="145" y="105" width="86" height="23" />
      <ellipse cx="295" cy="60" rx="25" ry="7" />
      <path d="M270 60V88A25 7 0 0 0 320 88V60" />
      <path d="M102 49H126V72H148" :marker-end="arrow" />
      <path d="M228 72H270" :marker-end="arrow" />
      <path class="branch" d="M188 87V105" :marker-end="arrow" />
      <path class="detail" d="M201 111h5v5h-5z M210 111h5v5h-5z M219 111h5v5h-5z M201 119h5v5h-5z M210 119h5v5h-5z M219 119h5v5h-5z" />
      <text x="68" y="49">API</text>
      <text x="188" y="72">Service</text>
      <text x="295" y="76">DB</text>
      <text x="173" y="117">Cache</text>
    </g>

    <g v-else-if="field === 'testing'">
      <rect x="30" y="64" width="59" height="26" />
      <path d="M89 77H120" :marker-end="arrow" />
      <path class="detail" d="M120 33H216V121H120ZM144 33V121M168 33V121M192 33V121M120 55H216M120 77H216M120 99H216" />
      <g v-for="(row, rowIndex) in testResults" :key="rowIndex" :transform="`translate(132 ${44 + rowIndex * 22})`">
        <path v-for="(passed, column) in row" :key="column" :transform="`translate(${column * 24} 0)`"
          :d="passed ? 'M-4 0L-1 3 4 -3' : 'M-3 -3L3 3M3 -3L-3 3'" stroke-width="1.35" />
      </g>
      <path d="M216 77H250" :marker-end="arrow" />
      <rect x="250" y="49" width="80" height="56" />
      <path class="detail" d="M250 69H330M276 80H315M276 93H307" />
      <path d="M259 80L262 83 266 77M259 93L262 96 266 90" />
      <text x="59.5" y="77">Input</text>
      <text x="290" y="59">Results</text>
    </g>

    <g v-else-if="field === 'ai-agent'">
      <rect x="32" y="42" width="63" height="29" rx="2" />
      <rect x="137" y="42" width="70" height="29" rx="2" />
      <rect x="259" y="42" width="66" height="29" rx="2" />
      <rect x="202" y="100" width="76" height="27" rx="2" />
      <path d="M95 56.5H137" :marker-end="arrow" />
      <path d="M207 56.5H259" :marker-end="arrow" />
      <path d="M292 71V102Q292 113.5 280 113.5H278" :marker-end="arrow" />
      <path d="M202 113.5H185Q172 113.5 172 100V71" :marker-end="arrow" />
      <text x="63.5" y="56.5">Task</text>
      <text x="172" y="56.5">Agent</text>
      <text x="292" y="56.5">Tool</text>
      <text x="240" y="113.5">Result</text>
    </g>

    <g v-else-if="field === 'creative'" class="creative-flow">
      <path d="M25 35H116V119H25ZM134 35H231V119H134ZM249 35H335V119H249ZM25 60H116M134 60H231M249 60H335" />
      <path d="M116 81H134" :marker-end="arrow" />
      <path d="M231 81H249" :marker-end="arrow" />
      <text x="70.5" y="47.5">Draft / Curve</text>
      <text x="182.5" y="47.5">Bézier / Motion</text>
      <text x="292" y="47.5">Interactive UI</text>
      <path class="detail" d="M35 78H106M35 91H106M35 104H106M45 69V111M62 69V111M79 69V111M96 69V111" />
      <path d="M36 105C56 103 53 87 75 87S95 81 105 71" />
      <path class="detail" d="M147 104L163 73M213 76L219 98" />
      <path d="M147 104C163 73 213 76 219 98" :marker-end="arrow" />
      <circle cx="147" cy="104" r="2" /><circle cx="163" cy="73" r="2" />
      <circle cx="213" cy="76" r="2" />
      <rect x="258" y="69" width="15" height="12" rx="1" class="selected-tab" />
      <rect x="277" y="69" width="15" height="12" rx="1" />
      <path d="M258 88H286V109H258ZM258 88L286 109M286 88L258 109" />
      <path class="detail" d="M294 90H326M294 98H326M294 106H318" />
    </g>
  </svg>
</template>

<style scoped>
.index-diagram {
  display:block; width:100%; height:100%; fill:none; stroke:currentColor; stroke-width:1;
  stroke-linecap:round; stroke-linejoin:round;
  transition:color .2s ease;
}
.guide {
  opacity:calc(.32 + .24 * var(--diagram-activation, 0)); stroke-dasharray:1 3;
  transition:opacity .2s ease;
}
.registration { opacity:var(--diagram-activation, 0); transition:opacity .2s ease; }
@media (prefers-reduced-motion:reduce) {
  .index-diagram,.guide,.registration { transition:none; }
}
.detail { opacity:.55; }
.branch { stroke-dasharray:3 3; }
.selected-tab { fill:currentColor; fill-opacity:.16; }
text {
  fill:currentColor; stroke:none; text-anchor:middle; dominant-baseline:central;
  font:11px var(--blog-font-manuscript);
}
.creative-flow text { font-size:9.5px; }
</style>
