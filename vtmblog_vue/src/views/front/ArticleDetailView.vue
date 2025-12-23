<template>
  <div class="article-detail-view">
    <!-- 加载状态 -->
    <div v-if="loadingDetail" class="loading-container">
      <div class="spinner"></div>
      <p>正在加载文章...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <p>{{ error }}</p>
      <router-link to="/articles" class="btn btn-outline">
        返回文章列表
      </router-link>
    </div>
    
    <!-- 文章内容 -->
    <div v-else-if="article" class="article-container">
      <!-- 文章头部 -->
      <header class="article-header">
        <!-- 文章分类 -->
        <div class="article-category" v-if="article.category">
          <router-link 
            :to="`/categories/${article.category.id}`"
            class="category-badge"
          >
            {{ article.category.name }}
          </router-link>
        </div>
        
        <!-- 文章标题 -->
        <h1 class="article-title">{{ article.title }}</h1>
        
        <!-- 文章元数据 -->
        <div class="article-meta">
          <!-- 作者信息 -->
          <div class="meta-item author-info">
            <img 
              :src="article.author?.avatar || '/images/default-avatar.png'" 
              :alt="article.author?.username"
              class="author-avatar"
            />
            <div class="author-details">
              <span class="author-name">{{ article.author?.username || '博主' }}</span>
              <span class="publish-date">{{ formatDate(article.createdAt) }}</span>
            </div>
          </div>
          
          <!-- 统计数据 -->
          <div class="meta-item stats">
            <div class="stat">
              <i class="fas fa-eye"></i>
              <span>{{ formatNumber(article.views || 0) }} 阅读</span>
            </div>
            <div class="stat">
              <i class="fas fa-comment"></i>
              <span>{{ formatNumber(article.commentCount || 0) }} 评论</span>
            </div>
            <div class="stat">
              <i class="fas fa-heart"></i>
              <span>{{ formatNumber(article.likes || 0) }} 喜欢</span>
            </div>
            <div class="stat">
              <i class="fas fa-clock"></i>
              <span>{{ formatReadTime(article.content) }} 阅读</span>
            </div>
          </div>
        </div>
        
        <!-- 文章标签 -->
        <div class="article-tags" v-if="article.tags && article.tags.length > 0">
          <router-link
            v-for="tag in article.tags"
            :key="tag"
            :to="`/tags/${tag}`"
            class="tag"
          >
            #{{ tag }}
          </router-link>
        </div>
      </header>
      
      <!-- 文章封面 -->
      <div class="article-cover" v-if="article.coverImage">
        <img :src="article.coverImage" :alt="article.title" />
      </div>
      
      <!-- 文章内容 -->
      <article class="article-content">
        <div class="content-body" v-html="article.content"></div>
        
        <!-- 文章操作 -->
        <div class="article-actions">
          <button 
            class="action-btn like-btn" 
            :class="{ 'liked': article.liked }"
            @click="toggleLike"
          >
            <i class="fas fa-heart"></i>
            <span>{{ article.likes || 0 }}</span>
          </button>
          
          <button class="action-btn share-btn" @click="shareArticle">
            <i class="fas fa-share"></i>
            <span>分享</span>
          </button>
          
          <router-link 
            v-if="isAuthor"
            :to="`/admin/articles/edit/${article.id}`"
            class="action-btn edit-btn"
          >
            <i class="fas fa-edit"></i>
            <span>编辑</span>
          </router-link>
        </div>
      </article>
      
      <!-- 文章底部信息 -->
      <footer class="article-footer">
        <!-- 版权声明 -->
        <div class="copyright">
          <p>本文为原创文章，转载请注明出处</p>
        </div>
        
        <!-- 相关文章 -->
        <div class="related-articles" v-if="relatedArticles.length > 0">
          <h3 class="section-title">相关文章</h3>
          <div class="related-grid">
            <ArticleCard
              v-for="related in relatedArticles"
              :key="related.id"
              :article="related"
              :show-read-time="false"
              class="related-card"
            />
          </div>
        </div>
      </footer>
      
      <!-- 评论区域 -->
      <section class="comments-section">
        <div class="section-header">
          <h2 class="section-title">
            评论
            <span class="comment-count">({{ commentCount }})</span>
          </h2>
        </div>
        
        <!-- 评论表单 -->
        <CommentForm
          :article-id="article.id"
          @comment-submitted="handleCommentSubmitted"
          class="comment-form"
        />
        
        <!-- 评论加载状态 -->
        <div v-if="loadingComments" class="loading-comments">
          <div class="spinner small"></div>
          <p>正在加载评论...</p>
        </div>
        
        <!-- 评论列表 -->
        <CommentList
          v-else-if="hasComments"
          :comments="comments"
          :article-id="article.id"
          @reply="handleReply"
          class="comment-list"
        />
        
        <!-- 空评论状态 -->
        <div v-else class="empty-comments">
          <p>还没有评论，快来抢沙发吧！</p>
        </div>
      </section>
    </div>
    
    <!-- 文章不存在 -->
    <div v-else class="not-found">
      <h2>文章不存在</h2>
      <p>抱歉，您要访问的文章可能已被删除或不存在。</p>
      <router-link to="/articles" class="btn btn-primary">
        返回文章列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../../store/authStore'
import { useArticleStore } from '../../store/articleStore'
import { useCommentStore } from '../../store/commentStore'
import { useUIStore } from '../../store/uiStore'
import { formatDate, formatNumber, formatReadTime } from '../../utils/formatters'
import ArticleCard from '../../components/article/ArticleCard.vue'
import CommentForm from '../../components/comment/CommentForm.vue'
import CommentList from '../../components/comment/CommentList.vue'

export default {
  name: 'ArticleDetailView',
  components: {
    ArticleCard,
    CommentForm,
    CommentList
  },
  props: {
    id: {
      type: [String, Number],
      required: true
    }
  },
  setup(props) {
    const route = useRoute()
    const authStore = useAuthStore()
    const articleStore = useArticleStore()
    const commentStore = useCommentStore()
    const uiStore = useUIStore()
    
    // 响应式数据
    const relatedArticles = ref([])
    
    // 计算属性
    const article = computed(() => articleStore.currentArticle)
    const loadingDetail = computed(() => articleStore.loadingDetail)
    const error = computed(() => articleStore.error)
    const comments = computed(() => commentStore.comments)
    const loadingComments = computed(() => commentStore.loading)
    const hasComments = computed(() => commentStore.hasComments)
    const commentCount = computed(() => commentStore.commentCount)
    const isAuthor = computed(() => {
      if (!authStore.user || !article.value?.author) return false
      return authStore.user.id === article.value.author.id
    })
    
    // 加载文章详情
    const loadArticle = async () => {
      const articleId = props.id || route.params.id
      if (!articleId) return
      
      await articleStore.fetchArticle(articleId)
      
      // 加载相关文章
      await loadRelatedArticles(articleId)
    }
    
    // 加载评论
    const loadComments = async () => {
      const articleId = props.id || route.params.id
      if (!articleId) return
      
      await commentStore.fetchComments(articleId)
    }
    
    // 加载相关文章
    const loadRelatedArticles = async (articleId) => {
      try {
        // 这里可以调用API获取相关文章
        // 暂时模拟数据
        relatedArticles.value = [
          {
            id: 1,
            title: '相关文章示例1',
            excerpt: '这是相关文章的摘要内容',
            views: 100,
            commentCount: 10,
            createdAt: new Date(),
            author: { username: '博主' },
            category: { id: 1, name: '技术' },
            tags: ['Vue', 'JavaScript']
          },
          {
            id: 2,
            title: '相关文章示例2',
            excerpt: '这是相关文章的摘要内容',
            views: 200,
            commentCount: 20,
            createdAt: new Date(),
            author: { username: '博主' },
            category: { id: 2, name: '生活' },
            tags: ['生活', '思考']
          }
        ]
      } catch (error) {
        console.error('加载相关文章失败:', error)
      }
    }
    
    // 点赞文章
    const toggleLike = async () => {
      if (!authStore.isLoggedIn) {
        uiStore.showInfo('请先登录后再点赞')
        return
      }
      
      try {
        await articleStore.toggleLike(article.value.id)
      } catch (error) {
        console.error('点赞失败:', error)
      }
    }
    
    // 分享文章
    const shareArticle = async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: article.value.title,
            text: article.value.excerpt || '分享一篇文章',
            url: window.location.href
          })
        } catch (error) {
          if (error.name !== 'AbortError') {
            console.error('分享失败:', error)
          }
        }
      } else {
        // 复制链接到剪贴板
        try {
          await navigator.clipboard.writeText(window.location.href)
          uiStore.showSuccess('链接已复制到剪贴板')
        } catch (error) {
          console.error('复制失败:', error)
          uiStore.showError('复制失败')
        }
      }
    }
    
    // 处理评论提交
    const handleCommentSubmitted = async () => {
      await loadComments()
    }
    
    // 处理回复
    const handleReply = async (parentId, content) => {
      try {
        const result = await commentStore.replyComment(parentId, {
          content,
          articleId: article.value.id
        })
        
        if (result.success) {
          uiStore.showSuccess('回复成功')
        }
      } catch (error) {
        console.error('回复失败:', error)
      }
    }
    
    // 初始化
    onMounted(async () => {
      await Promise.all([
        loadArticle(),
        loadComments()
      ])
    })
    
    // 监听ID变化
    watch(() => props.id, () => {
      loadArticle()
      loadComments()
    })
    
    // 监听路由参数变化
    watch(() => route.params.id, (newId) => {
      if (newId) {
        loadArticle()
        loadComments()
      }
    })
    
    return {
      // 状态
      relatedArticles,
      
      // 计算属性
      article,
      loadingDetail,
      error,
      comments,
      loadingComments,
      hasComments,
      commentCount,
      isAuthor,
      
      // 工具函数
      formatDate,
      formatNumber,
      formatReadTime,
      
      // 方法
      toggleLike,
      shareArticle,
      handleCommentSubmitted,
      handleReply
    }
  }
}
</script>

<style scoped>
.article-detail-view {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

/* 加载和错误状态 */
.loading-container,
.error-container,
.not-found {
  text-align: center;
  padding: 100px 20px;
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

.spinner.small {
  width: 24px;
  height: 24px;
  border-width: 2px;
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

.not-found h2 {
  font-size: 2rem;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.not-found p {
  color: var(--text-secondary);
  margin-bottom: 30px;
}

/* 文章容器 */
.article-container {
  background: var(--bg-card);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-color);
}

/* 文章头部 */
.article-header {
  padding: 40px 40px 0;
}

.article-category {
  margin-bottom: 20px;
}

.category-badge {
  display: inline-block;
  padding: 8px 20px;
  background: var(--primary-light);
  color: var(--primary-color);
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}

.category-badge:hover {
  background: var(--primary-color);
  color: white;
}

.article-title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text-primary);
  margin: 0 0 24px 0;
}

.article-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-light);
}

.meta-item.author-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.author-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-light);
}

.author-details {
  display: flex;
  flex-direction: column;
}

.author-name {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 1.1rem;
}

.publish-date {
  color: var(--text-tertiary);
  font-size: 0.9rem;
  margin-top: 4px;
}

.meta-item.stats {
  display: flex;
  gap: 24px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

.stat i {
  font-size: 1rem;
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 30px;
}

.tag {
  padding: 6px 14px;
  background: var(--bg-tag);
  color: var(--text-secondary);
  border-radius: 20px;
  font-size: 0.85rem;
  text-decoration: none;
  transition: all 0.2s ease;
}

.tag:hover {
  background: var(--primary-color);
  color: white;
  transform: translateY(-2px);
}

/* 文章封面 */
.article-cover {
  margin: 0 40px 40px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}

.article-cover img {
  width: 100%;
  height: 400px;
  object-fit: cover;
  display: block;
}

/* 文章内容 */
.article-content {
  padding: 0 40px 40px;
}

.content-body {
  font-size: 1.1rem;
  line-height: 1.8;
  color: var(--text-primary);
}

.content-body :deep(h1),
.content-body :deep(h2),
.content-body :deep(h3),
.content-body :deep(h4) {
  margin-top: 2em;
  margin-bottom: 0.8em;
  color: var(--text-primary);
  font-weight: 600;
}

.content-body :deep(h1) {
  font-size: 2em;
  border-bottom: 2px solid var(--border-color);
  padding-bottom: 0.3em;
}

.content-body :deep(h2) {
  font-size: 1.5em;
}

.content-body :deep(h3) {
  font-size: 1.25em;
}

.content-body :deep(h4) {
  font-size: 1.1em;
}

.content-body :deep(p) {
  margin-bottom: 1.5em;
}

.content-body :deep(blockquote) {
  margin: 2em 0;
  padding: 1em 2em;
  background: var(--bg-secondary);
  border-left: 4px solid var(--primary-color);
  border-radius: 4px;
  color: var(--text-secondary);
  font-style: italic;
}

.content-body :deep(ul),
.content-body :deep(ol) {
  margin-bottom: 1.5em;
  padding-left: 2em;
}

.content-body :deep(li) {
  margin-bottom: 0.5em;
}

.content-body :deep(code) {
  padding: 2px 6px;
  background: var(--bg-code);
  color: var(--code-color);
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9em;
}

.content-body :deep(pre) {
  margin: 2em 0;
  padding: 1.5em;
  background: var(--bg-code);
  border-radius: 8px;
  overflow-x: auto;
  border: 1px solid var(--border-color);
}

.content-body :deep(pre code) {
  padding: 0;
  background: none;
  font-size: 0.95em;
  line-height: 1.5;
}

.content-body :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 2em auto;
  display: block;
  box-shadow: var(--shadow-md);
}

.content-body :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 2em 0;
}

.content-body :deep(th),
.content-body :deep(td) {
  padding: 12px;
  border: 1px solid var(--border-color);
  text-align: left;
}

.content-body :deep(th) {
  background: var(--bg-secondary);
  font-weight: 600;
}

.content-body :deep(a) {
  color: var(--primary-color);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: all 0.2s ease;
}

.content-body :deep(a:hover) {
  border-bottom-color: var(--primary-color);
}

/* 文章操作 */
.article-actions {
  display: flex;
  gap: 16px;
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid var(--border-light);
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.2s ease;
  text-decoration: none;
}

.action-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.action-btn.liked {
  border-color: var(--red-color);
  color: var(--red-color);
  background: var(--red-light);
}

/* 文章底部 */
.article-footer {
  padding: 0 40px 40px;
}

.copyright {
  text-align: center;
  padding: 20px;
  background: var(--bg-secondary);
  border-radius: 8px;
  color: var(--text-tertiary);
  font-size: 0.9rem;
  margin-bottom: 40px;
}

.related-articles {
  margin-bottom: 40px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 24px 0;
}

.section-title .comment-count {
  color: var(--text-tertiary);
  font-weight: normal;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.related-card {
  grid-column: span 1;
}

/* 评论区域 */
.comments-section {
  padding: 40px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.comment-form {
  margin-bottom: 40px;
}

.loading-comments {
  text-align: center;
  padding: 40px;
  color: var(--text-tertiary);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.empty-comments {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-tertiary);
  background: var(--bg-card);
  border-radius: 12px;
  border: 1px dashed var(--border-color);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .article-detail-view {
    padding: 10px;
  }
  
  .article-header {
    padding: 24px 24px 0;
  }
  
  .article-title {
    font-size: 1.8rem;
  }
  
  .article-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
  
  .meta-item.stats {
    width: 100%;
    justify-content: space-between;
    flex-wrap: wrap;
  }
  
  .article-cover {
    margin: 0 0 24px;
    border-radius: 0;
  }
  
  .article-cover img {
    height: 250px;
  }
  
  .article-content {
    padding: 0 24px 24px;
  }
  
  .content-body {
    font-size: 1rem;
    line-height: 1.7;
  }
  
  .article-actions {
    flex-wrap: wrap;
  }
  
  .article-footer {
    padding: 0 24px 24px;
  }
  
  .related-grid {
    grid-template-columns: 1fr;
  }
  
  .comments-section {
    padding: 24px;
  }
}

@media (max-width: 480px) {
  .article-title {
    font-size: 1.5rem;
  }
  
  .article-meta.stats {
    gap: 16px;
  }
  
  .stat {
    flex: 1;
    justify-content: center;
  }
  
  .article-actions {
    flex-direction: column;
  }
  
  .action-btn {
    justify-content: center;
  }
}
</style>