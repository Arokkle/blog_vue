import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    // 主题设置
    theme: 'light',
    
    // 布局设置
    sidebarCollapsed: false,
    
    // 加载状态
    globalLoading: false,
    
    // 通知消息
    notifications: [],
    
    // 模态框状态
    modals: {
      login: false,
      register: false,
      confirm: false
    },
    
    // 响应式状态
    isMobile: false,
    windowWidth: 0,
    
    // 搜索状态
    searchOpen: false,
    searchKeyword: '',
    
    // 阅读设置
    fontSize: 'medium',
    lineHeight: 'normal'
  }),

  getters: {
    // 获取当前主题
    currentTheme: (state) => state.theme,
    
    // 是否为深色主题
    isDarkTheme: (state) => state.theme === 'dark',
    
    // 侧边栏是否折叠
    isSidebarCollapsed: (state) => state.sidebarCollapsed,
    
    // 是否正在全局加载
    isLoading: (state) => state.globalLoading,
    
    // 是否为移动端
    isMobileView: (state) => state.isMobile,
    
    // 搜索是否打开
    isSearchOpen: (state) => state.searchOpen,
    
    // 获取未读通知数量
    unreadNotificationCount: (state) => {
      return state.notifications.filter(n => !n.read).length
    }
  },

  actions: {
    // 切换主题
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      localStorage.setItem('theme', this.theme)
      document.documentElement.setAttribute('data-theme', this.theme)
    },
    
    // 设置主题
    setTheme(theme) {
      if (['light', 'dark'].includes(theme)) {
        this.theme = theme
        localStorage.setItem('theme', theme)
        document.documentElement.setAttribute('data-theme', theme)
      }
    },
    
    // 切换侧边栏
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },
    
    // 设置侧边栏状态
    setSidebarCollapsed(collapsed) {
      this.sidebarCollapsed = collapsed
    },
    
    // 显示全局加载
    showLoading() {
      this.globalLoading = true
    },
    
    // 隐藏全局加载
    hideLoading() {
      this.globalLoading = false
    },
    
    // 添加通知
    addNotification(notification) {
      const id = Date.now().toString()
      const newNotification = {
        id,
        type: notification.type || 'info',
        title: notification.title || '',
        message: notification.message || '',
        duration: notification.duration || 5000,
        read: false,
        timestamp: new Date()
      }
      
      this.notifications.unshift(newNotification)
      
      // 自动移除过时的通知
      if (newNotification.duration > 0) {
        setTimeout(() => {
          this.removeNotification(id)
        }, newNotification.duration)
      }
      
      return id
    },
    
    // 移除通知
    removeNotification(id) {
      this.notifications = this.notifications.filter(n => n.id !== id)
    },
    
    // 标记通知为已读
    markNotificationAsRead(id) {
      const notification = this.notifications.find(n => n.id === id)
      if (notification) {
        notification.read = true
      }
    },
    
    // 标记所有通知为已读
    markAllNotificationsAsRead() {
      this.notifications.forEach(n => {
        n.read = true
      })
    },
    
    // 清除所有通知
    clearNotifications() {
      this.notifications = []
    },
    
    // 显示模态框
    showModal(modalName) {
      if (this.modals[modalName] !== undefined) {
        this.modals[modalName] = true
      }
    },
    
    // 隐藏模态框
    hideModal(modalName) {
      if (this.modals[modalName] !== undefined) {
        this.modals[modalName] = false
      }
    },
    
    // 切换模态框
    toggleModal(modalName) {
      if (this.modals[modalName] !== undefined) {
        this.modals[modalName] = !this.modals[modalName]
      }
    },
    
    // 更新窗口大小
    updateWindowSize() {
      this.windowWidth = window.innerWidth
      this.isMobile = this.windowWidth < 768
    },
    
    // 切换搜索
    toggleSearch() {
      this.searchOpen = !this.searchOpen
      if (!this.searchOpen) {
        this.searchKeyword = ''
      }
    },
    
    // 打开搜索
    openSearch() {
      this.searchOpen = true
    },
    
    // 关闭搜索
    closeSearch() {
      this.searchOpen = false
      this.searchKeyword = ''
    },
    
    // 设置搜索关键词
    setSearchKeyword(keyword) {
      this.searchKeyword = keyword
    },
    
    // 设置字体大小
    setFontSize(size) {
      if (['small', 'medium', 'large'].includes(size)) {
        this.fontSize = size
        localStorage.setItem('fontSize', size)
      }
    },
    
    // 设置行高
    setLineHeight(height) {
      if (['tight', 'normal', 'loose'].includes(height)) {
        this.lineHeight = height
        localStorage.setItem('lineHeight', height)
      }
    },
    
    // 显示成功消息
    showSuccess(message, title = '成功') {
      return this.addNotification({
        type: 'success',
        title,
        message
      })
    },
    
    // 显示错误消息
    showError(message, title = '错误') {
      return this.addNotification({
        type: 'error',
        title,
        message
      })
    },
    
    // 显示警告消息
    showWarning(message, title = '警告') {
      return this.addNotification({
        type: 'warning',
        title,
        message
      })
    },
    
    // 显示信息消息
    showInfo(message, title = '信息') {
      return this.addNotification({
        type: 'info',
        title,
        message
      })
    }
  }
})