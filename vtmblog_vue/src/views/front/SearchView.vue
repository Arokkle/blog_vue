<template>
  <div class="search-view">
    <!-- 搜索头部 -->
    <div class="search-header">
      <div class="header-content">
        <h1 class="page-title">搜索</h1>
        <div class="search-box-large">
          <div class="search-input-wrapper">
            <i class="fas fa-search"></i>
            <input
              type="text"
              v-model="searchKeyword"
              @keyup.enter="performSearch"
              placeholder="输入关键词搜索文章..."
              autofocus
            />
            <button v-if="searchKeyword" class="clear-btn" @click="clearSearch">
              <i class="fas fa-close"></i>
            </button>
            <button class="search-btn" @click="performSearch">
              搜索
            </button>
          </div>
          <p class="search-hint">
            支持标题、内容、标签和分类搜索
          </p>
        </div>
      </div>
    </div>

    <div class="search-container">
      <!-- 搜索结果 -->
      <div v-if="searchKeyword" class="search-results">
        <!-- 搜索状态 -->
        <div class="search-status">
          <h2 class="results-title">
            搜索结果
            <span class="results-count" v-if="!loading">
              ({{ totalResults }})
            </span>
          </h2>
          
          <div class="search-filters">
            <select v-model="searchSortBy" class="filter-select">
              <option value="relevance">相关度</option>
              <option value="createdAt">最新发布</option>
              <option value="views">最多阅读</option>
            </select>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>正在搜索中...</p>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="error-state">
          <i class="fas fa-alert"></i>
          <p>{{ error }}</p>
          <button @click="performSearch" class="btn btn-outline">
            重新搜索
          </button>
        </div>

        <!-- 搜索结果列表 -->
        <div v-else-if="hasResults" class="results-list">
          <div class="result-item" v-for="article in articles" :key="article.id">
            <div class="result-content">
              <h3 class="result-title">
                <router-link :to="`/articles/${article.id}`">
                  {{ highlightText(article.title, searchKeyword) }}
                </router-link>
              </h3>
              
              <p class="result-excerpt">
                {{ getExcerpt(article) }}
              </p>
              
              <div class="result-meta">
                <span class="meta-item">
                  <i class="fas fa-calendar"></i>
                  {{ formatDate(article.createdAt) }}
                </span>
                <span class="meta-item" v-if="article.category">
                  <i class="fas fa-folder"></i>
                  {{ article.category.name }}
                </span>
                <span class="meta-item">
                  <i class="fas fa-eye"></i>
                  {{ formatNumber(article.views || 0) }}
                </span>
              </div>
              
              <div class="result-tags" v-if="article.tags && article.tags.length > 0">
                <span
                  v-for="tag in article.tags"
                  :key="tag"
                  class="tag"
                  @click="searchTag(tag)"
                >
                  #{{ tag }}
                </span>
              </div>
            </div>
            
            <div class="result-actions">
              <router-link :to="`/articles/${article.id}`" class="read-btn">
                阅读全文
              </router-link>
            </div>
          </div>
        </div>

        <!-- 无结果 -->
        <div v-else class="no-results">
          <i class="fas fa-search-off"></i>
          <h3>未找到相关结果</h3>
          <p>没有找到与 "<strong>{{ searchKeyword }}</strong>" 相关的文章</p>
          <div class="suggestions">
            <p>建议：</p>
            <ul>
              <li>检查关键词拼写是否正确</li>
              <li>尝试使用不同的关键词</li>
              <li>减少搜索关键词的数量</li>
              <li>搜索更通用的词语</li>
            </ul>
          </div>
          <div class="popular-searches">
            <p>热门搜索：</p>
            <div class="popular-tags">
              <span
                v-for="tag in popularTags"
                :key="tag"
                class="popular-tag"
                @click="searchTag(tag)"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <Pagination
          v-if="totalPages > 1"
          :current-page="currentPage"
          :total-pages="totalPages"
          @page-change="handlePageChange"
          class="pagination"
        />
      </div>

      <!-- 热门搜索建议 -->
      <div v-else class="search-suggestions">
        <div class="suggestions-header">
          <h2 class="suggestions-title">热门搜索</h2>
          <p class="suggestions-description">以下是最常被搜索的内容</p>
        </div>

        <div class="popular-categories">
          <div class="category-card" v-for="category in popularCategories" :key="category.id">
            <div class="category-icon">
              <i :class="category.icon"></i>
            </div>
            <div class="category-content">
              <h3>{{ category.name }}</h3>
              <p>{{ category.description }}</p>
              <button @click="searchCategory(category)" class="explore-btn">
                探索
              </button>
            </div>
          </div>
        </div>

        <div class="trending-tags">
          <h3 class="trending-title">热门标签</h3>
          <div class="trending-list">
            <span
              v-for="tag in trendingTags"
              :key="tag"
              class="trending-tag"
              @click="searchTag(tag)"
            >
              #{{ tag }}
            </span>
          </div>
        </div>

        <div class="recent-searches" v-if="recentSearches.length > 0">
          <h3 class="recent-title">最近搜索</h3>
          <div class="recent-list">
            <span
              v-for="search in recentSearches"
              :key="search"
              class="recent-item"
              @click="setSearchKeyword(search)"
            >
              {{ search }}
            </span>
          </div>
          <button @click="clearRecentSearches" class="clear-recent-btn">
            清除记录
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '../../store/articleStore'
import { useCategoryStore } from '../../store/categoryStore'
import { formatDate, formatNumber, truncateText, stripHtml } from '../../utils/formatters'
import Pagination from '../../components/common/Pagination.vue'

export default {
  name: 'SearchView',
  components: {
    Pagination
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const articleStore = useArticleStore()
    const categoryStore = useCategoryStore()

    // 响应式数据
    const searchKeyword = ref('')
    const searchSortBy = ref('relevance')
    const recentSearches = ref([])

    // 模拟数据
    const popularTags = ref(['JavaScript', 'Vue', 'React', 'CSS', 'Node.js', '前端开发'])
    const trendingTags = ref(['TypeScript', 'Webpack', 'Vite', 'Tailwind CSS', '响应式设计'])
    
    const popularCategories = ref([
      { id: 1, name: '前端开发', icon: 'fas fa-code', description: 'HTML, CSS, JavaScript 等前端技术' },
      { id: 2, name: '框架教程', icon: 'fas fa-layout', description: 'Vue, React, Angular 等框架学习' },
      { id: 3, name: '后端技术', icon: 'fas fa-server', description: 'Node.js, 数据库, API 设计' },
      { id: 4, name: '工具分享', icon: 'fas fa-tool', description: '开发工具、效率工具推荐' }
    ])

    // 计算属性
    const loading = computed(() => articleStore.loading)
    const error = computed(() => articleStore.error)
    const articles = computed(() => articleStore.articles)
    const hasResults = computed(() => articleStore.hasArticles)
    const currentPage = computed(() => articleStore.currentPage)
    const totalPages = computed(() => articleStore.totalPages)
    const totalResults = computed(() => articleStore.pagination.total)

    // 从URL获取搜索关键词
    const getKeywordFromUrl = () => {
      return route.query.q || ''
    }

    // 高亮文本
    const highlightText = (text, keyword) => {
      if (!text || !keyword) return text
      const regex = new RegExp(`(${keyword})`, 'gi')
      return text.replace(regex, '<mark>$1</mark>')
    }

    // 获取摘要
    const getExcerpt = (article) => {
      let excerpt = article.excerpt || article.content || ''
      excerpt = stripHtml(excerpt)
      
      // 在内容中高亮搜索关键词
      if (searchKeyword.value) {
        const regex = new RegExp(`(${searchKeyword.value})`, 'gi')
        excerpt = excerpt.replace(regex, '<mark>$1</mark>')
      }
      
      return truncateText(excerpt, 200)
    }

    // 执行搜索
    const performSearch = async () => {
      if (!searchKeyword.value.trim()) return

      // 保存到最近搜索
      saveToRecentSearches(searchKeyword.value)

      // 更新URL
      router.push({
        path: '/search',
        query: { q: searchKeyword.value }
      })

      // 执行搜索
      await articleStore.searchArticles(searchKeyword.value, {
        page: currentPage.value,
        sortBy: searchSortBy.value
      })
    }

    // 保存到最近搜索
    const saveToRecentSearches = (keyword) => {
      // 移除已存在的相同关键词
      recentSearches.value = recentSearches.value.filter(item => item !== keyword)
      
      // 添加到开头
      recentSearches.value.unshift(keyword)
      
      // 限制最多10条
      if (recentSearches.value.length > 10) {
        recentSearches.value = recentSearches.value.slice(0, 10)
      }
      
      // 保存到localStorage
      localStorage.setItem('recent_searches', JSON.stringify(recentSearches.value))
    }

    // 加载最近搜索
    const loadRecentSearches = () => {
      const saved = localStorage.getItem('recent_searches')
      if (saved) {
        try {
          recentSearches.value = JSON.parse(saved)
        } catch (error) {
          console.error('加载搜索记录失败:', error)
        }
      }
    }

    // 清除搜索
    const clearSearch = () => {
      searchKeyword.value = ''
      router.push('/search')
      articleStore.clearCurrentArticle()
    }

    // 清除最近搜索
    const clearRecentSearches = () => {
      recentSearches.value = []
      localStorage.removeItem('recent_searches')
    }

    // 搜索标签
    const searchTag = (tag) => {
      searchKeyword.value = tag
      performSearch()
    }

    // 搜索分类
    const searchCategory = (category) => {
      searchKeyword.value = category.name
      performSearch()
    }

    // 设置搜索关键词
    const setSearchKeyword = (keyword) => {
      searchKeyword.value = keyword
      performSearch()
    }

    // 分页处理
    const handlePageChange = (page) => {
      articleStore.pagination.page = page
      performSearch()
    }

    // 初始化
    onMounted(async () => {
      loadRecentSearches()
      
      // 从URL获取搜索关键词
      const keyword = getKeywordFromUrl()
      if (keyword) {
        searchKeyword.value = keyword
        await performSearch()
      }

      // 加载分类
      await categoryStore.fetchCategories()
    })

    // 监听排序变化
    watch(searchSortBy, () => {
      if (searchKeyword.value) {
        performSearch()
      }
    })

    return {
      // 状态
      searchKeyword,
      searchSortBy,
      recentSearches,
      popularTags,
      trendingTags,
      popularCategories,

      // 计算属性
      loading,
      error,
      articles,
      hasResults,
      currentPage,
      totalPages,
      totalResults,

      // 工具函数
      formatDate,
      formatNumber,

      // 方法
      highlightText,
      getExcerpt,
      performSearch,
      clearSearch,
      clearRecentSearches,
      searchTag,
      searchCategory,
      setSearchKeyword,
      handlePageChange
    }
  }
}
</script>

<style scoped>
.search-view {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.search-header {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  padding: 80px 20px;
  text-align: center;
  margin-bottom: 40px;
}

.header-content {
  max-width: 800px;
  margin: 0 auto;
}

.page-title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 40px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.search-box-large {
  text-align: center;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: white;
  border-radius: 50px;
  padding: 4px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  margin-bottom: 16px;
}

.search-input-wrapper i {
  color: var(--text-tertiary);
  margin-left: 20px;
  font-size: 1.2rem;
}

.search-input-wrapper input {
  flex: 1;
  border: none;
  background: none;
  color: var(--text-primary);
  font-size: 1.1rem;
  padding: 16px 20px;
  outline: none;
}

.search-input-wrapper input::placeholder {
  color: var(--text-tertiary);
}

.clear-btn {
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 8px;
  font-size: 1.2rem;
  transition: color 0.2s ease;
}

.clear-btn:hover {
  color: var(--text-primary);
}

.search-btn {
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 50px;
  padding: 16px 40px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.search-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.search-hint {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.95rem;
  margin-top: 12px;
}

.search-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 20px 40px;
}

/* 搜索结果 */
.search-results {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 40px;
  border: 1px solid var(--border-color);
}

.search-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
}

.results-title {
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.results-count {
  color: var(--text-tertiary);
  font-weight: normal;
  font-size: 1.2rem;
}

.filter-select {
  padding: 10px 16px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 1rem;
  cursor: pointer;
}

/* 状态样式 */
.loading-state,
.error-state,
.no-results {
  text-align: center;
  padding: 60px 20px;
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

.error-state i {
  font-size: 3rem;
  color: var(--error-color);
  margin-bottom: 20px;
}

.error-state p {
  color: var(--error-color);
  margin-bottom: 20px;
}

.no-results i {
  font-size: 4rem;
  color: var(--text-tertiary);
  margin-bottom: 20px;
}

.no-results h3 {
  color: var(--text-primary);
  margin-bottom: 12px;
}

.no-results p {
  color: var(--text-secondary);
  margin-bottom: 30px;
}

.suggestions {
  text-align: left;
  max-width: 500px;
  margin: 0 auto 30px;
}

.suggestions p {
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.suggestions ul {
  list-style: none;
  padding: 0;
  margin: 0 0 0 20px;
}

.suggestions li {
  color: var(--text-secondary);
  margin-bottom: 8px;
  position: relative;
  padding-left: 20px;
}

.suggestions li::before {
  content: '•';
  color: var(--primary-color);
  position: absolute;
  left: 0;
}

.popular-searches {
  text-align: left;
  max-width: 500px;
  margin: 0 auto;
}

.popular-searches p {
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.popular-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.popular-tag {
  padding: 8px 16px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border-radius: 20px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.popular-tag:hover {
  background: var(--primary-color);
  color: white;
}

/* 搜索结果列表 */
.results-list {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 30px;
  background: var(--bg-secondary);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.result-item:hover {
  border-color: var(--primary-color);
  box-shadow: var(--shadow-md);
}

.result-content {
  flex: 1;
}

.result-title {
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0 0 16px 0;
}

.result-title a {
  color: var(--text-primary);
  text-decoration: none;
  transition: color 0.2s ease;
}

.result-title a:hover {
  color: var(--primary-color);
}

.result-title :deep(mark) {
  background: var(--warning-light);
  color: var(--warning-dark);
  padding: 2px 4px;
  border-radius: 4px;
}

.result-excerpt {
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0 0 20px 0;
}

.result-excerpt :deep(mark) {
  background: var(--warning-light);
  color: var(--warning-dark);
  padding: 2px 4px;
  border-radius: 4px;
  font-weight: 500;
}

.result-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.result-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 4px 12px;
  background: var(--bg-tag);
  color: var(--text-secondary);
  border-radius: 20px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tag:hover {
  background: var(--primary-color);
  color: white;
}

.result-actions {
  margin-left: 30px;
}

.read-btn {
  display: inline-block;
  padding: 10px 24px;
  background: var(--primary-color);
  color: white;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.read-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-2px);
}

/* 分页 */
.pagination {
  margin-top: 40px;
}

/* 搜索建议 */
.search-suggestions {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 40px;
  border: 1px solid var(--border-color);
}

.suggestions-header {
  text-align: center;
  margin-bottom: 40px;
}

.suggestions-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.suggestions-description {
  color: var(--text-secondary);
  font-size: 1.1rem;
}

.popular-categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
}

.category-card {
  background: var(--bg-secondary);
  border-radius: 16px;
  padding: 30px;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
  text-align: center;
}

.category-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.category-icon {
  width: 70px;
  height: 70px;
  background: var(--primary-light);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.category-icon i {
  font-size: 2rem;
  color: var(--primary-color);
}

.category-content h3 {
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.category-content p {
  color: var(--text-secondary);
  line-height: 1.5;
  margin: 0 0 20px 0;
}

.explore-btn {
  padding: 10px 24px;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.explore-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-2px);
}

.trending-tags {
  margin-bottom: 40px;
}

.trending-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 20px 0;
}

.trending-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.trending-tag {
  padding: 10px 20px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border-radius: 25px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.trending-tag:hover {
  background: var(--primary-color);
  color: white;
  transform: translateY(-2px);
}

.recent-searches {
  padding-top: 30px;
  border-top: 1px solid var(--border-color);
}

.recent-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 20px 0;
}

.recent-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.recent-item {
  padding: 8px 16px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border-radius: 20px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.recent-item:hover {
  background: var(--primary-color);
  color: white;
}

.clear-recent-btn {
  padding: 8px 16px;
  border: 1px solid var(--border-color);
  background: none;
  color: var(--text-secondary);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.clear-recent-btn:hover {
  border-color: var(--error-color);
  color: var(--error-color);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-header {
    padding: 60px 20px;
  }

  .page-title {
    font-size: 2.2rem;
  }

  .search-container {
    padding: 0 16px 30px;
  }

  .search-results,
  .search-suggestions {
    padding: 30px;
  }

  .search-status {
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }

  .result-item {
    flex-direction: column;
    gap: 20px;
  }

  .result-actions {
    margin-left: 0;
    width: 100%;
  }

  .read-btn {
    width: 100%;
    text-align: center;
  }

  .popular-categories {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.8rem;
  }

  .search-input-wrapper {
    flex-direction: column;
    border-radius: 12px;
    padding: 0;
    background: none;
    box-shadow: none;
  }

  .search-input-wrapper i {
    display: none;
  }

  .search-input-wrapper input {
    background: white;
    border-radius: 12px;
    margin-bottom: 10px;
  }

  .search-btn {
    width: 100%;
  }

  .trending-list {
    gap: 8px;
  }

  .trending-tag {
    padding: 8px 16px;
    font-size: 0.9rem;
  }
}
</style>