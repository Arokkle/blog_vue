<template>
  <article class="article-card">
    <!-- 文章图片 -->
    <router-link v-if="article.coverImage" :to="`/articles/${article.id}`" class="article-image">
      <img :src="article.coverImage" :alt="article.title" />
    </router-link>

    <div class="article-content">
      <!-- 文章分类 -->
      <div class="article-category">
        <router-link 
          v-if="article.category"
          :to="`/categories/${article.category.id}`"
          class="category-tag"
        >
          {{ article.category.name }}
        </router-link>
      </div>
      
      <!-- 文章标题 -->
      <h2 class="article-title">
        <router-link :to="`/articles/${article.id}`">
          {{ article.title }}
        </router-link>
      </h2>
      
      <!-- 文章摘要 -->
      <p class="article-excerpt">
        {{ article.excerpt || truncateText(stripHtml(article.content || ''), 150) }}
      </p>
      
      <!-- 文章元数据 -->
      <div class="article-meta">
        <!-- 作者 -->
        <div class="meta-item">
          <i class="fas fa-user"></i>
          <span>{{ article.author?.username || '博主' }}</span>
        </div>
        
        <!-- 发布时间 -->
        <div class="meta-item">
          <i class="fas fa-calendar"></i>
          <span>{{ formatDate(article.createdAt) }}</span>
        </div>
        
        <!-- 阅读量 -->
        <div class="meta-item">
          <i class="fas fa-eye"></i>
          <span>{{ formatNumber(article.views || 0) }}</span>
        </div>
        
        <!-- 评论数 -->
        <div class="meta-item">
          <i class="fas fa-comment"></i>
          <span>{{ formatNumber(article.commentCount || 0) }}</span>
        </div>
        
        <!-- 阅读时间 -->
        <div class="meta-item" v-if="showReadTime">
          <i class="fas fa-clock"></i>
          <span>{{ formatReadTime(article.content) }}</span>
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
      
      <!-- 操作按钮 -->
      <div class="article-actions" v-if="showActions">
        <button 
          class="btn-like" 
          :class="{ 'liked': article.liked }"
          @click="toggleLike"
        >
          <i class="fas fa-heart"></i>
          <span>{{ article.likes || 0 }}</span>
        </button>
        
        <button class="btn-share" @click="shareArticle">
          <i class="fas fa-share"></i>
        </button>
        
        <router-link 
          v-if="isAuthor"
          :to="`/admin/articles/edit/${article.id}`"
          class="btn-edit"
        >
          <i class="fas fa-edit"></i>
        </router-link>
      </div>
    </div>
  </article>
</template>

<script>
import { computed } from 'vue'
import { useAuthStore } from '../../store/authStore'
import { useArticleStore } from '../../store/articleStore'
import { 
  formatDate, 
  formatNumber, 
  formatReadTime, 
  truncateText, 
  stripHtml 
} from '../../utils/formatters'

export default {
  name: 'ArticleCard',
  props: {
    article: {
      type: Object,
      required: true
    },
    showReadTime: {
      type: Boolean,
      default: true
    },
    showActions: {
      type: Boolean,
      default: true
    }
  },
  setup(props) {
    const authStore = useAuthStore()
    const articleStore = useArticleStore()
    
    // 计算属性
    const isAuthor = computed(() => {
      if (!authStore.user || !props.article.author) return false
      return authStore.user.id === props.article.author.id
    })
    
    // 点赞文章
    const toggleLike = async () => {
      if (!authStore.isLoggedIn) {
        // 显示登录提示
        return
      }
      
      try {
        await articleStore.toggleLike(props.article.id)
      } catch (error) {
        console.error('点赞失败:', error)
      }
    }
    
    // 分享文章
    const shareArticle = () => {
      if (navigator.share) {
        navigator.share({
          title: props.article.title,
          text: props.article.excerpt,
          url: `${window.location.origin}/articles/${props.article.id}`
        }).catch(console.error)
      } else {
        // 复制链接到剪贴板
        const url = `${window.location.origin}/articles/${props.article.id}`
        navigator.clipboard.writeText(url)
          .then(() => {
            // 显示复制成功提示
          })
          .catch(console.error)
      }
    }
    
    return {
      // 工具函数
      formatDate,
      formatNumber,
      formatReadTime,
      truncateText,
      stripHtml,
      
      // 计算属性
      isAuthor,
      
      // 方法
      toggleLike,
      shareArticle
    }
  }
}
</script>

<style scoped>
.article-card {
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
  border: 1px solid var(--border-color);
}

.article-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-light);
}

.article-image {
  display: block;
  height: 200px;
  overflow: hidden;
}

.article-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.article-card:hover .article-image img {
  transform: scale(1.05);
}

.article-content {
  padding: 24px;
}

.article-category {
  margin-bottom: 12px;
}

.category-tag {
  display: inline-block;
  padding: 4px 12px;
  background: var(--primary-light);
  color: var(--primary-color);
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}

.category-tag:hover {
  background: var(--primary-color);
  color: white;
}

.article-title {
  margin: 0 0 16px 0;
  font-size: 1.5rem;
  line-height: 1.3;
}

.article-title a {
  color: var(--text-primary);
  text-decoration: none;
  transition: color 0.2s ease;
}

.article-title a:hover {
  color: var(--primary-color);
}

.article-excerpt {
  margin: 0 0 20px 0;
  color: var(--text-secondary);
  line-height: 1.6;
  font-size: 0.95rem;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
  color: var(--text-tertiary);
  font-size: 0.85rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.meta-item i {
  font-size: 0.9rem;
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.tag {
  padding: 4px 10px;
  background: var(--bg-tag);
  color: var(--text-secondary);
  border-radius: 4px;
  font-size: 0.8rem;
  text-decoration: none;
  transition: all 0.2s ease;
}

.tag:hover {
  background: var(--bg-tag-hover);
  color: var(--text-primary);
}

.article-actions {
  display: flex;
  gap: 12px;
  border-top: 1px solid var(--border-light);
  padding-top: 20px;
}

.btn-like,
.btn-share,
.btn-edit {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
}

.btn-like:hover,
.btn-share:hover,
.btn-edit:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.btn-like.liked {
  border-color: var(--red-color);
  color: var(--red-color);
  background: var(--red-light);
}

@media (max-width: 768px) {
  .article-content {
    padding: 16px;
  }
  
  .article-title {
    font-size: 1.3rem;
  }
  
  .article-meta {
    gap: 12px;
  }
  
  .article-actions {
    padding-top: 16px;
  }
}
</style>