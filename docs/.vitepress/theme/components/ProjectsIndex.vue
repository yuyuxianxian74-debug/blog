<script setup>
import { withBase } from 'vitepress'
import { projectFields } from '../projectFields.js'
import ProjectIndexDiagram from './ProjectIndexDiagram.vue'
import EngineeringBackground from './EngineeringBackground.vue'
</script>

<template>
  <main class="project-index" aria-labelledby="project-index-title">
    <EngineeringBackground variant="index" />
    <div class="index-inner">
      <div class="index-masthead">
        <span>INDEX / ENGINEERING ARCHIVE</span>
        <span class="index-meta">
          <span class="index-reference" aria-hidden="true">WM / INDEX — 01</span>
          <span>({{ String(projectFields.length).padStart(2, '0') }})</span>
        </span>
      </div>
      <header class="index-intro">
        <h1 id="project-index-title">Contents.</h1>
        <p class="index-subtitle">A collection of things I've built and explored.</p>
      </header>
      <ol class="index-fields" aria-label="项目技术领域">
        <li v-for="field in projectFields" :key="field.slug" class="index-field" :class="`field-${field.slug}`">
          <span class="field-number" aria-hidden="true">{{ field.number }}</span>
          <div class="field-copy">
            <h2>{{ field.title }}</h2>
            <p class="field-name">{{ field.name }} · {{ field.projects?.length ? field.projects.length + ' 个项目' : '暂无公开项目' }}</p>
            <p class="field-description">{{ field.description }}</p>
          </div>
          <div class="field-illustration"><ProjectIndexDiagram :field="field.slug" /></div>
          <a class="field-entry" :href="withBase(`/projects/${field.slug}`)" :aria-label="`Explore ${field.title} / ${field.name}`"><span class="field-label">Explore Field</span> <span class="field-arrow" aria-hidden="true">↗</span></a>
        </li>
      </ol>
      <div class="index-colophon"><span>WHISPER MAILBOX</span><span>PROCESS INTO PRACTICE.</span></div>
    </div>
  </main>
</template>

<style scoped>
.project-index { --field-bg:var(--wall, #f5f0e5); --field-ink:var(--room-ink, #493522); --field-muted:var(--room-muted, #806a53); --field-line:color-mix(in srgb, var(--field-ink) 48%, transparent); position:relative; z-index:1; isolation:isolate; background:var(--field-bg); color:var(--field-ink); min-height:calc(100svh - 64px); font-family:Arial,'Helvetica Neue','Microsoft YaHei',sans-serif; transition:background-color 1s ease, color 1s ease; }
.project-index :deep(.engineering-paper) { background:linear-gradient(110deg, color-mix(in srgb, var(--field-ink) 4%, transparent), transparent 35%, color-mix(in srgb, var(--field-ink) 3%, transparent)); }
.project-index :deep(.engineering-paper-grain) { opacity:.15; mix-blend-mode:soft-light; }
.project-index :deep(.engineering-margin), .project-index :deep(.engineering-footnote) { color:var(--field-muted); }
.index-inner {
  position:relative; z-index:1; max-width:1280px; margin:0 auto;
  padding:22px clamp(24px,5vw,80px) 28px;
}
.index-masthead { display:flex; justify-content:space-between; gap:20px; border-top:1px solid var(--field-line); padding-top:10px; font:11px/1.5 var(--blog-font-manuscript); letter-spacing:.06em; }
.index-meta { display:flex; align-items:baseline; gap:12px; white-space:nowrap; }
.index-reference { color:var(--field-muted); opacity:.65; font-size:8px; letter-spacing:.1em; }
.index-intro { display:flex; align-items:baseline; gap:clamp(16px,2.5vw,32px); margin:8px 0 18px; }
.index-intro h1 { margin:0; font:700 clamp(56px,6.5vw,92px)/.98 var(--project-display-font); letter-spacing:-.06em; }
.index-subtitle { margin:0; padding-inline-start:clamp(16px,2.5vw,32px); border-inline-start:1px solid var(--field-line); font:italic 14px/1.8 var(--blog-font-manuscript); color:var(--field-muted); }
.index-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); list-style:none; margin:0; padding:0; }
.index-field {
  --field-inset:clamp(16px,2.7vw,34px);
  --diagram-activation:0;
  position:relative; min-width:0; padding:20px var(--field-inset) 44px;
  border-top:1px solid var(--field-line);
  display:grid; grid-template-columns:auto minmax(0,1fr); grid-template-rows:1fr auto;
  gap:12px clamp(14px,2.4vw,30px);
}
.index-field:has(.field-entry:focus-visible) { --diagram-activation:1; }
@media (hover:hover) and (pointer:fine) {
  .index-field:hover { --diagram-activation:1; }
}
.index-field:nth-child(even) { border-left:1px solid var(--field-line); }
.index-field:nth-last-child(-n+2) { border-bottom:1px solid var(--field-line); }
.field-number { font:700 clamp(55px,6vw,86px)/1 var(--project-display-font); letter-spacing:-.075em; font-variant-numeric:lining-nums tabular-nums; }
.field-copy { padding-top:4px; }
.field-copy h2 { margin:0; font:500 clamp(21px,2.4vw,31px)/1.2 var(--project-display-font); letter-spacing:-.025em; }
.field-name { margin:8px 0 0; font:13px/1.7 var(--blog-font-manuscript); }
.field-description { max-width:39ch; margin:9px 0 0; color:var(--field-muted); font:12px/1.55 var(--blog-font-manuscript); }
.field-entry { position:absolute; inset:0; z-index:1; display:flex; align-items:flex-end; justify-content:flex-end; padding:0 var(--field-inset) 14px; color:inherit; text-decoration:none; font:11px/1.5 var(--blog-font-manuscript); letter-spacing:.03em; }
.field-entry:focus-visible { outline:2px solid var(--field-ink); outline-offset:-5px; }
.field-entry {
  box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--field-ink) calc(24% * var(--diagram-activation)), transparent);
  transition:box-shadow .2s ease;
}
.field-arrow {
  transform:translate(calc(3px * var(--diagram-activation)), calc(-2px * var(--diagram-activation)));
  transition:transform .2s ease;
}
.field-illustration { grid-column:1 / -1; justify-self:center; width:min(100%, 420px); height:clamp(132px,16vw,206px); pointer-events:none; }
.field-illustration :deep(.index-diagram) {
  color:color-mix(in srgb, var(--field-ink) calc(82% + 18% * var(--diagram-activation)), var(--field-muted));
}
@media (prefers-reduced-motion:reduce) {
  .field-entry,.field-arrow { transition:none; }
  .field-arrow { transform:none; }
}
.index-colophon { display:flex; justify-content:space-between; gap:16px; padding-top:24px; color:var(--field-muted); font:9px/1.6 var(--blog-font-manuscript); letter-spacing:.08em; }
@media (max-width:700px) {
  .index-inner { padding:18px 20px 24px; }
  .index-masthead { font-size:9px; gap:12px; }
  .index-meta { gap:8px; }
  .index-reference { font-size:7px; }
  .index-intro { flex-direction:column; align-items:flex-start; gap:8px; margin-bottom:18px; }
  .index-intro h1 { font-size:clamp(48px,12vw,72px); }
  .index-subtitle { font-size:12px; padding-inline-start:0; border-inline-start:0; }
  .index-fields { grid-template-columns:1fr; }
  .index-field,.index-field:nth-child(even) { --field-inset:0px; padding-top:17px; border-left:0; }
  .index-field:nth-last-child(-n+2) { border-bottom:0; }
  .index-field:last-child { border-bottom:1px solid var(--field-line); }
  .field-illustration { height:clamp(132px,38vw,185px); }
  .index-colophon { font-size:8px; }
}
</style>
