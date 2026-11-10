---
layout: page
title: 文章地址已迁移
search: false
---
<script setup>
import { onMounted } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { data as posts } from '../.vitepress/theme/posts.data.js'
const post = posts.find(post=>post.slug==='spring-request-notes')
const router = useRouter()
onMounted(()=>{if(post)router.go(withBase(post.url))})
</script>

<a v-if="post" :href="withBase(post.url)">打开信纸文章 →</a>
