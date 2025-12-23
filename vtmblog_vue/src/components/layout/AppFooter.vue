<template>
  <footer class="app-footer">
    <div class="footer-content">
      <!-- 主要链接 -->
      <div class="footer-main">
        <div class="footer-section">
          <h3 class="footer-title">{{ blogTitle }}</h3>
          <p class="footer-description">{{ blogDescription }}</p>
          <div class="social-links">
            <a 
              v-for="social in socialLinks" 
              :key="social.name"
              :href="social.url" 
              :title="social.name"
              target="_blank"
              class="social-link"
            >
              <i :class="social.icon"></i>
            </a>
          </div>
        </div>
        
        <div class="footer-section">
          <h4 class="section-title">快速链接</h4>
          <ul class="footer-links">
            <li v-for="link in quickLinks" :key="link.path">
              <router-link :to="link.path" class="footer-link">
                {{ link.title }}
              </router-link>
            </li>
          </ul>
        </div>
        
        <div class="footer-section">
          <h4 class="section-title">文章分类</h4>
          <ul class="footer-links">
            <li v-for="category in popularCategories" :key="category.id">
              <router-link 
                :to="`/categories/${category.id}`" 
                class="footer-link"
              >
                {{ category.name }}
                <span class="count">({{ category.count }})</span>
              </router-link>
            </li>
          </ul>
        </div>
        
        <div class="footer-section">
          <h4 class="section-title">联系我</h4>
          <ul class="contact-info">
            <li>
              <i class="fas fa-email"></i>
              <span>{{ contactEmail }}</span>
            </li>
            <li v-if="contactQQ">
              <i class="fas fa-qq"></i>
              <span>{{ contactQQ }}</span>
            </li>
            <li v-if="contactWechat">
              <i class="fas fa-wechat"></i>
              <span>{{ contactWechat }}</span>
            </li>
            <li>
              <i class="fas fa-location"></i>
              <span>{{ contactLocation }}</span>
            </li>
          </ul>
        </div>
      </div>
      
      <!-- 版权信息 -->
      <!-- 版权信息 -->
      <div class="footer-bottom">
        <div class="copyright">
          <p>
            &copy; {{ currentYear }} {{ blogTitle }}.
          </p>
        </div>
        
        <div class="footer-tools">
          <button class="tool-btn" @click="toggleTheme" :title="themeText">
            <!-- 主题切换图标 -->
            <i v-if="isDarkTheme" class="fas fa-sun"></i>
            <i v-else class="fas fa-moon"></i>
          </button>
          <button class="tool-btn" @click="backToTop" title="返回顶部">
            <i class="fas fa-arrow-up"></i>
          </button>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUIStore } from '../../store/uiStore'
import { useArticleStore } from '../../store/articleStore'

const uiStore = useUIStore()
const articleStore = useArticleStore()

// 博客信息
const blogTitle = computed(() => {
  return import.meta.env.VITE_APP_NAME || '个人博客'
})

const blogDescription = computed(() => {
  return import.meta.env.VITE_APP_DESCRIPTION || '记录生活，分享技术'
})

const contactEmail = ref(import.meta.env.VITE_CONTACT_EMAIL || '')
const contactQQ = ref(import.meta.env.VITE_CONTACT_QQ || '')
const contactWechat = ref(import.meta.env.VITE_CONTACT_WECHAT || '')
const contactLocation = ref(import.meta.env.VITE_CONTACT_LOCATION || '')
const icpNumber = ref(import.meta.env.VITE_ICP_NUMBER || '')
const showStats = ref(true)

// 统计数据
const stats = ref({
  articles: 0,
  views: 0
})

// 当前年份
const currentYear = computed(() => {
  return new Date().getFullYear()
})

// 主题相关
const themeIcon = computed(() => {
  return uiStore.isDarkTheme ? 'fas fa-sun' : 'fas fa-moon'
})

const themeText = computed(() => {
  return uiStore.isDarkTheme ? '切换到亮色主题' : '切换到暗色主题'
})

// 快速链接
const quickLinks = computed(() => {
  return [
    { path: '/', title: '首页' },
    { path: '/articles', title: '文章列表' },
    { path: '/categories', title: '分类' },
    { path: '/tags', title: '标签' },
    { path: '/about', title: '关于' },
    { path: '/contact', title: '联系' }
  ]
})

// 社交媒体链接
const socialLinks = ref([
  { name: 'GitHub', icon: 'fab fa-github', url: 'https://github.com' },
  { name: 'Twitter', icon: 'fab fa-twitter', url: 'https://twitter.com' },
  { name: '知乎', icon: 'fab fa-zhihu', url: 'https://www.zhihu.com' },
  { name: 'B站', icon: 'fab fa-bilibili', url: 'https://bilibili.com' }
])

// 热门分类
const popularCategories = ref([
  { id: 1, name: '前端开发', count: 25 },
  { id: 2, name: '后端开发', count: 18 },
  { id: 3, name: 'JavaScript', count: 32 },
  { id: 4, name: 'Vue.js', count: 28 },
  { id: 5, name: 'Node.js', count: 15 }
])

// 友情链接
const friendLinks = ref([
  { id: 1, name: '阮一峰的网络日志', url: 'https://www.ruanyifeng.com/blog/', description: '技术大牛博客' },
  { id: 2, name: '印记中文', url: 'https://docschina.org/', description: '中文技术文档' },
  { id: 3, name: 'MDN Web Docs', url: 'https://developer.mozilla.org/', description: 'Web开发文档' }
])

// 加载统计数据
const loadStats = async () => {
  try {
    const data = await articleStore.getStats()
    stats.value = data
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

// 切换主题
const toggleTheme = () => {
  uiStore.toggleTheme()
}

// 返回顶部
const backToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.app-footer {
  background: var(--footer-bg);
  color: var(--footer-text);
  border-top: 1px solid var(--border-color);
  margin-top: 60px;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px 20px;
}

.footer-main {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 40px;
  margin-bottom: 40px;
}

.footer-section {
  margin-bottom: 20px;
}

.footer-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--footer-heading);
  margin: 0 0 15px;
}

.footer-description {
  color: var(--footer-text);
  line-height: 1.6;
  margin-bottom: 20px;
  opacity: 0.8;
}

.social-links {
  display: flex;
  gap: 15px;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--social-bg);
  color: var(--social-color);
  text-decoration: none;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: var(--social-bg-hover);
  color: var(--social-color-hover);
  transform: translateY(-2px);
}

.section-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--footer-heading);
  margin: 0 0 20px;
  position: relative;
  padding-bottom: 10px;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 40px;
  height: 2px;
  background: var(--primary-color);
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-links li {
  margin-bottom: 12px;
}

.footer-link {
  color: var(--footer-text);
  text-decoration: none;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: space-between;
  opacity: 0.8;
}

.footer-link:hover {
  color: var(--primary-color);
  opacity: 1;
  padding-left: 5px;
}

.footer-link .count {
  font-size: 0.85rem;
  color: var(--footer-text-light);
}

.contact-info {
  list-style: none;
  padding: 0;
  margin: 0;
}

.contact-info li {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  color: var(--footer-text);
  opacity: 0.8;
}

.contact-info i {
  width: 20px;
  margin-right: 10px;
  color: var(--primary-color);
}

.friend-links {
  margin: 30px 0;
  padding: 20px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
}

.friend-links-list {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 15px;
}

.friend-link {
  color: var(--footer-text);
  text-decoration: none;
  padding: 5px 12px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  opacity: 0.8;
}

.friend-link:hover {
  color: var(--primary-color);
  border-color: var(--primary-color);
  opacity: 1;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
}

.copyright {
  color: var(--footer-text-light);
  font-size: 0.9rem;
  line-height: 1.5;
}

.copyright p {
  margin: 5px 0;
}

.icp-link {
  color: var(--primary-color);
  text-decoration: none;
}

.icp-link:hover {
  text-decoration: underline;
}

.powered-by {
  opacity: 0.7;
}

.stats {
  font-size: 0.85rem;
  opacity: 0.6;
}

.footer-tools {
  display: flex;
  gap: 10px;
}

.tool-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  background: var(--footer-bg);
  color: var(--footer-text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.tool-btn:hover {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .footer-content {
    padding: 30px 16px 20px;
  }
  
  .footer-main {
    gap: 30px;
  }
  
  .footer-bottom {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .footer-tools {
    justify-content: center;
  }
  
  .friend-links-list {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .footer-main {
    grid-template-columns: 1fr;
  }
  
  .social-links {
    justify-content: center;
  }
}
</style>