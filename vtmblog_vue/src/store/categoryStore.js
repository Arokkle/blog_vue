import { defineStore } from 'pinia'
import { categoryAPI } from '../api'

export const useCategoryStore = defineStore('category', {
  state: () => ({
    categories: [],
    currentCategory: null,
    loading: false,
    error: null
  }),

  getters: {
    // 是否有分类
    hasCategories: (state) => state.categories.length > 0,
    
    // 获取分类数量
    categoryCount: (state) => state.categories.length,
    
    // 获取分类选项（用于下拉选择）
    categoryOptions: (state) => {
      return state.categories.map(category => ({
        value: category.id,
        label: category.name,
        description: category.description
      }))
    }
  },

  actions: {
    // 获取分类列表
    async fetchCategories() {
      this.loading = true
      this.error = null
      
      try {
        const response = await categoryAPI.getCategories()
        
        if (response.success) {
          this.categories = response.data.categories || response.data
        } else {
          throw new Error(response.message || '获取分类失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('获取分类失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取分类详情
    async fetchCategory(id) {
      this.loading = true
      this.error = null
      
      try {
        const response = await categoryAPI.getCategory(id)
        
        if (response.success) {
          this.currentCategory = response.data
        } else {
          throw new Error(response.message || '获取分类详情失败')
        }
      } catch (error) {
        this.error = error.message
        console.error('获取分类详情失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 创建分类
    async createCategory(categoryData) {
      this.loading = true
      this.error = null
      
      try {
        const response = await categoryAPI.createCategory(categoryData)
        
        if (response.success) {
          this.categories.push(response.data)
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '创建分类失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 更新分类
    async updateCategory(id, categoryData) {
      this.loading = true
      this.error = null
      
      try {
        const response = await categoryAPI.updateCategory(id, categoryData)
        
        if (response.success) {
          // 更新本地分类列表
          const index = this.categories.findIndex(category => category.id === id)
          if (index !== -1) {
            this.categories[index] = response.data
          }
          
          // 更新当前分类
          if (this.currentCategory && this.currentCategory.id === id) {
            this.currentCategory = response.data
          }
          
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '更新分类失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 删除分类
    async deleteCategory(id) {
      this.loading = true
      this.error = null
      
      try {
        const response = await categoryAPI.deleteCategory(id)
        
        if (response.success) {
          // 从本地列表中移除
          this.categories = this.categories.filter(category => category.id !== id)
          return { success: true }
        } else {
          throw new Error(response.message || '删除分类失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 获取分类下的文章
    async fetchCategoryArticles(categoryId, params = {}) {
      this.loading = true
      this.error = null
      
      try {
        const response = await categoryAPI.getCategoryArticles(categoryId, params)
        
        if (response.success) {
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '获取分类文章失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 更新分类排序
    async updateCategoryOrder(sortData) {
      this.loading = true
      this.error = null
      
      try {
        const response = await categoryAPI.updateCategoryOrder(sortData)
        
        if (response.success) {
          // 重新获取分类列表
          await this.fetchCategories()
          return { success: true }
        } else {
          throw new Error(response.message || '更新排序失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.loading = false
      }
    },

    // 获取分类统计
    async getCategoryStats() {
      try {
        const response = await categoryAPI.getCategoryStats()
        
        if (response.success) {
          return response.data
        }
      } catch (error) {
        console.error('获取分类统计失败:', error)
      }
      return null
    },

    // 根据ID获取分类名称
    getCategoryName(id) {
      const category = this.categories.find(c => c.id === id)
      return category ? category.name : '未知分类'
    },

    // 清除当前分类
    clearCurrentCategory() {
      this.currentCategory = null
    }
  }
})