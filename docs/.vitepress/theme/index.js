import DefaultTheme from 'vitepress/theme-without-fonts'
import Layout from './Layout.vue'
import MermaidDiagram from './components/MermaidDiagram.vue'
import './style.css'
import './manuscript.css'
import './touch-targets.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('MermaidDiagram', MermaidDiagram)
  }
}
