<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import EngineeringBackground from './EngineeringBackground.vue'
import avatar from '../assets/about-avatar.jpg'
import plasterDay from '../assets/about-plaster-day.webp'
import plasterNight from '../assets/about-plaster-night.webp'

const { theme } = useData()
const profile = computed(() => theme.value.profile)
const github = computed(() => theme.value.socialLinks?.find(link => link.icon === 'github')?.link)
const sections = [
  { id:'introduction', number:'01', title:'Introduction', name:'认识我' },
  { id:'toolbox', number:'02', title:'My Toolbox', name:'技术工具箱' },
  { id:'contact', number:'03', title:'Contact', name:'保持联系' }
]
const tools = [
  { title:'Languages', name:'基础语言', keywords:'C · Java SE', description:'从语言基础出发，理解程序与基本逻辑。', path:'M12 17L3 25L12 33M38 17L47 25L38 33M29 11L21 39' },
  { title:'Backend', name:'后端开发', keywords:'MySQL · Java Web', description:'结合苍穹外卖项目，积累后端开发实践。', path:'M7 8H43V19H7ZM7 23H43V34H7ZM7 38H43V46H7ZM12 13H14M12 28H14M12 42H14M20 13H36M20 28H36' },
  { title:'Testing', name:'测试工具', keywords:'Swagger 注解 · Apifox', description:'接触接口文档注解，使用工具进行接口测试。', path:'M5 7H45V43H5ZM11 17L15 21L22 13M27 17H38M11 32L15 36L22 28M27 32H38' },
  { title:'Development Tools', name:'开发工具', keywords:'Git · Codex · Cursor · Claude Code', description:'使用版本管理与 AI 编程工具辅助开发。', path:'M7 8H43V36H7ZM3 41H47M13 16L20 22L13 28M25 28H35' }
]
</script>

<template>
  <main class="about-archive" aria-labelledby="about-title">
    <EngineeringBackground />
    <div class="about-inner">
      <div class="about-masthead"><span>{{ profile.author }}</span><span>PERSONAL RECORD / 001</span></div>
      <header class="about-intro">
        <div><h1 id="about-title">ABOUT ME</h1><p>PERSONAL ARCHIVE / CONTENT INDEX</p></div>
        <figure class="about-plaster" aria-hidden="true">
          <div class="about-plaster-art">
            <div class="about-plaster-layer about-plaster-day" :style="{ '--portrait-mask': `url(${plasterDay})` }">
              <img :src="plasterDay" alt="" width="640" height="626" />
            </div>
            <div class="about-plaster-layer about-plaster-night" :style="{ '--portrait-mask': `url(${plasterNight})` }">
              <img :src="plasterNight" alt="" width="640" height="626" />
            </div>
          </div>
          <figcaption>FIG. 001</figcaption>
        </figure>
        <nav class="about-index" aria-label="个人档案目录">
          <a v-for="section in sections" :key="section.id" :href="`#${section.id}`">
            <span>{{ section.number }}</span>
            <span>{{ section.title }}<span class="index-chinese"><span class="index-dash" aria-hidden="true"> — </span>{{ section.name }}</span></span>
          </a>
        </nav>
      </header>

      <section id="introduction" class="archive-section introduction-layout" aria-labelledby="introduction-title">
        <div class="introduction-copy">
          <header class="section-label"><span class="section-number">01</span><div><h2 id="introduction-title">Introduction</h2><p>认识我</p></div></header>
          <h3>Hello, I'm a developer in progress.</h3>
          <p class="introduction-lead">你好，我是{{ profile.nickname }}。</p>
          <p>一名学生，正在记录自己的编程学习与开发实践。</p>
          <p class="personal-motto">BUILD / LEARN / REFLECT</p>
          <div class="personal-note"><span>{{ profile.author }} / {{ profile.role }}</span><span>ALWAYS LEARNING</span></div>
        </div>
        <figure class="portrait-frame">
          <img class="portrait-image" :src="avatar" :alt="`${profile.nickname}的头像`" width="1280" height="720" decoding="async" />
        </figure>
      </section>

      <section id="toolbox" class="archive-section" aria-labelledby="toolbox-title">
        <header class="section-label"><span class="section-number">02</span><div><h2 id="toolbox-title">My Toolbox</h2><p>技术工具箱</p></div></header>
        <div class="toolbox-grid">
          <div v-for="(tool, index) in tools" :key="tool.title" class="toolbox-column">
            <span class="toolbox-number">{{ String(index + 1).padStart(2, '0') }} / {{ tool.name }}</span>
            <svg viewBox="0 0 50 50" fill="none" aria-hidden="true" focusable="false"><path class="toolbox-guides" d="M1 9V1H9M41 1H49V9M1 41V49H9M41 49H49V41M1 25H49"/><path :d="tool.path" /></svg>
            <h3>{{ tool.title }}</h3><p class="toolbox-keywords">{{ tool.keywords }}</p><p>{{ tool.description }}</p>
          </div>
        </div>
      </section>

      <section id="contact" class="archive-section contact-layout" aria-labelledby="contact-title">
        <div class="contact-copy">
          <header class="section-label"><span class="section-number">03</span><div><h2 id="contact-title">Contact</h2><p>保持联系</p></div></header>
          <h3>Let's stay in touch.</h3><p>关于代码、学习，以及慢慢想明白的事情。<br>欢迎从这个空间开始交流。</p>
          <ul class="contact-links">
            <li v-if="github"><a :href="github" target="_blank" rel="noopener noreferrer"><span>GitHub <small>个人主页</small></span><span aria-hidden="true">↗</span></a></li>
            <li v-else><span>GitHub</span><small>待补充</small></li>
            <li v-if="profile.email"><a :href="`mailto:${profile.email}`"><span>Email <small class="contact-email">{{ profile.email }}</small></span><span aria-hidden="true">↗</span></a></li>
          </ul>
        </div>
        <div class="contact-envelope" aria-hidden="true">
          <svg viewBox="0 0 270 210" fill="none" focusable="false">
            <path d="M39 23L245 42L230 188L25 170Z" fill="#e8dfcd" stroke-opacity=".22"/>
            <path d="M36 17H231V156H36Z" fill="#f8f3e7" stroke-opacity=".3"/>
            <path d="M53 35H188M53 43H159M53 51H173" stroke-opacity=".2"/>
            <path d="M19 64H247V185H19Z" fill="#ede1cb" stroke-opacity=".5"/>
            <path d="M19 185L99 113H167L247 185" fill="#f1e8d7" stroke-opacity=".35"/>
            <path d="M19 64L133 139L247 64Z" fill="#f6ecdb" stroke-opacity=".5"/>
            <path d="M24 180H242M24 69L132 143L242 69" stroke-opacity=".12"/>
            <circle cx="133" cy="137" r="16" fill="#b7a17e" stroke-opacity=".45"/>
            <circle cx="133" cy="137" r="12" stroke-opacity=".4"/>
            <path d="M130 146L136 128M132 140C124 139 124 132 130 132L132 140ZM134 135C142 134 143 128 137 128L134 135Z" stroke-opacity=".7"/>
            <path d="M196 14H252M203 21H252M210 28H252" stroke-opacity=".3"/>
          </svg>
          <span>CORRESPONDENCE / WHISPER MAILBOX</span>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.about-archive {
  --about-bg:var(--wall, #f5f0e5);
  --about-ink:var(--room-ink, #493522);
  --about-muted:var(--room-muted, #806a53);
  --about-rule:color-mix(in srgb, var(--about-ink) 32%, transparent);
  --about-paper-ink:#594839;
  --about-serif:var(--blog-font-manuscript);
  position:relative;
  isolation:isolate;
  z-index:1;
  background-color:var(--about-bg);
  color:var(--about-ink);
  font-family:var(--about-serif);
}
.about-archive :deep(.engineering-paper) { background:linear-gradient(110deg, color-mix(in srgb, var(--about-ink) 4%, transparent), transparent 35%, color-mix(in srgb, var(--about-ink) 3%, transparent)); }
.about-archive :deep(.engineering-paper-grain) { opacity:.15; mix-blend-mode:soft-light; }
.about-inner { position:relative; max-width:1240px; margin:auto; padding:30px clamp(24px,5vw,72px) 60px; }
.about-masthead { display:flex; justify-content:space-between; gap:16px; border-bottom:1px solid var(--about-rule); padding-bottom:12px; font:11px/1.6 var(--blog-font-manuscript); letter-spacing:.12em; }
.about-intro {
  display:grid;
  align-items:center;
  padding:clamp(30px,5.4vw,56px) 0;
}
.about-intro h1 { margin:0; font:500 clamp(46px,6.5vw,88px)/1.05 var(--about-serif); letter-spacing:-.05em; white-space:nowrap; }
.about-intro p { margin:14px 0 0; color:var(--about-ink); font:12px/1.6 var(--blog-font-manuscript); letter-spacing:.1em; }
.about-plaster {
  position:relative;
  margin:0;
  aspect-ratio:640 / 626;
}
.about-plaster-art {
  position:absolute;
  inset:0;
  display:grid;
  overflow-x:clip;
  filter:grayscale(.5) sepia(.35) brightness(.8);
  opacity:.8;
  mix-blend-mode:var(--about-plaster-blend, normal);
}
.about-plaster-layer {
  position:relative;
  grid-area:1 / 1;
  mask-image:radial-gradient(ellipse at 50% 45%, #000 55%, transparent 85%);
  transition:opacity 3s ease;
}
.about-plaster-layer img { display:block; width:100%; height:auto; }
.about-plaster-layer::after {
  content:"";
  position:absolute;
  inset:0;
  pointer-events:none;
  background:url('../assets/paper-grain.svg') 0 0 / 256px 256px;
  opacity:.15;
  mix-blend-mode:overlay;
  mask:var(--portrait-mask) center / contain no-repeat;
}
.about-plaster-day { opacity:calc(1 - var(--about-plaster-night-mix, 0)); }
.about-plaster-night { opacity:var(--about-plaster-night-mix, 0); mix-blend-mode:plus-lighter; }
.about-plaster figcaption {
  position:absolute;
  top:100%;
  width:100%;
  color:var(--about-muted);
  text-align:center;
  font:9px/1.2 var(--blog-font-manuscript);
  letter-spacing:.08em;
}
.about-index { display:grid; gap:8px; padding-left:24px; border-left:1px solid var(--about-rule); font:12px/1.7 var(--blog-font-manuscript); }
.about-index a { display:block; color:inherit; text-decoration:none; }
.about-index a>span:first-child { display:inline-block; width:30px; color:var(--about-muted); }
a:focus-visible { outline:2px solid var(--about-ink); outline-offset:5px; }
.archive-section { border-top:1px solid var(--about-rule); padding:clamp(34px,4.5vw,56px) 0; scroll-margin-top:calc(var(--vp-nav-height, 64px) + 24px); }
.section-label { display:flex; gap:22px; align-items:flex-start; margin-bottom:22px; }
.section-number { color:transparent; -webkit-text-stroke:1px var(--about-muted); font:400 62px/.9 var(--about-serif); letter-spacing:-.04em; }
.section-label h2 { margin:0; font:12px/1.7 var(--blog-font-manuscript); text-transform:uppercase; letter-spacing:.1em; }
.section-label p { margin:4px 0 0; font-size:17px; }
h3 { margin:0; font:600 25px/1.35 var(--about-serif); }
.introduction-layout,.contact-layout { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,.65fr); align-items:center; gap:clamp(28px,6vw,88px); }
.introduction-copy,.contact-copy { min-width:0; }
.introduction-copy h3 { font-size:clamp(26px,3vw,37px); font-style:italic; }
.introduction-copy > p { font-size:15px; line-height:1.95; margin:16px 0; }
.introduction-copy .introduction-lead { font-size:22px; margin:16px 0 10px; }
.introduction-copy .personal-motto { font:12px/1.8 var(--blog-font-manuscript); letter-spacing:.12em; color:var(--about-muted); margin-top:24px; }
.personal-note { border-top:1px solid var(--about-rule); padding-top:12px; display:flex; justify-content:space-between; gap:12px; font:9px/1.7 var(--blog-font-manuscript); }
.portrait-frame { position:relative; width:100%; max-width:300px; justify-self:end; margin:10px 0; padding:12px 12px 22px; border:1px solid #7057432b; background:color-mix(in srgb, #f8f3e8 85%, var(--about-bg)) url('../assets/paper-grain.svg'); box-shadow:1px 2px 2px #21181026, 4px 9px 18px #21181038, inset 0 0 0 1px #fff8e999; transform:rotate(2deg); }
.portrait-frame::after { content:''; position:absolute; top:-12px; right:15px; width:79px; height:29px; background:linear-gradient(110deg,#bb965047,#dcc59470,#c2a36450); border-block:1px solid #a7834520; clip-path:polygon(1% 3%,98% 0,96% 24%,100% 42%,97% 67%,99% 96%,2% 100%,4% 76%,0 51%,3% 27%); transform:rotate(13deg); pointer-events:none; }
.portrait-image { display:block; width:100%; height:auto; aspect-ratio:16 / 9; object-fit:cover; }
.toolbox-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); margin-top:36px; }
.toolbox-column { display:grid; grid-template-rows:auto 88px minmax(58px,auto) minmax(44px,auto) auto; align-content:start; padding:0 24px; border-left:1px solid var(--about-rule); min-width:0; }
.toolbox-column:first-child { border-left:0; padding-left:0; }
.toolbox-column:last-child { padding-right:0; }
.toolbox-number { font:9px/1.7 var(--blog-font-manuscript); color:var(--about-muted); letter-spacing:.06em; }
.toolbox-column svg { display:block; align-self:center; width:54px; height:54px; stroke:currentColor; stroke-width:1; stroke-linecap:round; stroke-linejoin:round; pointer-events:none; }
.toolbox-guides { opacity:.16; stroke-width:.6; }
.toolbox-column h3 { font-size:21px; font-weight:500; font-style:italic; line-height:1.35; }
.toolbox-column p { font-size:13px; line-height:1.95; margin:10px 0 0; }
.toolbox-column .toolbox-keywords { margin:0; color:var(--about-muted); font:11px/1.85 var(--blog-font-manuscript); }
.contact-layout { padding-bottom:0; }
.contact-copy h3 { font-size:32px; font-style:italic; }
.contact-copy>p { font-size:14px; line-height:1.9; margin:16px 0 24px; }
.contact-links { list-style:none; margin:0; padding:0; border-top:1px solid var(--about-rule); }
.contact-links li { border-bottom:1px solid var(--about-rule); display:flex; justify-content:space-between; align-items:center; gap:16px; min-height:56px; padding:14px 0; font-size:17px; }
.contact-links a { display:flex; align-items:center; justify-content:space-between; width:100%; color:inherit; text-decoration:none; }
@media (hover:hover) and (pointer:fine) {
  .contact-links a:hover>span:first-child { text-decoration:underline; text-underline-offset:5px; text-decoration-thickness:1px; }
}
.contact-links small { color:var(--about-muted); font:10px/1.8 var(--blog-font-manuscript); }
.contact-links a small { display:block; margin-top:3px; }
.contact-envelope { width:min(100%, 280px); justify-self:end; color:var(--about-muted); transform:rotate(-5deg); pointer-events:none; }
.contact-envelope svg { display:block; width:100%; stroke:var(--about-paper-ink); stroke-width:.8; stroke-linejoin:round; }
.contact-envelope span { display:block; margin-top:10px; text-align:center; font:7px/1.8 var(--blog-font-manuscript); letter-spacing:.08em; }
:global(html:has(.about-archive)) { scroll-behavior:smooth; }
@media (min-width:1024px) {
  .about-intro {
    grid-template-columns:minmax(0,1.2fr) clamp(210px,23vw,268px) minmax(0,1fr);
    gap:clamp(28px,3.1vw,48px);
    padding:12px 0 14px;
  }
  .about-index { justify-self:end; margin-right:clamp(0px,2vw,28px); }
}
@media (max-width:1023px) {
  .about-intro {
    grid-template-columns:max-content minmax(0,1fr);
    grid-template-rows:auto 1fr;
    gap:18px clamp(12px,3vw,30px);
  }
  /* Let only the heading determine the intrinsic width of the left column. */
  .about-intro p,.about-index { contain:inline-size; }
  .about-index { grid-area:2 / 1; align-self:end; padding-left:14px; }
  .about-index a { display:grid; grid-template-columns:auto minmax(0,1fr); }
  .index-chinese { display:inline-block; white-space:nowrap; }
  .about-plaster {
    grid-area:1 / 2 / span 2;
    width:100%;
    max-width:268px;
    align-self:end;
    margin-top:clamp(20px,4vw,32px);
    justify-self:center;
  }
  .about-plaster-layer { transform:scale(1.22); transform-origin:50% 76%; }
  .toolbox-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:32px 0; }
  .toolbox-column:nth-child(3) { border-left:0; padding-left:0; }
}
@media (max-width:639px) {
  :global(body:has(.about-archive)) { min-width:0; }
  .about-inner { padding:24px 22px 40px; }
  .about-masthead { font-size:9px; letter-spacing:.04em; }
  .about-intro { row-gap:14px; }
  .about-intro h1 { font-size:clamp(29px,10vw,49px); }
  .about-intro p { margin-top:8px; font-size:9px; line-height:1.45; letter-spacing:.05em; }
  .about-index { gap:9px; padding-left:10px; font-size:10px; line-height:1.45; }
  .about-index a>span:first-child { width:22px; }
  .index-chinese { display:block; margin-top:2px; color:var(--about-muted); }
  .index-dash { display:none; }
  .about-plaster {
    margin-top:0;
    /* Align the visible base with the last directory line. */
    bottom:4px;
  }
  .about-plaster figcaption { margin-top:3px; }
  .archive-section { padding:28px 0 32px; }
  .section-label { gap:18px; }
  .section-number { font-size:54px; }
  .introduction-layout,.contact-layout { grid-template-columns:minmax(0,1fr); gap:24px; }
  .introduction-copy h3 { font-size:29px; }
  .portrait-frame { max-width:260px; justify-self:center; transform:rotate(1deg); }
  .personal-note { font-size:8px; }
  .toolbox-grid { grid-template-columns:minmax(0,1fr); margin-top:26px; gap:24px; }
  .toolbox-column,.toolbox-column:first-child,.toolbox-column:nth-child(3) { display:block; padding:0 0 24px; border-left:0; border-bottom:1px dashed var(--about-rule); }
  .toolbox-column:last-child { border-bottom:0; padding-bottom:0; }
  .toolbox-column svg { margin:14px 0; width:42px; height:42px; }
  .toolbox-column .toolbox-keywords { margin-top:10px; }
  .contact-layout { padding-bottom:0; }
  .contact-envelope { display:none; }
}
@media (pointer:coarse) {
  .about-index { row-gap:0; }
  .about-index a { display:grid; grid-template-columns:auto minmax(0,1fr); align-content:center; min-height:44px; }
  .contact-links li { padding-block:0; }
  .contact-links a { min-height:56px; }
}
@media (prefers-reduced-motion:reduce) {
  :global(html:has(.about-archive)) { scroll-behavior:auto; }
  .about-plaster-layer { transition:none; }
}
</style>
