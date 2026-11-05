<script setup>
import { withBase } from 'vitepress'
import { data as posts } from '../posts.data.js'
import PostList from './PostList.vue'
import StaticWritingRoom from './StaticWritingRoom.vue'
</script>

<template>
  <div class="blog-home manuscript-home">
    <StaticWritingRoom />
    <div class="topic-strip"><span>手记索引 / INDEX</span><span>Java & Spring</span><span>测试开发</span><span>学习与生活</span><span class="strip-end">COLLECTED, NOT COMPLETED.</span></div>
    <section class="latest-section">
      <div class="section-heading"><div><p class="eyebrow">SELECTED ENTRIES / {{ String(posts.length).padStart(2, '0') }}</p><h2>最近落下的文字</h2></div><a :href="withBase('/posts/')">全部手记 <span>↗</span></a></div>
      <div class="content-columns">
        <PostList :limit="3" />
        <aside class="side-note"><span class="note-symbol">〃</span><p class="eyebrow">A MARGIN NOTE</p><h3>有些想法，<br>值得被留下。</h3><p>写下问题，也写下尝试。<br>不必每一页都有答案，<br>有时，记录本身就是意义。</p><div class="note-bottom">{{ posts.length }} ENTRIES / STILL WRITING</div></aside>
      </div>
    </section>
    <div class="home-signoff"><span>⌁</span> 未完，待续。<span class="signoff-en">TO BE CONTINUED.</span></div>
  </div>
</template>


