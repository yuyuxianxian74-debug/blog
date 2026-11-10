<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import EngineeringBackground from './EngineeringBackground.vue'

const { theme } = useData()
const profile = computed(() => theme.value.profile)
const github = computed(() => theme.value.socialLinks?.find(link => link.icon === 'github')?.link)
const sections = [
  { id:'introduction', number:'01', title:'Introduction', name:'认识我' },
  { id:'journey', number:'02', title:'My Journey', name:'我的成长轨迹' },
  { id:'toolbox', number:'03', title:'My Toolbox', name:'技术工具箱' },
  { id:'contact', number:'04', title:'Contact', name:'保持联系' }
]
const journey = [
  { title:'Programming Foundations', period:'基础学习阶段', keywords:'C / Java SE', description:'学习 C 语言基础与 Java SE，逐步接触 MySQL、Java Web 和项目实践。' },
  { title:'Backend Development', period:'2026.07 — 11', keywords:'MySQL / Java Web / 苍穹外卖', description:'2026 年 7—8 月学习 MySQL 基础与 Java Web；10 月开始苍穹外卖，11 月完成，随后开始搭建个人博客。' },
  { title:'Testing & AI Exploration', period:'工具实践', keywords:'Swagger 注解 / Apifox / AI 编程工具', description:'接触 Swagger 注解，使用 Apifox 进行接口测试；使用过 Codex、Cursor 和 Claude Code。' }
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
        <nav class="about-index" aria-label="个人档案目录">
          <a v-for="section in sections" :key="section.id" :href="`#${section.id}`"><span>{{ section.number }}</span>{{ section.title }}<span class="index-chinese"> — {{ section.name }}</span></a>
        </nav>
      </header>

      <section id="introduction" class="archive-section" aria-labelledby="introduction-title">
        <header class="section-label"><span class="section-number">01</span><div><h2 id="introduction-title">Introduction</h2><p>认识我</p></div></header>
        <div class="introduction-layout">
          <div class="introduction-copy">
            <h3>Hello, I'm a developer in progress.</h3>
            <p class="introduction-lead">你好，我是{{ profile.nickname }}。</p>
            <p>一名学生，正在记录自己的编程学习与开发实践。</p>
            <p class="personal-motto">BUILD / LEARN / REFLECT</p>
            <div class="personal-note"><span>{{ profile.author }} / {{ profile.role }}</span><span>ALWAYS LEARNING</span></div>
          </div>
          <figure class="portrait-placeholder" aria-label="个人肖像预留区域">
            <div class="portrait-space"><svg viewBox="0 0 120 150" fill="none" aria-hidden="true" focusable="false"><path d="M15 30H105M15 120H105M30 15V135M90 15V135" stroke-dasharray="2 5"/><circle cx="60" cy="61" r="19"/><path d="M28 109C28 77 92 77 92 109M54 25H66M60 19V31"/></svg><span>PORTRAIT / TO BE ADDED</span></div>
            <figcaption>A space for a personal portrait.</figcaption>
          </figure>
        </div>
      </section>

      <section id="journey" class="archive-section journey-layout" aria-labelledby="journey-title">
        <header class="section-label"><span class="section-number">02</span><div><h2 id="journey-title">My Journey</h2><p>我的成长轨迹</p><small>A continuous journey<br>of learning and building.</small></div></header>
        <ol class="journey-list">
          <li v-for="(stage, index) in journey" :key="stage.title">
            <div class="journey-period"><span class="journey-stage-label">STAGE</span><span class="journey-stage-number">{{ String(index + 1).padStart(2, '0') }}</span><small>{{ stage.period }}</small></div>
            <div><h3>{{ stage.title }}</h3><p class="journey-keywords">{{ stage.keywords }}</p><p>{{ stage.description }}</p></div>
          </li>
        </ol>
      </section>

      <section id="toolbox" class="archive-section" aria-labelledby="toolbox-title">
        <header class="section-label"><span class="section-number">03</span><div><h2 id="toolbox-title">My Toolbox</h2><p>技术工具箱</p></div></header>
        <div class="toolbox-grid">
          <div v-for="(tool, index) in tools" :key="tool.title" class="toolbox-column">
            <span class="toolbox-number">{{ String(index + 1).padStart(2, '0') }} / {{ tool.name }}</span>
            <svg viewBox="0 0 50 50" fill="none" aria-hidden="true" focusable="false"><path class="toolbox-guides" d="M1 9V1H9M41 1H49V9M1 41V49H9M41 49H49V41M1 25H49"/><path :d="tool.path" /></svg>
            <h3>{{ tool.title }}</h3><p class="toolbox-keywords">{{ tool.keywords }}</p><p>{{ tool.description }}</p>
          </div>
        </div>
      </section>

      <section id="contact" class="archive-section contact-layout" aria-labelledby="contact-title">
        <header class="section-label"><span class="section-number">04</span><div><h2 id="contact-title">Contact</h2><p>保持联系</p></div></header>
        <div class="contact-copy"><h3>Let's stay in touch.</h3><p>关于代码、学习，以及慢慢想明白的事情。<br>欢迎从这个空间开始交流。</p>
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
.about-archive { position:relative; isolation:isolate; z-index:1; background:#f5f0e5; color:#493522; --about-rule:#70574355; --about-muted:#806a53; --about-serif:var(--blog-font-manuscript); font-family:var(--about-serif); }
.about-inner { position:relative; z-index:1; max-width:1240px; margin:auto; padding:30px clamp(24px,5vw,72px) 60px; }
.about-masthead { display:flex; justify-content:space-between; gap:16px; border-bottom:1px solid var(--about-rule); padding-bottom:12px; font:10px/1.6 var(--blog-font-manuscript); letter-spacing:.12em; }
.about-intro { display:grid; grid-template-columns:1.15fr 1fr; align-items:center; gap:48px; padding:38px 0 36px; }
.about-intro h1 { margin:0; font:500 clamp(46px,6.5vw,88px)/1.05 var(--about-serif); letter-spacing:-.05em; }
.about-intro p { margin:14px 0 0; color:var(--about-muted); font:11px/1.6 var(--blog-font-manuscript); letter-spacing:.1em; }
.about-index { display:grid; gap:8px; padding-left:24px; border-left:1px solid var(--about-rule); font:12px/1.7 var(--blog-font-manuscript); }
.about-index a { display:block; color:inherit; text-decoration:none; }
.about-index a>span:first-child { display:inline-block; width:30px; color:var(--about-muted); }
a:focus-visible { outline:2px solid #806a53; outline-offset:5px; }
.archive-section { border-top:1px solid var(--about-rule); padding:34px 0 40px; scroll-margin-top:88px; }
.section-label { display:flex; gap:22px; align-items:flex-start; margin-bottom:22px; }
.section-number { color:transparent; -webkit-text-stroke:1px #806a53; font:400 62px/.9 var(--about-serif); letter-spacing:-.04em; }
.section-label h2 { margin:0; font:12px/1.7 var(--blog-font-manuscript); text-transform:uppercase; letter-spacing:.1em; }
.section-label p { margin:4px 0 0; font-size:17px; }
.section-label small { display:block; margin-top:32px; font:italic 13px/1.9 var(--blog-font-manuscript); color:var(--about-muted); }
h3 { margin:0; font:600 25px/1.35 var(--about-serif); }
.introduction-layout { display:grid; grid-template-columns:minmax(0,1.6fr) minmax(0,1fr); align-items:center; gap:56px; padding-left:106px; }
.introduction-copy h3 { font-size:clamp(26px,3vw,37px); font-style:italic; }
.introduction-copy p { font-size:15px; line-height:1.95; margin:16px 0; }
.introduction-copy .introduction-lead { font-size:22px; margin:16px 0 10px; }
.introduction-copy .personal-motto { font:12px/1.8 var(--blog-font-manuscript); letter-spacing:.12em; color:var(--about-muted); margin-top:24px; }
.personal-note { border-top:1px solid var(--about-rule); padding-top:12px; display:flex; justify-content:space-between; gap:12px; font:9px/1.7 var(--blog-font-manuscript); }
.portrait-placeholder { position:relative; width:100%; max-width:300px; justify-self:end; margin:10px 0; padding:12px 12px 22px; border:1px solid #7057432b; background:#f8f3e8 url('../assets/paper-grain.svg'); box-shadow:1px 2px 2px #49352210, 4px 9px 18px #49352212, inset 0 0 0 1px #fff8e999; transform:rotate(2deg); }
.portrait-placeholder::after { content:''; position:absolute; top:-12px; right:15px; width:79px; height:29px; background:linear-gradient(110deg,#bb965047,#dcc59470,#c2a36450); border-block:1px solid #a7834520; clip-path:polygon(1% 3%,98% 0,96% 24%,100% 42%,97% 67%,99% 96%,2% 100%,4% 76%,0 51%,3% 27%); transform:rotate(13deg); pointer-events:none; }
.portrait-space { min-height:230px; aspect-ratio:1 / 1.05; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; background:linear-gradient(135deg,#eee8dc,#e5dccb); box-shadow:inset 0 0 0 1px #70574312; color:#806a53; }
.portrait-space svg { width:105px; height:130px; stroke:currentColor; stroke-width:.8; opacity:.5; }
.portrait-space span { font:8px/1.6 var(--blog-font-manuscript); letter-spacing:.06em; }
figcaption { margin-top:14px; font:italic 12px/1.6 var(--about-serif); color:var(--about-muted); }
.journey-layout { display:grid; grid-template-columns:260px minmax(0,1fr); gap:36px; }
.journey-list { list-style:none; margin:0; padding:0 0 0 26px; border-left:1px solid #806a5355; }
.journey-list li { position:relative; display:grid; grid-template-columns:106px minmax(0,1fr); gap:25px; padding:0 0 30px; margin-bottom:28px; border-bottom:1px dashed #70574330; }
.journey-list li::before { content:''; position:absolute; left:-31px; top:5px; width:9px; height:9px; background:#f5f0e5; border:1px solid #806a53; border-radius:50%; box-shadow:inset 0 0 0 2px #f5f0e5,inset 0 0 0 5px #806a53; }
.journey-list li::after { content:''; position:absolute; left:-21px; top:9px; width:12px; height:1px; background:#806a5366; }
.journey-list li:last-child { border-bottom:0; padding-bottom:0; margin-bottom:0; }
.journey-period { font:11px/1.8 var(--blog-font-manuscript); }
.journey-stage-label { display:block; font-size:9px; letter-spacing:.16em; color:var(--about-muted); }
.journey-stage-number { display:block; margin-top:5px; font-size:28px; line-height:1.1; letter-spacing:-.05em; }
.journey-period small { display:block; margin-top:10px; font-size:9px; color:var(--about-muted); }
.journey-list h3 { font-size:23px; font-weight:500; }
.journey-list p { max-width:48em; margin:14px 0 0; font-size:13px; line-height:1.95; }
.journey-list .journey-keywords { margin-top:10px; font:10px/1.8 var(--blog-font-manuscript); color:var(--about-muted); letter-spacing:.025em; }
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
.contact-layout { display:grid; grid-template-columns:200px minmax(0,1fr) 250px; gap:34px; padding-bottom:0; }
.contact-copy { border-left:1px solid var(--about-rule); padding-left:28px; min-width:0; }
.contact-copy h3 { font-size:32px; font-style:italic; }
.contact-copy>p { font-size:14px; line-height:1.9; margin:16px 0 24px; }
.contact-links { list-style:none; margin:0; padding:0; border-top:1px solid var(--about-rule); }
.contact-links li { border-bottom:1px solid var(--about-rule); display:flex; justify-content:space-between; align-items:center; gap:16px; min-height:56px; padding:14px 0; font-size:17px; }
.contact-links a { display:flex; align-items:center; justify-content:space-between; width:100%; color:inherit; text-decoration:none; }
.contact-links a:hover>span:first-child { text-decoration:underline; text-underline-offset:5px; text-decoration-thickness:1px; }
.contact-links small { color:var(--about-muted); font:10px/1.8 var(--blog-font-manuscript); }
.contact-links a small { display:block; margin-top:3px; }
.contact-envelope { align-self:center; color:#806a53; transform:rotate(-5deg); pointer-events:none; }
.contact-envelope svg { display:block; width:100%; stroke:currentColor; stroke-width:.8; stroke-linejoin:round; }
.contact-envelope span { display:block; margin-top:10px; text-align:center; font:7px/1.8 var(--blog-font-manuscript); letter-spacing:.08em; }
:global(html:has(.about-archive)) { scroll-behavior:smooth; }
@media (max-width:1023px) {
  .about-intro { gap:30px; }
  .about-index { font-size:10px; padding-left:18px; }
  .introduction-layout { padding-left:0; gap:36px; }
  .journey-layout { grid-template-columns:210px minmax(0,1fr); gap:22px; }
  .journey-list li { grid-template-columns:1fr; gap:12px; }
  .journey-period { display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; }
  .journey-stage-number { margin-top:0; font-size:24px; }
  .journey-period small { margin-top:0; margin-left:auto; }
  .toolbox-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:32px 0; }
  .toolbox-column:nth-child(3) { border-left:0; padding-left:0; }
  .contact-layout { grid-template-columns:180px minmax(0,1fr); gap:28px; }
  .contact-envelope { display:none; }
}
@media (max-width:639px) {
  .about-inner { padding:24px 22px 40px; }
  .about-masthead { font-size:8px; letter-spacing:.04em; }
  .about-intro { grid-template-columns:1fr; gap:26px; padding:30px 0; }
  .about-intro h1 { font-size:49px; }
  .about-intro p { font-size:9px; }
  .about-index { font-size:11px; }
  .archive-section { padding:28px 0 32px; }
  .section-label { gap:18px; }
  .section-number { font-size:54px; }
  .section-label small { display:none; }
  .introduction-layout,.journey-layout,.contact-layout { grid-template-columns:minmax(0,1fr); gap:24px; }
  .introduction-copy h3 { font-size:29px; }
  .portrait-placeholder { width:100%; max-width:260px; justify-self:center; transform:rotate(1deg); margin:10px 0; }
  .portrait-space { min-height:210px; }
  .personal-note { font-size:8px; }
  .journey-layout>.section-label,.contact-layout>.section-label { margin-bottom:0; }
  .journey-list { margin-left:5px; }
  .toolbox-grid { grid-template-columns:minmax(0,1fr); margin-top:26px; gap:24px; }
  .toolbox-column,.toolbox-column:first-child,.toolbox-column:nth-child(3) { display:block; padding:0 0 24px; border-left:0; border-bottom:1px dashed var(--about-rule); }
  .toolbox-column:last-child { border-bottom:0; padding-bottom:0; }
  .toolbox-column svg { margin:14px 0; width:42px; height:42px; }
  .toolbox-column .toolbox-keywords { margin-top:10px; }
  .contact-layout { padding-bottom:0; }
  .contact-copy { padding-left:0; border-left:0; }
}
@media (prefers-reduced-motion:reduce) { :global(html:has(.about-archive)) { scroll-behavior:auto; } }
</style>
