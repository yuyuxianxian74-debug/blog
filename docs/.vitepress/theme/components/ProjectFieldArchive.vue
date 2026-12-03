<script setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { projectFields } from '../projectFields.js'
import ProjectFieldArt from './ProjectFieldArt.vue'
import EngineeringBackground from './EngineeringBackground.vue'

const { frontmatter } = useData()
const field = computed(() => projectFields.find(item => item.slug === frontmatter.value.projectField))
</script>

<template>
  <main v-if="field" class="field-archive" aria-labelledby="field-archive-title">
    <EngineeringBackground variant="field" :field="field.slug" />
    <div class="archive-inner">
      <nav class="project-field-masthead" aria-label="项目导航">
        <a :href="withBase('/projects/')">← PROJECT INDEX</a>
        <span>FIELD / {{ field.number }}</span>
      </nav>
      <header class="archive-heading">
        <p class="archive-kicker">ENGINEERING ARCHIVE / {{ field.number }}</p>
        <h1 id="field-archive-title">{{ field.title }}</h1>
        <p class="archive-name">{{ field.name }}</p>
        <p class="archive-description">{{ field.description }}</p>
      </header>
      <section v-if="field.projects?.length" class="archive-projects" aria-labelledby="archive-projects-title">
        <h2 id="archive-projects-title" class="archive-kicker">SELECTED WORKS / 项目档案</h2>
        <ul class="project-list">
          <li v-for="project in field.projects" :key="project.slug" class="project-entry">
            <div class="project-summary">
              <p class="project-subtitle">{{ project.subtitle }}</p>
              <h3>{{ project.title }}</h3>
              <p class="project-description">{{ project.description }}</p>
              <ul class="project-stack" aria-label="技术栈">
                <li v-for="technology in project.technology" :key="technology">{{ technology }}</li>
              </ul>
            </div>
            <a class="project-source" :href="project.repository" target="_blank" rel="noopener noreferrer" :aria-label="`在 GitHub 查看${project.title}源码（新标签页）`">GitHub 源码 <span aria-hidden="true">↗</span></a>
          </li>
        </ul>
      </section>
      <section v-else class="archive-empty" aria-labelledby="archive-empty-title">
        <div class="archive-art"><ProjectFieldArt :field="field.slug" /></div>
        <div>
          <p class="archive-kicker">NO PUBLISHED PROJECTS YET</p>
          <h2 id="archive-empty-title">档案尚待写入。</h2>
          <p>这个领域暂未发布项目，完成并整理后的作品将在这里归档。</p>
          <a :href="withBase('/projects/')">返回项目索引 ↗</a>
        </div>
      </section>
      <footer class="archive-colophon"><span>WHISPER MAILBOX</span><span>PROCESS INTO PRACTICE.</span></footer>
    </div>
  </main>
</template>

<style scoped>
.field-archive { --field-bg:var(--wall, #f5f0e5); --field-ink:var(--room-ink, #493522); --field-muted:var(--room-muted, #806a53); --field-line:color-mix(in srgb, var(--field-ink) 48%, transparent); position:relative; z-index:1; isolation:isolate; min-height:calc(100svh - 64px); background:var(--field-bg); color:var(--field-ink); transition:background-color 1s ease, color 1s ease; }
.field-archive :deep(.engineering-paper) { background:linear-gradient(110deg, color-mix(in srgb, var(--field-ink) 4%, transparent), transparent 35%, color-mix(in srgb, var(--field-ink) 3%, transparent)); }
.field-archive :deep(.engineering-paper-grain) { opacity:.15; mix-blend-mode:soft-light; }
.field-archive :deep(.field-watermark) { color:var(--field-ink); opacity:.14; }
.field-archive :deep(.field-registration) { stroke:var(--field-ink); opacity:.18; }
.field-archive :deep(.field-art) { --field-art-paper:var(--field-bg); color:var(--field-muted); }
.archive-inner { position:relative; z-index:1; max-width:1280px; margin:0 auto; padding:44px clamp(24px,5vw,80px) 36px; }
.project-field-masthead { display:flex; justify-content:space-between; gap:20px; border-top:2px solid var(--field-line); padding-top:13px; font:11px/1.6 var(--blog-font-manuscript); letter-spacing:.06em; }
a { color:inherit; text-decoration:none; }
a:focus-visible { outline:2px solid var(--field-ink); outline-offset:6px; }
.archive-heading { margin:78px 0 60px; }
.archive-kicker { margin:0 0 20px; color:var(--field-muted); font:10px/1.7 var(--blog-font-manuscript); letter-spacing:.1em; }
h1 { max-width:18ch; margin:0; font:500 clamp(40px,6vw,80px)/1.08 var(--project-display-font); letter-spacing:-.045em; overflow-wrap:break-word; }
.archive-name { margin:22px 0 0; font:18px/1.8 var(--blog-font-manuscript); }
.archive-description { margin:16px 0 0; color:var(--field-muted); font:13px/1.9 var(--blog-font-manuscript); }
h2.archive-kicker { margin:0 0 12px; font:10px/1.7 var(--blog-font-manuscript); letter-spacing:.1em; }
.project-list,.project-stack { list-style:none; margin:0; padding:0; }
.project-list { border-top:1px solid var(--field-line); }
.project-entry { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:end; gap:20px 36px; padding:29px 0 32px; border-bottom:1px solid var(--field-line); }
.project-subtitle { margin:0 0 7px; color:var(--field-muted); font:11px/1.6 var(--blog-font-manuscript); }
.project-entry h3 { margin:0; font:500 28px/1.4 var(--project-display-font); }
.project-description { margin:12px 0 14px; max-width:60ch; color:var(--field-muted); font:14px/1.9 var(--blog-font-manuscript); }
.project-stack { display:flex; flex-wrap:wrap; gap:7px 16px; color:var(--field-muted); font:11px/1.7 var(--blog-font-manuscript); }
.project-source { width:fit-content; border-bottom:1px solid var(--field-line); font:12px/1.9 var(--blog-font-manuscript); }
@media (hover: hover) and (pointer: fine) {
  .project-source:hover { border-bottom-color:currentColor; }
}
.archive-empty { display:grid; grid-template-columns:240px minmax(0,1fr); gap:60px; align-items:center; border-block:1px solid var(--field-line); padding:48px 0; }
.archive-art { width:240px; max-width:100%; height:160px; }
.archive-empty h2 { margin:0 0 14px; font:500 24px/1.6 var(--project-display-font); }
.archive-empty p:not(.archive-kicker) { margin:0; color:var(--field-muted); font:14px/1.9 var(--blog-font-manuscript); }
.archive-empty a { display:inline-block; margin-top:28px; font:12px/1.8 var(--blog-font-manuscript); border-bottom:1px solid var(--field-line); }
.archive-colophon { display:flex; justify-content:space-between; gap:16px; margin-top:24px; color:var(--field-muted); font:9px/1.6 var(--blog-font-manuscript); letter-spacing:.08em; }
@media (max-width:639px) {
  .archive-inner { padding:28px 22px; }
  .project-field-masthead { font-size:9px; }
  .archive-heading { margin:58px 0 40px; }
  h1 { font-size:42px; }
  .archive-empty { grid-template-columns:minmax(0,1fr); gap:28px; padding:32px 0; }
  .project-entry { grid-template-columns:minmax(0,1fr); padding:24px 0; }
  .archive-art { width:210px; height:140px; }
  .archive-colophon { font-size:8px; }
}
</style>

