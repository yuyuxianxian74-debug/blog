import { diaryCategories } from '../.vitepress/theme/diaryCategories.js'
export default { paths:()=>diaryCategories.map(c=>({params:{category:c.slug}})) }
