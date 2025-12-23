<template>
  <div class="home-view">
    <!-- 英雄区域 -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">维他命博客</h1>
        <p class="hero-subtitle">分享技术、生活和思考</p>
        <div class="hero-actions">
          <router-link to="/articles" class="btn btn-primary">
            浏览文章
          </router-link>
          <router-link to="/about" class="btn btn-outline">
            关于我们
          </router-link>
        </div>
      </div>
    </section>
    
    <!-- 推荐文章 -->
    <section class="featured-section" v-if="hasFeaturedArticles">
      <div class="section-header">
        <h2 class="section-title">推荐文章</h2>
        <router-link to="/articles" class="section-more">
          查看更多
        </router-link>
      </div>
      
      <div class="featured-grid">
        <ArticleCard
          v-for="article in featuredArticles"
          :key="article.id"
          :article="article"
          class="featured-card"
        />
      </div>
    </section>
    
    <!-- 主要内容区域 -->
    <div class="main-layout">
      <!-- 文章列表 -->
      <section class="articles-section">
        <div class="section-header">
          <h2 class="section-title">最新文章</h2>
          <div class="section-filters">
            <select v-model="selectedCategory" class="filter-select">
              <option value="">全部分类</option>
              <option 
                v-for="category in categories" 
                :key="category.id"
                :value="category.id"
              >
                {{ category.name }}
              </option>
            </select>
          </div>
        </div>
        
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-container">
          <div class="spinner"></div>
          <p>正在加载文章...</p>
        </div>
        
        <!-- 错误状态 -->
        <div v-else-if="error" class="error-container">
          <p>{{ error }}</p>
          <button @click="loadArticles" class="btn btn-outline">
            重新加载
          </button>
        </div>
        
        <!-- 文章列表 -->
        <div v-else-if="hasArticles" class="articles-list">
          <ArticleCard
            v-for="article in articles"
            :key="article.id"
            :article="article"
          />
        </div>
        
        <!-- 空状态 -->
        <div v-else class="empty-container">
          <p>暂无文章</p>
        </div>
        
        <!-- 分页 -->
        <Pagination
          v-if="totalPages > 1"
          :current-page="currentPage"
          :total-pages="totalPages"
          @page-change="handlePageChange"
          class="pagination"
        />
      </section>
      
      <!-- 侧边栏 -->
      <aside class="sidebar">
        <!-- 博主信息 -->
        <div class="sidebar-widget author-widget">
          <div class="author-avatar">
            <img :src="authorAvatar" :alt="authorName" />
          </div>
          <div class="author-info">
            <h3 class="author-name">{{ authorName }}</h3>
            <p class="author-bio">{{ authorBio }}</p>
            <div class="author-social">
              <a 
                v-for="social in authorSocial" 
                :key="social.platform"
                :href="social.url"
                target="_blank"
                class="social-link"
              >
                <i :class="social.icon"></i>
              </a>
            </div>
          </div>
        </div>
        
        <!-- 热门文章 -->
        <div class="sidebar-widget" v-if="hasPopularArticles">
          <h3 class="widget-title">热门文章</h3>
          <div class="popular-list">
            <router-link
              v-for="article in popularArticles"
              :key="article.id"
              :to="`/articles/${article.id}`"
              class="popular-item"
            >
              <span class="popular-title">{{ article.title }}</span>
              <span class="popular-views">{{ article.views }} 阅读</span>
            </router-link>
          </div>
        </div>
        
        <!-- 分类 -->
        <div class="sidebar-widget" v-if="hasCategories">
          <h3 class="widget-title">文章分类</h3>
          <div class="category-list">
            <router-link
              v-for="category in categories"
              :key="category.id"
              :to="`/categories/${category.id}`"
              class="category-item"
            >
              <span class="category-name">{{ category.name }}</span>
              <span class="category-count">{{ category.articleCount || 0 }}</span>
            </router-link>
          </div>
        </div>
        
        <!-- 标签云 -->
        <div class="sidebar-widget" v-if="hasTags">
          <h3 class="widget-title">标签云</h3>
          <div class="tag-cloud">
            <router-link
              v-for="tag in tags"
              :key="tag"
              :to="`/tags/${tag}`"
              class="tag-item"
            >
              #{{ tag }}
            </router-link>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue'
import { useUIStore } from '../../store/uiStore'
import { useArticleStore } from '../../store/articleStore'
import { useCategoryStore } from '../../store/categoryStore'
import ArticleCard from '../../components/article/ArticleCard.vue'
import Pagination from '../../components/common/Pagination.vue'

export default {
  name: 'HomeView',
  components: {
    ArticleCard,
    Pagination
  },
  setup() {
    const uiStore = useUIStore()
    const articleStore = useArticleStore()
    const categoryStore = useCategoryStore()
    
    // 响应式数据
    const selectedCategory = ref('')
    const blogConfig = ref({
      title: '维他命博客',
      subtitle: '分享技术、生活和思考',
      author: {
        name: '博主',
        avatar: '/images/bk.jpg',
        bio: '热爱技术，热爱生活',
        social: [
          { platform: 'github', url: 'https://github.com', icon: 'fab fa-github' },
          { platform: 'twitter', url: 'https://twitter.com', icon: 'fab fa-twitter' },
          { platform: 'weibo', url: 'https://weibo.com', icon: 'fab fa-weibo' }
        ]
      }
    })
    
    // 标签数据（模拟）
    const tags = ref([
      'JavaScript', 'Vue.js', 'React', 'Node.js', 'CSS', 'HTML', 
      '前端开发', '后端开发', '数据库', '算法', '设计模式', 'Web3'
    ])
    
    // 计算属性
    const isMobile = computed(() => uiStore.isMobile)
    const loading = computed(() => articleStore.loading)
    const error = computed(() => articleStore.error)
    const articles = computed(() => articleStore.articles)
    const hasArticles = computed(() => articleStore.hasArticles)
    const currentPage = computed(() => articleStore.currentPage)
    const totalPages = computed(() => articleStore.totalPages)
    const featuredArticles = computed(() => articleStore.featuredArticles)
    const hasFeaturedArticles = computed(() => articleStore.hasFeaturedArticles)
    const popularArticles = computed(() => articleStore.popularArticles)
    const hasPopularArticles = computed(() => articleStore.hasPopularArticles)
    const categories = computed(() => categoryStore.categories)
    const hasCategories = computed(() => categoryStore.hasCategories)
    const hasTags = computed(() => tags.value.length > 0)
    
    // 作者信息
    const authorName = computed(() => blogConfig.value.author.name)
    const authorAvatar = computed(() => blogConfig.value.author.avatar)
    const authorBio = computed(() => blogConfig.value.author.bio)
    const authorSocial = computed(() => blogConfig.value.author.social)
    
    // 加载文章
    const loadArticles = async () => {
      const params = {}
      if (selectedCategory.value) {
        params.categoryId = selectedCategory.value
      }
      
      await articleStore.fetchArticles(params)
    }
    
    // 加载推荐文章
    const loadFeaturedArticles = async () => {
      await articleStore.fetchFeaturedArticles(3)
    }
    
    // 加载热门文章
    const loadPopularArticles = async () => {
      await articleStore.fetchPopularArticles(5)
    }
    
    // 加载分类
    const loadCategories = async () => {
      await categoryStore.fetchCategories()
    }
    
    // 处理分页
    const handlePageChange = (page) => {
      articleStore.pagination.page = page
      loadArticles()
    }
    
    // 监听分类变化
    watch(selectedCategory, () => {
      loadArticles()
    })
    
    // 初始化
    onMounted(async () => {
      await Promise.all([
        loadArticles(),
        loadFeaturedArticles(),
        loadPopularArticles(),
        loadCategories()
      ])
    })
    
    return {
      // 状态
      selectedCategory,
      blogConfig,
      tags,
      
      // 计算属性
      loading,
      error,
      articles,
      hasArticles,
      currentPage,
      totalPages,
      featuredArticles,
      hasFeaturedArticles,
      popularArticles,
      hasPopularArticles,
      categories,
      hasCategories,
      hasTags,
      authorName,
      authorAvatar,
      authorBio,
      authorSocial,
      
      // 方法
      loadArticles,
      handlePageChange
    }
  }
}
</script>

<style scoped>
.home-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* 英雄区域 */
.hero-section {
  height: 400px;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: white;
  margin-bottom: 40px;
  padding: 20px;
}

.hero-content {
  max-width: 600px;
}

.hero-title {
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 20px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.hero-subtitle {
  font-size: 1.2rem;
  margin-bottom: 30px;
  opacity: 0.9;
}

.hero-actions {
  display: flex;
  gap: 20px;
  justify-content: center;
}

.hero-actions .btn {
  color: white;
  padding: 12px 32px;
  font-size: 1.1rem;
}

/* 推荐文章 */
.featured-section {
  margin-bottom: 40px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-title {
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.section-more {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
}

.section-more:hover {
  color: var(--primary-dark);
}

.featured-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.featured-card {
  grid-column: span 1;
}

/* 主要内容布局 */
.main-layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 40px;
  margin-top: 40px;
}

/* 文章区域 */
.articles-section {
  grid-column: 1;
}

.section-filters {
  display: flex;
  gap: 12px;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.9rem;
  cursor: pointer;
}

.filter-select:focus {
  outline: none;
  border-color: var(--primary-color);
}

.loading-container,
.error-container,
.empty-container {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-container p {
  color: var(--red-color);
  margin-bottom: 20px;
}

.articles-list {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.pagination {
  margin-top: 40px;
}

/* 侧边栏 */
.sidebar {
  grid-column: 2;
}

.sidebar-widget {
  background: var(--bg-card);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  border: 1px solid var(--border-color);
}

.sidebar-widget:last-child {
  margin-bottom: 0;
}

.widget-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

/* 博主信息 */
.author-widget {
  text-align: center;
}

.author-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 auto 20px;
  border: 3px solid var(--primary-light);
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-name {
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 10px 0;
}

.author-bio {
  color: var(--text-secondary);
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 20px;
}

.author-social {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: var(--bg-secondary);
  border-radius: 50%;
  color: var(--text-secondary);
  text-decoration: none;
  transition: all 0.2s ease;
}

.social-link:hover {
  background: var(--primary-color);
  color: white;
  transform: translateY(-2px);
}

/* 热门文章 */
.popular-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.popular-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-light);
  text-decoration: none;
  transition: all 0.2s ease;
}

.popular-item:last-child {
  border-bottom: none;
}

.popular-item:hover {
  padding-left: 8px;
}

.popular-title {
  color: var(--text-primary);
  font-size: 0.95rem;
  line-height: 1.4;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 12px;
}

.popular-item:hover .popular-title {
  color: var(--primary-color);
}

.popular-views {
  color: var(--text-tertiary);
  font-size: 0.8rem;
  white-space: nowrap;
}

/* 分类 */
.category-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.category-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 6px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.category-item:hover {
  background: var(--bg-hover);
}

.category-name {
  color: var(--text-primary);
  font-size: 0.95rem;
}

.category-item:hover .category-name {
  color: var(--primary-color);
}

.category-count {
  color: var(--text-tertiary);
  font-size: 0.8rem;
  background: var(--bg-secondary);
  padding: 2px 8px;
  border-radius: 10px;
}

/* 标签云 */
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  padding: 6px 12px;
  background: var(--bg-tag);
  color: var(--text-secondary);
  border-radius: 20px;
  text-decoration: none;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.tag-item:hover {
  background: var(--primary-color);
  color: white;
  transform: translateY(-2px);
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .main-layout {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .sidebar {
    grid-column: 1;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
  
  .author-widget {
    grid-column: 1 / -1;
  }
}

@media (max-width: 768px) {
  .home-view {
    padding: 10px;
  }
  
  .hero-section {
    height: 300px;
    margin-bottom: 30px;
  }
  
  .hero-title {
    font-size: 2.2rem;
  }
  
  .hero-subtitle {
    font-size: 1rem;
  }
  
  .hero-actions {
    flex-direction: column;
    gap: 12px;
  }
  
  .featured-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .featured-card {
    grid-column: 1;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .sidebar {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: 1.8rem;
  }
  
  .section-title {
    font-size: 1.5rem;
  }
}
</style>