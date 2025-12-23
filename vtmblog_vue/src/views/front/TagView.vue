<template>
  <div class="tag-view">
    <!-- 标签头部 -->
    <div class="tag-header" v-if="tagName">
      <div class="header-content">
        <div class="tag-icon">
          <i class="fas fa-tag"></i>
        </div>
        <h1 class="tag-name">#{{ tagName }}</h1>
        <p class="tag-description">浏览所有带有该标签的文章</p>
        <div class="tag-meta">
          <span class="meta-item">
            <i class="fas fa-file-text"></i>
            {{ articleCount }} 篇文章
          </span>
          <span class="meta-item">
            <i class="fas fa-eye"></i>
            {{ formatNumber(totalViews) }} 阅读
          </span>
        </div>
      </div>
    </div>

    <div class="tag-container">
      <!-- 标签云（如果没有指定标签） -->
      <div v-if="!tagName" class="tags-cloud-section">
        <h2 class="section-title">标签云</h2>
        <p class="section-description">点击标签查看相关文章</p>
        
        <div class="tags-cloud">
          <span
            v-for="tag in allTags"
            :key="tag.name"
            class="tag-item"
            :style="getTagStyle(tag)"
            @click="goToTag(tag.name)"
          >
            #{{ tag.name }}
            <span class="tag-count">({{ tag.count }})</span>
          </span>
        </div>

        <div class="tags-stats">
          <div class="stat-item">
            <h3>{{ totalTags }}</h3>
            <p>标签总数</p>
          </div>
          <div class="stat-item">
            <h3>{{ totalArticles }}</h3>
            <p>文章总数</p>
          </div>
          <div class="stat-item">
            <h3>{{ avgTagsPerArticle }}</h3>
            <p>平均每篇文章标签数</p>
          </div>
        </div>
      </div>

      <!-- 标签下的文章列表 -->
      <div v-else class="tag-articles">
        <!-- 返回按钮 -->
        <div class="back-section">
          <button @click="goBack" class="back-btn">
            <i class="fas fa-arrow-left"></i>
            返回标签云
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
          <button @click="loadTagArticles" class="btn btn-outline">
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
          <p>该标签下暂时没有文章</p>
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
import { formatNumber } from '../../utils/formatters'
import ArticleCard from '../../components/article/ArticleCard.vue'
import Pagination from '../../components/common/Pagination.vue'

export default {
  name: 'TagView',
  props: {
    tag: {
      type: String,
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

    // 响应式数据
    const allTags = ref([])
    const articleCount = ref(0)

    // 计算属性
    const tagName = computed(() => props.tag || route.params.tag)
    const loading = computed(() => articleStore.loading)
    const error = computed(() => articleStore.error)
    const articles = computed(() => articleStore.articles)
    const hasArticles = computed(() => articleStore.hasArticles)
    const currentPage = computed(() => articleStore.currentPage)
    const totalPages = computed(() => articleStore.totalPages)

    const totalViews = computed(() => {
      if (!articles.value.length) return 0
      return articles.value.reduce((sum, article) => sum + (article.views || 0), 0)
    })

    // 标签统计
    const totalTags = computed(() => allTags.value.length)
    const totalArticles = computed(() => {
      return allTags.value.reduce((sum, tag) => sum + tag.count, 0)
    })
    const avgTagsPerArticle = computed(() => {
      return totalTags.value ? (totalArticles.value / totalTags.value).toFixed(1) : 0
    })

    // 获取标签样式
    const getTagStyle = (tag) => {
      // 根据标签使用次数设置不同大小
      const sizes = {
        1: { fontSize: '0.85rem', padding: '6px 12px', opacity: 0.6 },
        5: { fontSize: '0.9rem', padding: '8px 16px', opacity: 0.7 },
        10: { fontSize: '1rem', padding: '10px 20px', opacity: 0.8 },
        20: { fontSize: '1.1rem', padding: '12px 24px', opacity: 0.9 },
        50: { fontSize: '1.2rem', padding: '14px 28px', opacity: 1 }
      }

      let sizeKey = 1
      if (tag.count >= 50) sizeKey = 50
      else if (tag.count >= 20) sizeKey = 20
      else if (tag.count >= 10) sizeKey = 10
      else if (tag.count >= 5) sizeKey = 5

      return {
        fontSize: sizes[sizeKey].fontSize,
        padding: sizes[sizeKey].padding,
        opacity: sizes[sizeKey].opacity
      }
    }

    // 加载数据
    const loadTagArticles = async () => {
      if (tagName.value) {
        await articleStore.fetchArticles({
          tag: tagName.value,
          page: currentPage.value
        })
        articleCount.value = articleStore.pagination.total
      }
    }

    const loadAllTags = async () => {
      // 模拟从API获取标签数据
      allTags.value = [
        { name: 'JavaScript', count: 45 },
        { name: 'Vue', count: 32 },
        { name: 'React', count: 28 },
        { name: 'CSS', count: 25 },
        { name: 'Node.js', count: 22 },
        { name: 'Web开发', count: 20 },
        { name: '前端框架', count: 18 },
        { name: 'TypeScript', count: 15 },
        { name: '算法', count: 12 },
        { name: '数据结构', count: 10 },
        { name: '数据库', count: 8 },
        { name: 'API设计', count: 6 },
        { name: '性能优化', count: 5 },
        { name: '移动端', count: 4 },
        { name: '云计算', count: 3 }
      ]
    }

    // 分页处理
    const handlePageChange = (page) => {
      articleStore.pagination.page = page
      loadTagArticles()
    }

    // 导航操作
    const goToTag = (tag) => {
      router.push(`/tags/${tag}`)
    }

    const goBack = () => {
      router.push('/tags')
    }

    // 初始化
    onMounted(async () => {
      await loadAllTags()
      
      if (tagName.value) {
        await loadTagArticles()
      }
    })

    // 监听标签变化
    watch(() => tagName.value, async (newTag) => {
      if (newTag) {
        await loadTagArticles()
      } else {
        articleStore.clearCurrentArticle()
      }
    })

    return {
      // 状态
      allTags,
      articleCount,

      // 计算属性
      tagName,
      loading,
      error,
      articles,
      hasArticles,
      currentPage,
      totalPages,
      totalViews,
      totalTags,
      totalArticles,
      avgTagsPerArticle,

      // 工具函数
      formatNumber,

      // 方法
      getTagStyle,
      handlePageChange,
      goToTag,
      goBack
    }
  }
}
</script>

<style scoped>
.tag-view {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.tag-header {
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

.tag-icon {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
}

.tag-icon i {
  font-size: 2.5rem;
}

.tag-name {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.tag-description {
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 30px;
  line-height: 1.6;
}

.tag-meta {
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

.tag-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px 40px;
}

/* 标签云 */
.tags-cloud-section {
  text-align: center;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.section-description {
  font-size: 1.2rem;
  color: var(--text-secondary);
  margin-bottom: 40px;
}

.tags-cloud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
  margin-bottom: 60px;
}

.tag-item {
  background: var(--primary-color);
  color: white;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.tag-item:hover {
  transform: translateY(-4px) scale(1.05);
  box-shadow: var(--shadow-lg);
}

.tag-count {
  font-size: 0.8em;
  opacity: 0.9;
}

/* 标签统计 */
.tags-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
  max-width: 800px;
  margin: 0 auto;
}

.stat-item {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 30px 20px;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-color);
}

.stat-item h3 {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 12px;
}

.stat-item p {
  color: var(--text-secondary);
  font-size: 1rem;
  margin: 0;
}

/* 标签文章 */
.tag-articles {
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
  .tag-header {
    padding: 60px 20px;
  }

  .tag-name {
    font-size: 2.2rem;
  }

  .tag-description {
    font-size: 1.1rem;
  }

  .tag-container {
    padding: 0 16px 30px;
  }

  .section-title {
    font-size: 2rem;
  }

  .tags-cloud {
    gap: 12px;
  }

  .tags-stats {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .stat-item {
    padding: 24px 16px;
  }

  .stat-item h3 {
    font-size: 2rem;
  }
}

@media (max-width: 480px) {
  .tag-name {
    font-size: 1.8rem;
  }

  .tag-meta {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }

  .tags-cloud {
    gap: 10px;
  }

  .tag-item {
    flex-direction: column;
    gap: 2px;
    text-align: center;
  }

  .tag-count {
    font-size: 0.7rem;
  }
}
</style>