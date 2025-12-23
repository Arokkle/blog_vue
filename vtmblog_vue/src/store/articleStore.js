import { defineStore } from 'pinia'
import { articleAPI } from '../api'

export const useArticleStore = defineStore('article', {
  state: () => ({
    // 前台文章列表
    articles: [],
    currentArticle: null,
    featuredArticles: [],
    popularArticles: [],
    
    // 后台文章列表
    adminArticles: [],
    
    // 分页信息
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      pages: 1
    },
    
    // 加载状态
    loading: false,
    loadingDetail: false,
    loadingAdmin: false,
    
    // 错误信息
    error: null,
    
    // 筛选条件
    filters: {
      categoryId: null,
      tag: null,
      keyword: '',
      status: 'published',
      sortBy: 'createdAt',
      order: 'desc'
    }
  }),

  getters: {
    // 是否有文章
    hasArticles: (state) => state.articles.length > 0,
    
    // 是否有推荐文章
    hasFeaturedArticles: (state) => state.featuredArticles.length > 0,
    
    // 是否有热门文章
    hasPopularArticles: (state) => state.popularArticles.length > 0,
    
    // 是否正在加载
    isLoading: (state) => state.loading,
    
    // 获取当前页码
    currentPage: (state) => state.pagination.page,
    
    // 获取总页数
    totalPages: (state) => state.pagination.pages,
    
    // 获取筛选条件
    currentFilters: (state) => state.filters
  },

  actions: {
    // 获取文章列表（前台）
    async fetchArticles(params = {}) {
      this.loading = true
      this.error = null
      
      try {
        const response = await articleAPI.getArticles({
          ...this.filters,
          page: params.page || this.pagination.page,
          limit: params.limit || this.pagination.limit,
          ...params
        })
        
        if (response.success) {
          this.articles = response.data.articles || response.data
          this.pagination = {
            page: response.data.page || this.pagination.page,
            limit: response.data.limit || this.pagination.limit,
            total: response.data.total || 0,
            pages: response.data.pages || 1
          }
        } else {
          throw new Error(response.message || '获取文章列表失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('获取文章列表失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取文章详情
    async fetchArticle(id) {
      this.loadingDetail = true
      this.error = null
      
      try {
        const response = await articleAPI.getArticle(id)
        
        if (response.success) {
          this.currentArticle = response.data
        } else {
          throw new Error(response.message || '获取文章详情失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('获取文章详情失败:', error)
      } finally {
        this.loadingDetail = false
      }
    },

    // 获取推荐文章
    async fetchFeaturedArticles(limit = 3) {
      try {
        const response = await articleAPI.getArticles({
          limit,
          featured: true,
          sortBy: 'createdAt',
          order: 'desc'
        })
        
        if (response.success) {
          this.featuredArticles = response.data.articles || response.data
        }
      } catch (error) {
        console.error('获取推荐文章失败:', error)
      }
    },

    // 获取热门文章
    async fetchPopularArticles(limit = 5) {
      try {
        const response = await articleAPI.getArticles({
          limit,
          sortBy: 'views',
          order: 'desc'
        })
        
        if (response.success) {
          this.popularArticles = response.data.articles || response.data
        }
      } catch (error) {
        console.error('获取热门文章失败:', error)
      }
    },

    // 获取博主文章列表（后台）
    async fetchAdminArticles(params = {}) {
      this.loadingAdmin = true
      this.error = null
      
      try {
        const response = await articleAPI.getMyArticles(params)
        
        if (response.success) {
          this.adminArticles = response.data.articles || response.data
          this.pagination = {
            page: response.data.page || this.pagination.page,
            limit: response.data.limit || this.pagination.limit,
            total: response.data.total || 0,
            pages: response.data.pages || 1
          }
        } else {
          throw new Error(response.message || '获取文章列表失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('获取文章列表失败:', error)
      } finally {
        this.loadingAdmin = false
      }
    },

    // 创建文章
    async createArticle(articleData) {
      this.loading = true
      this.error = null
      
      try {
        const response = await articleAPI.createArticle(articleData)
        
        if (response.success) {
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '创建文章失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 更新文章
    async updateArticle(id, articleData) {
      this.loading = true
      this.error = null
      
      try {
        const response = await articleAPI.updateArticle(id, articleData)
        
        if (response.success) {
          // 更新本地文章列表
          const index = this.adminArticles.findIndex(article => article.id === id)
          if (index !== -1) {
            this.adminArticles[index] = response.data
          }
          
          // 更新当前文章
          if (this.currentArticle && this.currentArticle.id === id) {
            this.currentArticle = response.data
          }
          
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '更新文章失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 删除文章
    async deleteArticle(id) {
      this.loading = true
      this.error = null
      
      try {
        const response = await articleAPI.deleteArticle(id)
        
        if (response.success) {
          // 从本地列表中移除
          this.adminArticles = this.adminArticles.filter(article => article.id !== id)
          return { success: true }
        } else {
          throw new Error(response.message || '删除文章失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 搜索文章
    async searchArticles(keyword, params = {}) {
      this.loading = true
      this.error = null
      
      try {
        const response = await articleAPI.searchArticles(keyword, params)
        
        if (response.success) {
          this.articles = response.data.articles || response.data
          this.pagination = {
            page: response.data.page || this.pagination.page,
            limit: response.data.limit || this.pagination.limit,
            total: response.data.total || 0,
            pages: response.data.pages || 1
          }
        } else {
          throw new Error(response.message || '搜索文章失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('搜索文章失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 更新筛选条件
    updateFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    // 重置筛选条件
    resetFilters() {
      this.filters = {
        categoryId: null,
        tag: null,
        keyword: '',
        status: 'published',
        sortBy: 'createdAt',
        order: 'desc'
      }
    },

    // 清除当前文章
    clearCurrentArticle() {
      this.currentArticle = null
    },

    // 增加文章阅读量
    async incrementViews(id) {
      try {
        await articleAPI.incrementViews(id)
      } catch (error) {
        console.error('增加阅读量失败:', error)
      }
    },

    // 点赞文章
    async toggleLike(id) {
      try {
        const response = await articleAPI.toggleLike(id)
        
        if (response.success && this.currentArticle && this.currentArticle.id === id) {
          this.currentArticle.likes = response.data.likes
          this.currentArticle.liked = response.data.liked
        }
      } catch (error) {
        console.error('点赞失败:', error)
      }
    }
  }
})