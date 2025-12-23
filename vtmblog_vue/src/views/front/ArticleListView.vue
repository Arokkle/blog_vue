<template>
  <div class="article-list-view">
    <!-- 顶部横幅 -->
    <div class="page-banner">
      <h1 class="page-title">所有文章</h1>
      <p class="page-subtitle">浏览最新的文章和教程</p>
    </div>

    <div class="page-container">
      <!-- 侧边栏筛选 -->
      <aside class="sidebar-filters">
        <!-- 分类筛选 -->
        <div class="filter-group">
          <h3 class="filter-title">文章分类</h3>
          <ul class="category-list">
            <li 
              v-for="category in categories" 
              :key="category.id"
              :class="{ 'active': selectedCategory === category.id }"
              @click="toggleCategory(category.id)"
            >
              <span class="category-name">{{ category.name }}</span>
              <span class="category-count">({{ category.articleCount || 0 }})</span>
            </li>
          </ul>
        </div>

        <!-- 热门标签 -->
        <div class="filter-group" v-if="hotTags.length > 0">
          <h3 class="filter-title">热门标签</h3>
          <div class="tag-cloud">
            <span
              v-for="tag in hotTags"
              :key="tag"
              class="tag"
              :class="{ 'active': selectedTag === tag }"
              @click="toggleTag(tag)"
            >
              #{{ tag }}
            </span>
          </div>
        </div>

        <!-- 归档 -->
        <div class="filter-group" v-if="archives.length > 0">
          <h3 class="filter-title">文章归档</h3>
          <ul class="archive-list">
            <li
              v-for="archive in archives"
              :key="archive.month"
              @click="selectArchive(archive.month)"
              :class="{ 'active': selectedArchive === archive.month }"
            >
              <span class="archive-month">{{ archive.month }}</span>
              <span class="archive-count">({{ archive.count }})</span>
            </li>
          </ul>
        </div>
      </aside>

      <!-- 主内容区 -->
      <main class="main-content">
        <!-- 排序和搜索 -->
        <div class="content-header">
          <div class="sort-options">
            <select v-model="sortBy" class="sort-select">
              <option value="createdAt">最新发布</option>
              <option value="views">最多阅读</option>
              <option value="likes">最多点赞</option>
              <option value="commentCount">最多评论</option>
            </select>
            <button 
              class="sort-order-btn"
              @click="toggleSortOrder"
              :title="sortOrder === 'desc' ? '降序排列' : '升序排列'"
            >
              <i :class="sortIcon"></i>
            </button>
          </div>

          <div class="search-box">
            <input
              type="text"
              v-model="searchKeyword"
              placeholder="搜索文章..."
              @keyup.enter="performSearch"
            />
            <button class="search-btn" @click="performSearch">
              <i class="fas fa-search"></i>
            </button>
          </div>
        </div>

        <!-- 筛选标签 -->
        <div class="active-filters" v-if="hasActiveFilters">
          <span class="filters-label">当前筛选：</span>
          <template v-if="selectedCategory">
            <span class="filter-tag">
              分类：{{ getCategoryName(selectedCategory) }}
              <button @click="clearCategory" class="remove-filter">
                <i class="fas fa-close"></i>
              </button>
            </span>
          </template>
          <template v-if="selectedTag">
            <span class="filter-tag">
              标签：#{{ selectedTag }}
              <button @click="clearTag" class="remove-filter">
                <i class="fas fa-close"></i>
              </button>
            </span>
          </template>
          <template v-if="searchKeyword">
            <span class="filter-tag">
              搜索：{{ searchKeyword }}
              <button @click="clearSearch" class="remove-filter">
                <i class="fas fa-close"></i>
              </button>
            </span>
          </template>
          <button v-if="hasActiveFilters" @click="clearAllFilters" class="clear-all-btn">
            清除所有筛选
          </button>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>正在加载文章...</p>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="error-state">
          <i class="fas fa-alert"></i>
          <p>{{ error }}</p>
          <button @click="loadArticles" class="btn btn-outline">
            重新加载
          </button>
        </div>

        <!-- 文章列表 -->
        <div v-else-if="hasArticles" class="articles-container">
          <ArticleCard
            v-for="article in articles"
            :key="article.id"
            :article="article"
            class="article-item"
          />
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
          <i class="fas fa-file-text"></i>
          <h3>暂无文章</h3>
          <p>暂时没有找到符合条件的文章</p>
          <button v-if="hasActiveFilters" @click="clearAllFilters" class="btn btn-primary">
            清除筛选条件
          </button>
          <router-link v-else to="/" class="btn btn-primary">
            返回首页
          </router-link>
        </div>

        <!-- 分页 -->
        <Pagination
          v-if="totalPages > 1"
          :current-page="currentPage"
          :total-pages="totalPages"
          @page-change="handlePageChange"
          class="pagination"
        />
      </main>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useArticleStore } from '../../store/articleStore'
import { useCategoryStore } from '../../store/categoryStore'
import ArticleCard from '../../components/article/ArticleCard.vue'
import Pagination from '../../components/common/Pagination.vue'

export default {
  name: 'ArticleListView',
  components: {
    ArticleCard,
    Pagination
  },
  setup() {
    const articleStore = useArticleStore()
    const categoryStore = useCategoryStore()

    // 响应式数据
    const searchKeyword = ref('')
    const sortBy = ref('createdAt')
    const sortOrder = ref('desc')
    const selectedCategory = ref(null)
    const selectedTag = ref(null)
    const selectedArchive = ref(null)

    // 模拟数据（实际应从API获取）
    const hotTags = ref(['JavaScript', 'Vue', 'React', 'CSS', 'Node.js', 'Web开发'])
    const archives = ref([
      { month: '2024-01', count: 5 },
      { month: '2023-12', count: 8 },
      { month: '2023-11', count: 6 }
    ])

    // 计算属性
    const loading = computed(() => articleStore.loading)
    const error = computed(() => articleStore.error)
    const articles = computed(() => articleStore.articles)
    const hasArticles = computed(() => articleStore.hasArticles)
    const currentPage = computed(() => articleStore.currentPage)
    const totalPages = computed(() => articleStore.totalPages)
    const categories = computed(() => categoryStore.categories)
    const hasCategories = computed(() => categoryStore.hasCategories)

    const sortIcon = computed(() => {
      return sortOrder.value === 'desc' ? 'fas fa-arrow-down' : 'fas fa-arrow-up'
    })

    const hasActiveFilters = computed(() => {
      return selectedCategory.value || selectedTag.value || searchKeyword.value
    })

    // 获取分类名称
    const getCategoryName = (categoryId) => {
      const category = categories.value.find(c => c.id === categoryId)
      return category ? category.name : '未知分类'
    }

    // 加载数据
    const loadArticles = async () => {
      const params = {
        page: currentPage.value,
        sortBy: sortBy.value,
        order: sortOrder.value
      }

      if (selectedCategory.value) {
        params.categoryId = selectedCategory.value
      }

      if (selectedTag.value) {
        params.tag = selectedTag.value
      }

      if (searchKeyword.value) {
        await articleStore.searchArticles(searchKeyword.value, params)
      } else {
        await articleStore.fetchArticles(params)
      }
    }

    // 加载分类
    const loadCategories = async () => {
      await categoryStore.fetchCategories()
    }

    // 分页处理
    const handlePageChange = (page) => {
      articleStore.pagination.page = page
      loadArticles()
    }

    // 筛选操作
    const toggleCategory = (categoryId) => {
      selectedCategory.value = selectedCategory.value === categoryId ? null : categoryId
      selectedTag.value = null
      selectedArchive.value = null
      searchKeyword.value = ''
      articleStore.pagination.page = 1
    }

    const toggleTag = (tag) => {
      selectedTag.value = selectedTag.value === tag ? null : tag
      selectedCategory.value = null
      selectedArchive.value = null
      searchKeyword.value = ''
      articleStore.pagination.page = 1
    }

    const selectArchive = (month) => {
      selectedArchive.value = selectedArchive.value === month ? null : month
      selectedCategory.value = null
      selectedTag.value = null
      searchKeyword.value = ''
      articleStore.pagination.page = 1
    }

    const performSearch = () => {
      selectedCategory.value = null
      selectedTag.value = null
      selectedArchive.value = null
      articleStore.pagination.page = 1
      loadArticles()
    }

    // 切换排序
    const toggleSortOrder = () => {
      sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
      loadArticles()
    }

    // 清除筛选
    const clearCategory = () => {
      selectedCategory.value = null
      articleStore.pagination.page = 1
      loadArticles()
    }

    const clearTag = () => {
      selectedTag.value = null
      articleStore.pagination.page = 1
      loadArticles()
    }

    const clearSearch = () => {
      searchKeyword.value = ''
      articleStore.pagination.page = 1
      loadArticles()
    }

    const clearAllFilters = () => {
      selectedCategory.value = null
      selectedTag.value = null
      selectedArchive.value = null
      searchKeyword.value = ''
      articleStore.pagination.page = 1
      loadArticles()
    }

    // 初始化
    onMounted(async () => {
      await loadCategories()
      await loadArticles()
    })

    // 监听筛选条件变化
    watch([selectedCategory, selectedTag, sortBy, sortOrder], () => {
      loadArticles()
    })

    return {
      // 状态
      searchKeyword,
      sortBy,
      sortOrder,
      selectedCategory,
      selectedTag,
      selectedArchive,
      hotTags,
      archives,

      // 计算属性
      loading,
      error,
      articles,
      hasArticles,
      currentPage,
      totalPages,
      categories,
      hasCategories,
      sortIcon,
      hasActiveFilters,

      // 方法
      getCategoryName,
      handlePageChange,
      toggleCategory,
      toggleTag,
      selectArchive,
      performSearch,
      toggleSortOrder,
      clearCategory,
      clearTag,
      clearSearch,
      clearAllFilters
    }
  }
}
</script>

<style scoped>
.article-list-view {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.page-banner {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  padding: 80px 20px;
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.page-subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
}

.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px 40px;
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 40px;
}

/* 侧边栏筛选 */
.sidebar-filters {
  position: sticky;
  top: 100px;
  height: fit-content;
}

.filter-group {
  background: var(--bg-card);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  border: 1px solid var(--border-color);
}

.filter-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
}

/* 分类列表 */
.category-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.category-list li:hover {
  background: var(--bg-hover);
  padding-left: 8px;
}

.category-list li.active {
  background: var(--primary-light);
  color: var(--primary-color);
  font-weight: 500;
  padding-left: 8px;
}

.category-name {
  flex: 1;
}

.category-count {
  color: var(--text-tertiary);
  font-size: 0.85rem;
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

.tag {
  padding: 6px 12px;
  background: var(--bg-tag);
  color: var(--text-secondary);
  border-radius: 20px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tag:hover {
  background: var(--bg-tag-hover);
  color: var(--text-primary);
}

.tag.active {
  background: var(--primary-color);
  color: white;
}

/* 归档列表 */
.archive-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.archive-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.archive-list li:hover {
  background: var(--bg-hover);
  padding-left: 8px;
}

.archive-list li.active {
  background: var(--primary-light);
  color: var(--primary-color);
  font-weight: 500;
  padding-left: 8px;
}

.archive-month {
  flex: 1;
}

.archive-count {
  color: var(--text-tertiary);
  font-size: 0.85rem;
  background: var(--bg-secondary);
  padding: 2px 8px;
  border-radius: 10px;
}

/* 主内容区 */
.main-content {
  grid-column: 2;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  background: var(--bg-card);
  padding: 20px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
}

.sort-options {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sort-select {
  padding: 10px 16px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 1rem;
  cursor: pointer;
  min-width: 120px;
}

.sort-order-btn {
  width: 40px;
  height: 40px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.sort-order-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-box input {
  width: 200px;
  padding: 10px 16px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.2s ease;
}

.search-box input:focus {
  outline: none;
  border-color: var(--primary-color);
  width: 250px;
}

.search-btn {
  width: 40px;
  height: 40px;
  border: 1px solid var(--primary-color);
  border-radius: 8px;
  background: var(--primary-color);
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.search-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-2px);
}

/* 筛选标签 */
.active-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 30px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.filters-label {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.filter-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--primary-light);
  color: var(--primary-color);
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
}

.remove-filter {
  background: none;
  border: none;
  color: var(--primary-color);
  cursor: pointer;
  padding: 2px;
  font-size: 0.8rem;
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

.remove-filter:hover {
  opacity: 1;
}

.clear-all-btn {
  margin-left: auto;
  padding: 6px 16px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.clear-all-btn:hover {
  border-color: var(--error-color);
  color: var(--error-color);
}

/* 状态样式 */
.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: var(--bg-card);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  margin-bottom: 30px;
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

.empty-state i {
  font-size: 4rem;
  color: var(--text-tertiary);
  margin-bottom: 20px;
}

.empty-state h3 {
  color: var(--text-primary);
  margin-bottom: 12px;
}

.empty-state p {
  color: var(--text-secondary);
  margin-bottom: 20px;
}

/* 文章列表 */
.articles-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 40px;
}

.article-item {
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.article-item:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

/* 分页 */
.pagination {
  margin-top: 40px;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .page-container {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .main-content {
    grid-column: 1;
  }

  .sidebar-filters {
    position: static;
  }

  .filter-group {
    margin-bottom: 20px;
  }
}

@media (max-width: 768px) {
  .page-banner {
    padding: 60px 20px;
  }

  .page-title {
    font-size: 2.2rem;
  }

  .page-container {
    padding: 0 16px 30px;
  }

  .content-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .sort-options {
    justify-content: space-between;
  }

  .search-box {
    width: 100%;
  }

  .search-box input {
    flex: 1;
  }

  .active-filters {
    flex-direction: column;
    align-items: flex-start;
  }

  .clear-all-btn {
    margin-left: 0;
    align-self: flex-end;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.8rem;
  }

  .page-subtitle {
    font-size: 1rem;
  }

  .filter-group {
    padding: 20px;
  }
}
</style>