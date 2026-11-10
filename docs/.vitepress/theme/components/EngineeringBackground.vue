<script setup>
defineProps({ variant: { type:String, default:'plain' }, field: { type:String, default:'' } })
</script>

<template>
  <div class="engineering-paper" aria-hidden="true">
    <div class="engineering-paper-grain" />
    <template v-if="variant === 'field'">
      <svg class="field-registration" viewBox="0 0 28 420" fill="none" focusable="false">
        <path d="M14 0V90M3 14H25M8 38H20M8 62H20M14 310V420M3 398H25M8 334H20M8 358H20" />
      </svg>
      <div class="field-watermark" :data-field="field">
        <svg viewBox="0 0 140 500" fill="none" focusable="false">
          <g class="watermark-guides"><path d="M12 8V490M128 8V490M3 30H137M3 470H137" stroke-dasharray="2 6"/><path d="M4 16H20M12 8V24M120 484H136M128 476V492" /></g>
          <g v-if="field === 'backend'">
            <path d="M28 75H104V111H28ZM42 166H118V208H42ZM18 270H94V310H18ZM66 111V140H80V166M80 208V239H56V270M56 310V355H78V390"/>
            <path d="M78 76V48H118V410H104" stroke-dasharray="3 5"/>
            <ellipse cx="78" cy="390" rx="26" ry="8"/><path d="M52 390V428C52 439 104 439 104 428V390M52 410C52 421 104 421 104 410"/>
            <g class="watermark-label"><text x="33" y="97">API / 01</text><text x="49" y="191">SERVICE</text><text x="24" y="295">MAPPER</text><text x="21" y="458">SYSTEM / STORE</text></g>
          </g>
          <g v-else-if="field === 'testing'">
            <g v-for="row in 12" :key="row">
              <rect v-for="col in 6" :key="col" :x="17 + col * 14" :y="45 + row * 19" width="3" height="3" :fill="(row * 3 + col) % 5 === 0 ? 'currentColor' : 'none'" />
            </g>
            <path d="M29 290L48 245L68 252L88 176L112 139M28 337H104V407H28ZM42 370L59 387L91 350M66 407V442H114"/>
            <path d="M8 315H132M8 429H132" stroke-dasharray="2 6"/>
            <g class="watermark-label"><text x="23" y="37">MATRIX / 06 × 12</text><text x="24" y="464">VERIFY / REPEAT</text></g>
          </g>
          <g v-else-if="field === 'ai-agent'">
            <path d="M40 61C40 110 102 107 91 156S20 201 39 259S116 295 96 351S52 387 59 438M91 156C103 188 115 205 110 224M39 259C19 284 12 315 31 339M96 351C116 375 122 393 114 413"/>
            <circle cx="40" cy="61" r="9"/><circle cx="91" cy="156" r="13"/><circle cx="39" cy="259" r="8"/><circle cx="96" cy="351" r="6" fill="currentColor"/><circle cx="59" cy="438" r="9"/>
            <path d="M104 218H116V230H104ZM25 333H37V345H25ZM108 407H120V419H108Z"/>
            <path class="watermark-guides" d="M20 61L114 413M15 156H125M15 351H125" stroke-dasharray="2 5"/>
            <g class="watermark-label"><text x="57" y="64">INPUT</text><text x="23" y="135">AGENT</text><text x="49" y="282">TOOL</text><text x="23" y="477">FLOW / EVALUATE</text></g>
          </g>
          <g v-else-if="field === 'creative'">
            <path d="M21 69H119V236H21ZM21 93H119M49 93V236M49 181H119M92 181V236M92 209H119M21 236A98 98 0 0 1 119 138M49 181A70 70 0 0 1 119 111M92 236A43 43 0 0 1 49 193M92 209A27 27 0 0 1 119 182"/>
            <path d="M22 302H118V398H22ZM22 350H118M70 302V398M22 398A96 96 0 0 1 118 302"/>
            <path d="M78 424H90V436H102V448H90V460H78V448H66V436H78Z" fill="currentColor" stroke="none"/>
            <g class="watermark-label"><text x="26" y="59">LAYOUT / 1.618</text><text x="26" y="416">FORM / STUDY</text></g>
          </g>
        </svg>
      </div>
    </template>
    <template v-if="variant === 'index'">
      <div class="engineering-margin engineering-margin-left">
        <svg viewBox="0 0 100 800" fill="none" focusable="false">
          <g class="margin-lines">
            <path d="M25 18V238M42 32V175M12 52H83M12 117H62M16 25H34M25 16V34M59 43V61M50 52H68"/>
            <path d="M25 71H31M25 91H35M25 137H31M25 157H35M25 197H31M25 217H35"/>
            <path d="M14 552H80M14 576H80M14 600H80M14 624H80M14 648H80M20 542V665M44 542V665M68 542V665" opacity=".45"/>
            <path d="M19 720V776M9 748H73M52 740V756M44 748H60"/>
          </g>
          <g class="margin-dots" fill="currentColor" stroke="none">
            <template v-for="row in 7" :key="row">
              <circle v-for="col in 5" :key="col" :cx="12 + col * 12" :cy="534 + row * 12" :r="(row + col) % 4 === 0 ? 1.5 : .8" />
            </template>
          </g>
          <text class="margin-label" transform="translate(14 365) rotate(-90)">ENGINEERING / FIELD RECORDS</text>
        </svg>
      </div>
      <div class="engineering-margin engineering-margin-right">
        <svg viewBox="0 0 150 900" fill="none" focusable="false">
          <g class="margin-lines">
            <path d="M113 14V226M101 25H126M104 49H119M104 73H126M104 97H119M104 121H126M104 145H119M104 169H126M104 193H119M104 217H126"/>
            <circle cx="155" cy="361" r="117"/><circle cx="155" cy="361" r="89"/>
            <path d="M18 361H148M111 219V499M38 443L146 266M46 279L148 443M75 254L146 470" opacity=".65"/>
            <path d="M24 589H140M24 613H140M24 637H140M24 661H140M36 577V677M60 577V677M84 577V677M108 577V677M132 577V677" opacity=".35"/>
            <path d="M106 749V864M67 836H137M98 780H114M98 804H119M98 828H114M98 852H119"/>
          </g>
          <g class="margin-label"><text x="89" y="40">00</text><text x="89" y="112">10</text><text x="89" y="184">20</text></g>
        </svg>
      </div>
      <span class="engineering-reference">WM / INDEX — 01</span>
      <span class="engineering-footnote">DRAWN FROM PRACTICE / ARCHIVE SERIES</span>
    </template>
  </div>
</template>

<style scoped>
/* Background art stays inside the outer margins, separate from field artwork. */
.engineering-paper {
  position:absolute;
  inset:0;
  z-index:0;
  overflow:hidden;
  pointer-events:none;
  background:
    radial-gradient(ellipse at 12% 4%, rgb(255 250 233 / 48%), transparent 62%),
    radial-gradient(ellipse at 88% 96%, rgb(139 108 67 / 5%), transparent 64%),
    linear-gradient(90deg, rgb(132 103 65 / 4%), transparent 9%, transparent 92%, rgb(132 103 65 / 3%));
}
.engineering-paper-grain {
  position:absolute;
  inset:0;
  background-image:url('../assets/paper-grain.svg');
  background-size:256px 256px;
  opacity:.24;
  mix-blend-mode:multiply;
  pointer-events:none;
}
.engineering-margin { position:absolute; width:clamp(32px, calc((100% - 1280px) / 2 + 40px), 120px); color:#705743; pointer-events:none; }
.engineering-margin svg { display:block; width:100%; height:100%; overflow:hidden; }
.engineering-margin-left { left:12px; top:65px; height:calc(100% - 130px); max-height:1200px; }
.engineering-margin-right { right:8px; top:24px; height:calc(100% - 70px); max-height:1360px; }
.margin-lines { stroke:currentColor; stroke-width:.8; opacity:.16; }
.margin-dots { opacity:.22; }
.margin-label { fill:currentColor; stroke:none; opacity:.32; font:7px var(--blog-font-manuscript); letter-spacing:.8px; }
.engineering-reference,.engineering-footnote { position:absolute; color:#806a53; opacity:.55; font:8px/1.5 var(--blog-font-manuscript); letter-spacing:.1em; }
.engineering-reference { top:16px; right:max(24px, calc((100% - 1120px) / 2)); }
.engineering-footnote { bottom:12px; left:50%; transform:translateX(-50%); white-space:nowrap; }
.field-watermark { position:absolute; right:8px; top:150px; width:clamp(32px, calc((100% - 1280px) / 2 + 40px), 170px); color:#705743; opacity:.15; pointer-events:none; }
.field-watermark svg { display:block; width:100%; height:auto; stroke:currentColor; stroke-width:1; }
.watermark-guides { opacity:.5; }
.watermark-label { font:6px var(--blog-font-manuscript); letter-spacing:.5px; fill:currentColor; stroke:none; }
.field-registration { position:absolute; top:84px; left:16px; width:28px; height:420px; stroke:#705743; stroke-width:.8; opacity:.14; }
@media (max-width:1023px) {
  .engineering-margin,.field-watermark,.field-registration { display:none; }
  .engineering-reference { font-size:7px; top:14px; }
  .engineering-footnote { font-size:7px; }
}
@media (max-width:639px) {
  .engineering-reference { top:8px; right:22px; font-size:6px; opacity:.45; }
  .engineering-footnote { display:none; }
}
</style>
