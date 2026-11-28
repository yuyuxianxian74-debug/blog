<script setup>
import { useData, withBase } from 'vitepress'
import StaticWritingRoom from './StaticWritingRoom.vue'

const { theme } = useData()
</script>

<template>
  <div class="blog-home manuscript-home">
    <StaticWritingRoom />
    <footer v-if="theme.icpNumber || theme.publicSecurityNumber" class="home-filing">
      <a v-if="theme.icpNumber" href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">
        {{ theme.icpNumber }}
      </a>
      <a v-if="theme.publicSecurityNumber" :href="theme.publicSecurityUrl" target="_blank" rel="noopener noreferrer">
        <img :src="withBase('/police-filing.png')" width="16" height="17" alt="" />
        {{ theme.publicSecurityNumber }}
      </a>
    </footer>
  </div>
</template>

<style scoped>
.home-filing {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 20px;
  padding: 16px 20px 20px;
  background: var(--hero-wall, #181918);
  color: var(--hero-muted, #b1a99b);
  text-align: center;
  font: 12px/1.6 var(--blog-font-manuscript);
}

.home-filing a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>

