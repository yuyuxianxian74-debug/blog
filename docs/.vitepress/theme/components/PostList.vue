<script setup>
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../posts.data.js'

const props = defineProps({ limit: { type: Number, default: 0 }, filterable: Boolean })
const selected = ref('全部')
const categories = computed(() => ['全部', ...new Set(posts.map(post => post.category))])
const visiblePosts = computed(() => {
  const filtered = posts.filter(post => selected.value === '全部' || post.category === selected.value)
  return props.limit ? filtered.slice(0, props.limit) : filtered
})
</script>

<template>
  <div class="post-list">
    <div v-if="filterable" class="category-filters" aria-label="按分类筛选文章">
      <button v-for="category in categories" :key="category" :aria-pressed="selected === category" :class="{ selected: selected === category }" @click="selected = category">{{ category }}</button>
    </div>
    <a v-for="post in visiblePosts" :key="post.url" :href="withBase(post.url)" class="post-row">
      <div class="post-meta"><span class="category-label">{{ post.category }}</span><time :datetime="post.date">{{ post.date.replaceAll('-', '.') }}</time><span>· {{ post.readingTime }}</span></div>
      <h3>{{ post.title }}<span class="post-arrow">↗</span></h3>
      <p>{{ post.description }}</p>
    </a>
    <p v-if="!visiblePosts.length" class="empty-state">这个分类还没有文章，下一篇正在酝酿中。</p>
  </div>
</template>
