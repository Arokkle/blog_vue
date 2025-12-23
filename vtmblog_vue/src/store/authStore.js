import { defineStore } from 'pinia'
import { authAPI } from '../api'
import { setToken, removeToken, getToken } from '../utils/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: getToken(),
    isLoggedIn: false,
    isLoading: false,
    error: null
  }),

  getters: {
    // 获取当前用户
    currentUser: (state) => state.user,
    
    // 检查是否为博主
    isAuthor: (state) => state.user && state.user.role === 'author',
    
    // 检查是否为管理员
    isAdmin: (state) => state.user && state.user.role === 'admin',
    
    // 获取用户名
    username: (state) => state.user ? state.user.username : '',
    
    // 获取用户头像
    avatar: (state) => state.user ? state.user.avatar : ''
  },

  actions: {
    // 登录
    async login(credentials) {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await authAPI.login(credentials.username, credentials.password)
        
        if (response.success && response.data.token) {
          // 保存token
          this.token = response.data.token
          this.isLoggedIn = true
          setToken(response.data.token)
          
          // 保存用户信息
          this.user = response.data.user
          
          // 保存到localStorage
          localStorage.setItem('user_info', JSON.stringify(response.data.user))
          
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '登录失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.isLoading = false
      }
    },

    // 注册
    async register(userData) {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await authAPI.register(userData)
        
        if (response.success) {
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '注册失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.isLoading = false
      }
    },

    // 退出登录
    async logout() {
      try {
        await authAPI.logout()
      } catch (error) {
        console.log('退出登录失败:', error)
      } finally {
        this.clearAuth()
      }
    },

    // 获取当前用户信息
    async fetchCurrentUser() {
      this.isLoading = true
      
      try {
        const response = await authAPI.getCurrentUser()
        
        if (response.success) {
          this.user = response.data
          this.isLoggedIn = true
        } else {
          this.clearAuth()
        }
      } catch (error) {
        console.log('获取用户信息失败:', error)
        this.clearAuth()
      } finally {
        this.isLoading = false
      }
    },

    // 更新用户资料
    async updateProfile(profileData) {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await authAPI.updateProfile(profileData)
        
        if (response.success) {
          this.user = { ...this.user, ...response.data }
          
          // 更新localStorage中的用户信息
          localStorage.setItem('user_info', JSON.stringify(this.user))
          
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '更新失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.isLoading = false
      }
    },

    // 重置密码
    async resetPassword(email) {
      this.isLoading = true
      this.error = null
      
      try {
        const response = await authAPI.resetPassword(email)
        
        if (response.success) {
          return { success: true, data: response.data }
        } else {
          throw new Error(response.message || '重置密码失败')
        }
      } catch (error) {
        this.error = error.message
        return { success: false, error: error.message }
      } finally {
        this.isLoading = false
      }
    },

    // 清除认证信息
    clearAuth() {
      this.user = null
      this.token = null
      this.isLoggedIn = false
      removeToken()
      localStorage.removeItem('user_info')
    }
  }
})