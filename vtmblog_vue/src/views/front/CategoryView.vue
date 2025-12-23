<template>
  <div class="category-view">
    <!-- 分类头部 -->
    <div class="category-header" v-if="currentCategory">
      <div class="header-content">
        <h1 class="category-name">{{ currentCategory.name }}</h1>
        <p class="category-description">{{ currentCategory.description }}</p>
        <div class="category-meta">
          <span class="meta-item">
            <i class="fas fa-file-text"></i>
            {{ currentCategory.articleCount || 0 }} 篇文章
          </span>
          <span class="meta-item">
            <i class="fas fa-eye"></i>
            {{ formatNumber(totalViews) }} 阅读
          </span>
        </div>
      </div>
    </div>

    <div class="category-container">
      <!-- 分类列表（如果没有指定分类ID） -->
      <div v-if="!currentCategory" class="categories-grid">
        <div 
          v-for="category in categories" 
          :key="category.id"
          class="category-card"
          @click="goToCategory(category.id)"
        >
          <div class="card-icon">
            <i class="fas fa-folder"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">{{ category.name }}</h3>
            <p class="card-description">{{ category.description || '暂无描述' }}</p>
            <div class="card-meta">
              <span class="meta-item">
                {{ category.articleCount || 0 }} 篇文章
              </span>
            </div>
          </div>
          <div class="card-arrow">
            <i class="fas fa-chevron-right"></i>
          </div>
        </div>
      </div>

      <!-- 分类下的文章列表 -->
      <div v-else class="category-articles">
        <!-- 返回按钮 -->
        <div class="back-section">
          <button @click="goBack" class="back-btn">
            <i class="fas fa-arrow-left"></i>
            返回分类列表
          </button>
        </div>

        <!-- 文章列表 -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>正在加载文章...</p>
        </div>

        <div v-else-if="error" class="error-state">
          <i class="fas fa-alert"></i>
          <p>{{ error }}</p>
          <button @click="loadCategoryArticles" class="btn btn-outline">
            重新加载
          </button>
        </div>

        <div v-else-if="hasArticles" class="articles-list">
          <ArticleCard
            v-for="article in articles"
            :key="article.id"
            :article="article"
          />
        </div>

        <div v-else class="empty-state">
          <i class="fas fa-file-text"></i>
          <h3>暂无文章</h3>
          <p>该分类下暂时没有文章</p>
          <router-link to="/articles" class="btn btn-primary">
            浏览所有文章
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
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '../../store/articleStore'
import { useCategoryStore } from '../../store/categoryStore'
import { formatNumber } from '../../utils/formatters'
import ArticleCard from '../../components/article/ArticleCard.vue'
import Pagination from '../../components/common/Pagination.vue'

export default {
  name: 'CategoryView',
  props: {
    id: {
      type: [String, Number],
      default: null
    }
  },
  components: {
    ArticleCard,
    Pagination
  },
  setup(props) {
    const route = useRoute()
    const router = useRouter()
    const articleStore = useArticleStore()
    const categoryStore = useCategoryStore()

    // 计算属性
    const categories = computed(() => categoryStore.categories)
    const currentCategory = computed(() => {
      if (!props.id) return null
      return categoryStore.currentCategory || 
             categoryStore.categories.find(c => c.id == props.id)
    })

    const loading = computed(() => articleStore.loading)
    const error = computed(() => articleStore.error)
    const articles = computed(() => articleStore.articles)
    const hasArticles = computed(() => articleStore.hasArticles)
    const currentPage = computed(() => articleStore.currentPage)
    const totalPages = computed(() => articleStore.totalPages)

    // 模拟总阅读量
    const totalViews = computed(() => {
      if (!articles.value.length) return 0
      return articles.value.reduce((sum, article) => sum + (article.views || 0), 0)
    })

    // 加载数据
    const loadCategories = async () => {
      await categoryStore.fetchCategories()
    }

    const loadCategoryArticles = async () => {
      if (props.id) {
        await articleStore.fetchArticles({
          categoryId: props.id,
          page: currentPage.value
        })
      }
    }

    // 分页处理
    const handlePageChange = (page) => {
      articleStore.pagination.page = page
      loadCategoryArticles()
    }

    // 导航操作
    const goToCategory = (categoryId) => {
      router.push(`/categories/${categoryId}`)
    }

    const goBack = () => {
      router.push('/categories')
    }

    // 初始化
    onMounted(async () => {
      await loadCategories()
      
      if (props.id) {
        await categoryStore.fetchCategory(props.id)
        await loadCategoryArticles()
      }
    })

    // 监听ID变化
    watch(() => props.id, async (newId) => {
      if (newId) {
        await categoryStore.fetchCategory(newId)
        await loadCategoryArticles()
      } else {
        categoryStore.clearCurrentCategory()
        articleStore.clearCurrentArticle()
      }
    })

    return {
      // 计算属性
      categories,
      currentCategory,
      loading,
      error,
      articles,
      hasArticles,
      currentPage,
      totalPages,
      totalViews,

      // 工具函数
      formatNumber,

      // 方法
      handlePageChange,
      goToCategory,
      goBack
    }
  }
}
</script>

<style scoped>
.category-view {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.category-header {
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

.category-name {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 20px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.category-description {
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 30px;
  line-height: 1.6;
}

.category-meta {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
  opacity: 0.9;
}

.meta-item i {
  font-size: 1.2rem;
}

.category-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px 40px;
}

/* 分类网格 */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.category-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-xl);
  border-color: var(--primary-color);
}

.card-icon {
  width: 60px;
  height: 60px;
  background: var(--primary-light);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-icon i {
  font-size: 2rem;
  color: var(--primary-color);
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.card-description {
  color: var(--text-secondary);
  font-size: 0.95rem;
  line-height: 1.5;
  margin: 0 0 12px 0;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.meta-item {
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

.card-arrow {
  color: var(--text-tertiary);
  font-size: 1.2rem;
  transition: transform 0.2s ease;
}

.category-card:hover .card-arrow {
  transform: translateX(4px);
  color: var(--primary-color);
}

/* 分类文章 */
.category-articles {
  max-width: 800px;
  margin: 0 auto;
}

.back-section {
  margin-bottom: 30px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.back-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
  transform: translateX(-4px);
}

/* 状态样式 */
.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: var(--bg-card);
  border-radius: 16px;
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
.articles-list {
  display: flex;
  flex-direction: column;
  gap: 30px;
  margin-bottom: 40px;
}

/* 分页 */
.pagination {
  margin-top: 40px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .category-header {
    padding: 60px 20px;
  }

  .category-name {
    font-size: 2.2rem;
  }

  .category-description {
    font-size: 1.1rem;
  }

  .category-container {
    padding: 0 16px 30px;
  }

  .categories-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .category-card {
    padding: 20px;
    gap: 16px;
  }

  .card-icon {
    width: 50px;
    height: 50px;
  }

  .card-icon i {
    font-size: 1.8rem;
  }

  .card-title {
    font-size: 1.2rem;
  }
}

@media (max-width: 480px) {
  .category-name {
    font-size: 1.8rem;
  }

  .category-meta {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }

  .category-card {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }

  .card-meta {
    justify-content: center;
  }

  .card-arrow {
    display: none;
  }
}
</style>