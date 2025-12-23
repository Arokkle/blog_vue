import { defineStore } from 'pinia'
import { commentAPI } from '../api'

export const useCommentStore = defineStore('comment', {
  state: () => ({
    // 文章评论
    comments: [],
    
    // 后台评论管理
    adminComments: [],
    pendingComments: [],
    
    // 分页信息
    pagination: {
      page: 1,
      limit: 20,
      total: 0,
      pages: 1
    },
    
    // 加载状态
    loading: false,
    loadingAdmin: false,
    submitting: false,
    
    // 错误信息
    error: null
  }),

  getters: {
    // 是否有评论
    hasComments: (state) => state.comments.length > 0,
    
    // 是否有待审核评论
    hasPendingComments: (state) => state.pendingComments.length > 0,
    
    // 获取评论数量
    commentCount: (state) => state.pagination.total,
    
    // 是否正在加载
    isLoading: (state) => state.loading,
    
    // 是否正在提交
    isSubmitting: (state) => state.submitting
  },

  actions: {
    // 获取文章评论
    async fetchComments(articleId, params = {}) {
      this.loading = true
      this.error = null
      
      try {
        const response = await commentAPI.getComments(articleId, {
          page: params.page || this.pagination.page,
          limit: params.limit || this.pagination.limit,
          ...params
        })
        
        if (response.success) {
          this.comments = response.data.comments || response.data
          this.pagination = {
            page: response.data.page || this.pagination.page,
            limit: response.data.limit || this.pagination.limit,
            total: response.data.total || 0,
            pages: response.data.pages || 1
          }
        } else {
          throw new Error(response.message || '获取评论失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('获取评论失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 发表评论
    async createComment(articleId, commentData) {
      this.submitting = true
      this.error = null
      
      try {
        const response = await commentAPI.createComment(articleId, commentData)
        
        if (response.success) {
          // 添加新评论到列表开头
          this.comments.unshift(response.data)
          this.pagination.total += 1
          
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '发表评论失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.submitting = false
      }
    },

    // 回复评论
    async replyComment(commentId, replyData) {
      this.submitting = true
      this.error = null
      
      try {
        const response = await commentAPI.replyComment(commentId, replyData)
        
        if (response.success) {
          // 找到父评论并添加回复
          const parentIndex = this.comments.findIndex(c => c.id === commentId)
          if (parentIndex !== -1) {
            if (!this.comments[parentIndex].replies) {
              this.comments[parentIndex].replies = []
            }
            this.comments[parentIndex].replies.push(response.data)
          }
          
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '回复评论失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.submitting = false
      }
    },

    // 获取待审核评论（后台）
    async fetchPendingComments(params = {}) {
      this.loadingAdmin = true
      this.error = null
      
      try {
        const response = await commentAPI.getPendingComments(params)
        
        if (response.success) {
          this.pendingComments = response.data.comments || response.data
        } else {
          throw new Error(response.message || '获取待审核评论失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('获取待审核评论失败:', error)
      } finally {
        this.loadingAdmin = false
      }
    },

    // 获取所有评论（后台）
    async fetchAdminComments(params = {}) {
      this.loadingAdmin = true
      this.error = null
      
      try {
        const response = await commentAPI.getComments(null, params)
        
        if (response.success) {
          this.adminComments = response.data.comments || response.data
          this.pagination = {
            page: response.data.page || this.pagination.page,
            limit: response.data.limit || this.pagination.limit,
            total: response.data.total || 0,
            pages: response.data.pages || 1
          }
        } else {
          throw new Error(response.message || '获取评论列表失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('获取评论列表失败:', error)
      } finally {
        this.loadingAdmin = false
      }
    },

    // 审核评论
    async moderateComment(commentId, action) {
      this.loading = true
      this.error = null
      
      try {
        const response = await commentAPI.moderateComment(commentId, action)
        
        if (response.success) {
          // 更新评论状态
          this.updateCommentStatus(commentId, action)
          
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '审核评论失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 删除评论
    async deleteComment(commentId) {
      this.loading = true
      this.error = null
      
      try {
        const response = await commentAPI.deleteComment(commentId)
        
        if (response.success) {
          // 从列表中移除评论
          this.removeComment(commentId)
          
          return { success: true }
        } else {
          throw new Error(response.message || '删除评论失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 批量审核评论
    async batchModerateComments(commentIds, action) {
      this.loading = true
      this.error = null
      
      try {
        const response = await commentAPI.batchModerateComments({
          commentIds,
          action
        })
        
        if (response.success) {
          // 批量更新评论状态
          commentIds.forEach(id => {
            this.updateCommentStatus(id, action)
          })
          
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '批量审核失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 标记垃圾评论
    async markAsSpam(commentId) {
      try {
        const response = await commentAPI.markAsSpam(commentId)
        
        if (response.success) {
          this.updateCommentStatus(commentId, 'spam')
        }
      } catch (error) {
        console.error('标记垃圾评论失败:', error)
      }
    },

    // 点赞评论
    async likeComment(commentId) {
      try {
        const response = await commentAPI.likeComment(commentId)
        
        if (response.success) {
          // 更新评论的点赞数
          this.updateCommentLikes(commentId, response.data.likes, response.data.liked)
        }
      } catch (error) {
        console.error('点赞评论失败:', error)
      }
    },

    // 辅助方法：更新评论状态
    updateCommentStatus(commentId, action) {
      // 更新前台评论列表
      const commentIndex = this.comments.findIndex(c => c.id === commentId)
      if (commentIndex !== -1) {
        if (action === 'approve') {
          this.comments[commentIndex].status = 'approved'
        } else if (action === 'reject') {
          this.comments[commentIndex].status = 'rejected'
        } else if (action === 'spam') {
          this.comments[commentIndex].status = 'spam'
        }
      }
      
      // 更新后台评论列表
      const adminIndex = this.adminComments.findIndex(c => c.id === commentId)
      if (adminIndex !== -1) {
        if (action === 'approve') {
          this.adminComments[adminIndex].status = 'approved'
        } else if (action === 'reject') {
          this.adminComments[adminIndex].status = 'rejected'
        } else if (action === 'spam') {
          this.adminComments[adminIndex].status = 'spam'
        }
      }
      
      // 更新待审核评论列表
      this.pendingComments = this.pendingComments.filter(c => c.id !== commentId)
    },

    // 辅助方法：移除评论
    removeComment(commentId) {
      this.comments = this.comments.filter(c => c.id !== commentId)
      this.adminComments = this.adminComments.filter(c => c.id !== commentId)
      this.pendingComments = this.pendingComments.filter(c => c.id !== commentId)
      this.pagination.total -= 1
    },

    // 辅助方法：更新评论点赞数
    updateCommentLikes(commentId, likes, liked) {
      // 更新前台评论
      const commentIndex = this.comments.findIndex(c => c.id === commentId)
      if (commentIndex !== -1) {
        this.comments[commentIndex].likes = likes
        this.comments[commentIndex].liked = liked
      }
      
      // 更新后台评论
      const adminIndex = this.adminComments.findIndex(c => c.id === commentId)
      if (adminIndex !== -1) {
        this.adminComments[adminIndex].likes = likes
        this.adminComments[adminIndex].liked = liked
      }
    },

    // 清除评论
    clearComments() {
      this.comments = []
      this.pagination.total = 0
    }
  }
})