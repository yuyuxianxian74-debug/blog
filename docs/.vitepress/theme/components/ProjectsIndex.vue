<script setup>
import { withBase } from 'vitepress'
import { projectFields } from '../projectFields.js'
import ProjectFieldArt from './ProjectFieldArt.vue'
import EngineeringBackground from './EngineeringBackground.vue'
</script>

<template>
  <main class="project-index" aria-labelledby="project-index-title">
    <EngineeringBackground variant="index" />
    <div class="index-inner">
      <div class="index-masthead"><span>INDEX / ENGINEERING ARCHIVE</span><span>({{ String(projectFields.length).padStart(2, '0') }})</span></div>
      <header class="index-intro">
        <p class="index-kicker">SELECTED FIELDS / PERSONAL PRACTICE</p>
        <h1 id="project-index-title">Contents.</h1>
        <p class="index-subtitle">A collection of things I've built and explored.</p>
      </header>
      <ol class="index-fields" aria-label="项目技术领域">
        <li v-for="field in projectFields" :key="field.slug" class="index-field" :class="`field-${field.slug}`">
          <span class="field-number" aria-hidden="true">{{ field.number }}</span>
          <div class="field-copy">
            <h2>{{ field.title }}</h2>
            <p class="field-name">{{ field.name }}</p>
            <p class="field-description">{{ field.description }}</p>
          </div>
          <div class="field-illustration"><ProjectFieldArt :field="field.slug" /></div>
          <a class="field-entry" :href="withBase(`/projects/${field.slug}`)" :aria-label="`Explore ${field.title} / ${field.name}`">Explore Field <span aria-hidden="true">↗</span></a>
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
.project-index :deep(.engineering-margin), .project-index :deep(.engineering-reference), .project-index :deep(.engineering-footnote) { color:var(--field-muted); }
.project-index :deep(.field-art) { --field-art-paper:var(--field-bg); color:var(--field-muted); }
.index-inner { position:relative; z-index:1; max-width:1280px; margin:0 auto; padding:44px clamp(24px,5vw,80px) 36px; }
.index-masthead { display:flex; justify-content:space-between; gap:20px; border-top:2px solid var(--field-line); padding-top:13px; font:11px/1.5 var(--blog-font-manuscript); letter-spacing:.06em; }
.index-intro { margin:78px 0 74px; }
.index-kicker { margin:0 0 20px; color:var(--field-muted); font:10px/1.6 var(--blog-font-manuscript); letter-spacing:.1em; }
.index-intro h1 { margin:0; font-size:clamp(64px,8vw,116px); font-weight:700; line-height:.95; letter-spacing:-.065em; }
.index-subtitle { margin:25px 0 0; font-family:var(--blog-font-manuscript); font-size:15px; line-height:1.8; color:var(--field-muted); }
.index-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); list-style:none; margin:0; padding:0; }
.index-field { position:relative; min-width:0; min-height:470px; padding:28px 38px 34px 0; border-top:1px solid var(--field-line); display:grid; grid-template-columns:112px minmax(0,1fr); align-content:start; column-gap:25px; }
.index-field:nth-child(even) { border-left:1px solid var(--field-line); padding-left:38px; padding-right:0; }
.index-field:nth-last-child(-n+2) { border-bottom:1px solid var(--field-line); }
.field-number { font-size:clamp(64px,7vw,104px); font-weight:600; line-height:1; letter-spacing:-.075em; }
.index-field:nth-child(3) .field-number,.index-field:nth-child(4) .field-number { color:transparent; -webkit-text-stroke:1px var(--field-ink); }
.field-copy { padding-top:8px; }
.field-copy h2 { margin:0; font-size:clamp(22px,2.2vw,30px); line-height:1.2; font-weight:500; letter-spacing:-.035em; overflow-wrap:normal; }
.field-name { margin:15px 0 0; font:14px/1.8 var(--blog-font-manuscript); }
.field-description { max-width:30ch; margin:22px 0 0; color:var(--field-muted); font-family:var(--blog-font-manuscript); font-size:12px; line-height:1.9; }
.field-entry { position:absolute; inset:0; z-index:1; display:flex; align-items:flex-end; justify-content:flex-end; padding:0 38px 30px 0; color:inherit; text-decoration:none; font:11px/1.5 var(--blog-font-manuscript); letter-spacing:.03em; }
.field-entry:focus-visible { outline:2px solid var(--field-ink); outline-offset:-5px; }
.field-illustration { position:absolute; bottom:70px; left:20px; width:250px; max-width:80%; height:167px; pointer-events:none; }
.field-testing .field-illustration { left:32%; width:225px; height:150px; }
.field-ai-agent .field-illustration { left:auto; right:24px; width:290px; height:193px; }
.field-creative .field-illustration { left:auto; right:15px; width:265px; height:177px; }
.index-colophon { display:flex; justify-content:space-between; gap:16px; padding-top:24px; color:var(--field-muted); font:9px/1.6 var(--blog-font-manuscript); letter-spacing:.08em; }
@media (min-width:640px) and (max-width:1023px) {
  .index-field { grid-template-columns:1fr; min-height:540px; padding-right:24px; }
  .index-field:nth-child(even) { padding-left:24px; }
  .field-number { font-size:70px; margin-bottom:16px; }
  .field-entry { padding-right:24px; }
  .field-illustration,.field-testing .field-illustration { left:16px; max-width:calc(100% - 32px); }
}
@media (max-width:639px) {
  .index-inner { padding:28px 22px; }
  .index-masthead { font-size:9px; gap:12px; }
  .index-intro { margin:60px 0 50px; }
  .index-intro h1 { font-size:72px; }
  .index-subtitle { max-width:28ch; font-size:13px; margin-top:20px; }
  .index-fields { grid-template-columns:1fr; }
  .index-field,.index-field:nth-child(even) { min-height:445px; padding:25px 0 30px; border-left:0; grid-template-columns:70px minmax(0,1fr); column-gap:20px; }
  .index-field:nth-last-child(-n+2) { border-bottom:0; }
  .index-field:last-child { border-bottom:1px solid var(--field-line); }
  .field-number { font-size:64px; }
  .field-copy h2 { font-size:23px; }
  .field-entry { padding-right:0; padding-bottom:25px; }
  .field-illustration { left:0; width:210px; height:140px; bottom:63px; }
  .field-testing .field-illustration { left:18%; width:210px; height:140px; }
  .field-ai-agent .field-illustration { right:0; width:240px; height:160px; }
  .field-creative .field-illustration { right:0; width:225px; height:150px; }
  .index-colophon { font-size:8px; }
}
</style>
