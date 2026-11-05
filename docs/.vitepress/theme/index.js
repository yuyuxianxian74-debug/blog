import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import BlogHome from './components/BlogHome.vue'
import PostList from './components/PostList.vue'
import './style.css'
import './manuscript.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('BlogHome', BlogHome)
    app.component('PostList', PostList)
  }
}
