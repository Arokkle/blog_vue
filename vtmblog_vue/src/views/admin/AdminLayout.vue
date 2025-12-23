<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside 
      class="admin-sidebar" 
      :class="{ 'collapsed': sidebarCollapsed }"
    >
      <!-- Logo -->
      <div class="sidebar-header">
        <router-link to="/admin" class="sidebar-logo">
          <i class="fas fa-dashboard"></i>
          <span v-if="!sidebarCollapsed">{{ blogTitle }}</span>
        </router-link>
        <button 
          class="collapse-btn"
          @click="toggleSidebar"
          :title="sidebarCollapsed ? '展开' : '折叠'"
        >
          <i :class="collapseIcon"></i>
        </button>
      </div>
      
      <!-- 用户信息 -->
      <div class="user-info" v-if="!sidebarCollapsed">
        <img :src="userAvatar" :alt="username" class="user-avatar" />
        <div class="user-details">
          <h3 class="user-name">{{ username }}</h3>
          <span class="user-role">{{ userRole }}</span>
        </div>
      </div>
      
      <!-- 导航菜单 -->
      <nav class="sidebar-nav">
        <ul class="nav-menu">
          <li 
            v-for="item in navItems" 
            :key="item.path"
            :class="{ 'active': isActive(item.path) }"
          >
            <router-link 
              :to="item.path" 
              class="nav-link"
              :title="item.title"
            >
              <i :class="item.icon"></i>
              <span v-if="!sidebarCollapsed">{{ item.title }}</span>
              <span 
                v-if="item.badge && !sidebarCollapsed" 
                class="nav-badge"
              >
                {{ item.badge }}
              </span>
            </router-link>
          </li>
        </ul>
      </nav>
      
      <!-- 侧边栏底部 -->
      <div class="sidebar-footer">
        <button 
          class="logout-btn"
          @click="handleLogout"
          :title="sidebarCollapsed ? '退出' : '退出登录'"
        >
          <i class="fas fa-logout"></i>
          <span v-if="!sidebarCollapsed">退出登录</span>
        </button>
      </div>
    </aside>
    
    <!-- 主内容区域 -->
    <div class="admin-main" :class="{ 'collapsed': sidebarCollapsed }">
      <!-- 顶部导航栏 -->
      <header class="admin-header">
        <div class="header-left">
          <!-- 移动端菜单按钮 -->
          <button 
            class="menu-toggle"
            @click="toggleMobileMenu"
            v-if="isMobile"
          >
            <i class="fas fa-menu"></i>
          </button>
          
          <!-- 面包屑导航 -->
          <nav class="breadcrumb">
            <router-link to="/admin" class="breadcrumb-item">
              控制台
            </router-link>
            <template v-for="(item, index) in breadcrumbs" :key="item.path">
              <span class="breadcrumb-separator">/</span>
              <router-link 
                :to="item.path" 
                class="breadcrumb-item"
                :class="{ 'current': index === breadcrumbs.length - 1 }"
              >
                {{ item.title }}
              </router-link>
            </template>
          </nav>
        </div>
        
        <div class="header-right">
          <!-- 搜索框 -->
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input
              type="text"
              v-model="searchKeyword"
              placeholder="搜索..."
              @keyup.enter="performSearch"
            />
          </div>
          
          <!-- 通知 -->
          <div class="notifications" ref="notificationsRef">
            <button 
              class="notification-btn"
              @click="toggleNotifications"
            >
              <i class="fas fa-bell"></i>
              <span 
                v-if="unreadCount > 0" 
                class="notification-badge"
              >
                {{ unreadCount }}
              </span>
            </button>
            
            <!-- 通知下拉菜单 -->
            <div 
              v-if="showNotifications" 
              class="notification-dropdown"
            >
              <div class="notification-header">
                <h3>通知</h3>
                <button 
                  class="mark-all-read"
                  @click="markAllAsRead"
                  v-if="unreadCount > 0"
                >
                  全部标记为已读
                </button>
              </div>
              
              <div class="notification-list">
                <div 
                  v-for="notification in notifications" 
                  :key="notification.id"
                  class="notification-item"
                  :class="{ 'unread': !notification.read }"
                >
                  <div class="notification-icon">
                    <i :class="getNotificationIcon(notification.type)"></i>
                  </div>
                  <div class="notification-content">
                    <p class="notification-title">{{ notification.title }}</p>
                    <p class="notification-message">{{ notification.message }}</p>
                    <span class="notification-time">
                      {{ formatRelativeTime(notification.timestamp) }}
                    </span>
                  </div>
                  <button 
                    class="notification-close"
                    @click="removeNotification(notification.id)"
                  >
                    <i class="fas fa-close"></i>
                  </button>
                </div>
              </div>
              
              <div 
                v-if="notifications.length === 0"
                class="notification-empty"
              >
                暂无通知
              </div>
              
              <div class="notification-footer">
                <router-link to="/admin/notifications" class="view-all">
                  查看所有通知
                </router-link>
              </div>
            </div>
          </div>
          
          <!-- 用户菜单 -->
          <div class="user-menu" ref="userMenuRef">
            <button 
              class="user-menu-btn"
              @click="toggleUserMenu"
            >
              <img :src="userAvatar" :alt="username" class="user-avatar" />
              <span class="user-name">{{ username }}</span>
              <i class="fas fa-chevron-down"></i>
            </button>
            
            <!-- 用户下拉菜单 -->
            <div 
              v-if="showUserMenu" 
              class="user-dropdown"
            >
              <div class="user-info-dropdown">
                <img :src="userAvatar" :alt="username" class="dropdown-avatar" />
                <div class="dropdown-user-info">
                  <h4>{{ username }}</h4>
                  <span>{{ userRole }}</span>
                </div>
              </div>
              
              <div class="dropdown-divider"></div>
              
              <router-link to="/admin/profile" class="dropdown-item">
                <i class="fas fa-user"></i> 个人资料
              </router-link>
              
              <router-link to="/" class="dropdown-item">
                <i class="fas fa-home"></i> 访问前台
              </router-link>
              
              <div class="dropdown-divider"></div>
              
              <button @click="handleLogout" class="dropdown-item logout">
                <i class="fas fa-logout"></i> 退出登录
              </button>
            </div>
          </div>
        </div>
      </header>
      
      <!-- 主内容 -->
      <main class="admin-content">
        <RouterView />
      </main>
      
      <!-- 页脚 -->
      <footer class="admin-footer">
        <p>© {{ currentYear }} {{ blogTitle }}. All rights reserved.</p>
        <p>当前版本: {{ appVersion }}</p>
      </footer>
    </div>
    
    <!-- 移动端菜单 -->
    <div 
      v-if="showMobileMenu && isMobile"
      class="mobile-menu-overlay"
      @click="closeMobileMenu"
    ></div>
    
    <aside 
      v-if="showMobileMenu && isMobile"
      class="mobile-sidebar"
    >
      <div class="mobile-sidebar-header">
        <h3>{{ blogTitle }}</h3>
        <button @click="closeMobileMenu" class="close-btn">
          <i class="fas fa-close"></i>
        </button>
      </div>
      
      <div class="mobile-user-info">
        <img :src="userAvatar" :alt="username" class="mobile-avatar" />
        <div class="mobile-user-details">
          <h3>{{ username }}</h3>
          <span>{{ userRole }}</span>
        </div>
      </div>
      
      <nav class="mobile-nav">
        <ul>
          <li 
            v-for="item in navItems" 
            :key="item.path"
            :class="{ 'active': isActive(item.path) }"
          >
            <router-link 
              :to="item.path" 
              class="mobile-nav-link"
              @click="closeMobileMenu"
            >
              <i :class="item.icon"></i>
              <span>{{ item.title }}</span>
              <span v-if="item.badge" class="mobile-badge">
                {{ item.badge }}
              </span>
            </router-link>
          </li>
        </ul>
      </nav>
    </aside>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import { useCommentStore } from '../../store/commentStore'
import { formatRelativeTime } from '../../utils/formatters'

export default {
  name: 'AdminLayout',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const authStore = useAuthStore()
    const uiStore = useUIStore()
    const commentStore = useCommentStore()
    
    // 响应式引用
    const notificationsRef = ref(null)
    const userMenuRef = ref(null)
    
    // 响应式数据
    const sidebarCollapsed = ref(false)
    const showUserMenu = ref(false)
    const showNotifications = ref(false)
    const showMobileMenu = ref(false)
    const searchKeyword = ref('')
    
    // 计算属性
    const isMobile = computed(() => uiStore.isMobile)
    const username = computed(() => authStore.username)
    const userAvatar = computed(() => {
      return authStore.avatar || '/images/default-avatar.png'
    })
    const userRole = computed(() => {
      if (authStore.isAdmin) return '管理员'
      if (authStore.isAuthor) return '博主'
      return '用户'
    })
    const collapseIcon = computed(() => {
      return sidebarCollapsed.value ? 'fas fa-chevron-right' : 'fas fa-chevron-left'
    })
    const blogTitle = computed(() => {
      return import.meta.env.VITE_APP_NAME || '个人博客'
    })
    const appVersion = computed(() => {
      return import.meta.env.VITE_APP_VERSION || '1.0.0'
    })
    const currentYear = computed(() => new Date().getFullYear())
    
    // 通知数据（示例）
    const notifications = computed(() => uiStore.notifications.slice(0, 5))
    const unreadCount = computed(() => uiStore.unreadNotificationCount)
    
    // 面包屑导航
    const breadcrumbs = computed(() => {
      const pathArray = route.path.split('/').filter(path => path)
      const crumbs = []
      
      let currentPath = ''
      for (const path of pathArray) {
        currentPath += `/${path}`
        
        // 根据路径获取标题
        const title = getBreadcrumbTitle(path, currentPath)
        if (title) {
          crumbs.push({ path: currentPath, title })
        }
      }
      
      return crumbs
    })
    
    // 导航菜单项
    const navItems = computed(() => {
      const items = [
        { path: '/admin', title: '控制台', icon: 'fas fa-dashboard' },
        { path: '/admin/articles', title: '文章管理', icon: 'fas fa-file-text' },
        { 
          path: '/admin/comments', 
          title: '评论管理', 
          icon: 'fas fa-message-square',
          badge: commentStore.pendingComments.length || null
        },
        { path: '/admin/categories', title: '分类管理', icon: 'fas fa-folder' },
        { path: '/admin/media', title: '媒体库', icon: 'fas fa-image' },
        { path: '/admin/settings', title: '系统设置', icon: 'fas fa-settings' }
      ]
      
      return items
    })
    
    // 检查路由是否激活
    const isActive = (path) => {
      if (path === '/admin') {
        return route.path === '/admin'
      }
      return route.path.startsWith(path)
    }
    
    // 获取面包屑标题
    const getBreadcrumbTitle = (path, fullPath) => {
      const routeMap = {
        'admin': '后台',
        'articles': '文章管理',
        'comments': '评论管理',
        'categories': '分类管理',
        'media': '媒体库',
        'settings': '系统设置',
        'create': '创建',
        'edit': '编辑',
        'profile': '个人资料'
      }
      
      return routeMap[path] || path
    }
    
    // 获取通知图标
    const getNotificationIcon = (type) => {
      const icons = {
        'success': 'fas fa-check-circle',
        'error': 'fas fa-alert-circle',
        'warning': 'fas fa-alert-triangle',
        'info': 'fas fa-info',
        'comment': 'fas fa-message-square',
        'user': 'fas fa-user-plus'
      }
      
      return icons[type] || 'fas fa-bell'
    }
    
    // 切换侧边栏
    const toggleSidebar = () => {
      sidebarCollapsed.value = !sidebarCollapsed.value
      uiStore.setSidebarCollapsed(sidebarCollapsed.value)
    }
    
    // 切换用户菜单
    const toggleUserMenu = () => {
      showUserMenu.value = !showUserMenu.value
      if (showUserMenu.value) {
        showNotifications.value = false
      }
    }
    
    // 切换通知
    const toggleNotifications = async () => {
      showNotifications.value = !showNotifications.value
      if (showNotifications.value) {
        showUserMenu.value = false
        
        // 标记所有通知为已读
        await uiStore.markAllNotificationsAsRead()
      }
    }
    
    // 切换移动菜单
    const toggleMobileMenu = () => {
      showMobileMenu.value = !showMobileMenu.value
    }
    
    // 关闭移动菜单
    const closeMobileMenu = () => {
      showMobileMenu.value = false
    }
    
    // 执行搜索
    const performSearch = () => {
      if (searchKeyword.value.trim()) {
        // 根据当前路由执行不同搜索
        if (route.path.includes('/articles')) {
          router.push({
            path: '/admin/articles',
            query: { q: searchKeyword.value }
          })
        } else if (route.path.includes('/comments')) {
          router.push({
            path: '/admin/comments',
            query: { q: searchKeyword.value }
          })
        }
      
        searchKeyword.value = ''
      }
    }
    
    // 标记所有通知为已读
    const markAllAsRead = async () => {
      await uiStore.markAllNotificationsAsRead()
    }
    
    // 移除通知
    const removeNotification = (id) => {
      uiStore.removeNotification(id)
    }
    
    // 退出登录
    const handleLogout = async () => {
      await authStore.logout()
      router.push('/login')
    }
    
    // 点击外部关闭菜单
    const handleClickOutside = (event) => {
      if (showUserMenu.value && !userMenuRef.value?.contains(event.target)) {
        showUserMenu.value = false
      }
      
      if (showNotifications.value && !notificationsRef.value?.contains(event.target)) {
        showNotifications.value = false
      }
    }
    
    // 加载待审核评论数
    const loadPendingComments = async () => {
      await commentStore.fetchPendingComments()
    }
    
    // 初始化
    onMounted(async () => {
      // 加载待审核评论
      await loadPendingComments()
      
      // 设置初始侧边栏状态
      sidebarCollapsed.value = uiStore.isSidebarCollapsed
      
      // 监听点击外部事件
      document.addEventListener('click', handleClickOutside)
      
      // 添加示例通知
      uiStore.addNotification({
        type: 'info',
        title: '欢迎来到后台管理',
        message: '您可以在这里管理您的博客内容'
      })
    })
    
    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside)
    })
    
    // 监听移动端变化
    watch(isMobile, (newVal) => {
      if (newVal) {
        sidebarCollapsed.value = true
      }
    })
    
    // 监听路由变化，关闭移动菜单
    watch(() => route.path, () => {
      if (showMobileMenu.value) {
        closeMobileMenu()
      }
    })
    
    return {
      // 引用
      notificationsRef,
      userMenuRef,
      
      // 状态
      sidebarCollapsed,
      showUserMenu,
      showNotifications,
      showMobileMenu,
      searchKeyword,
      
      // 计算属性
      isMobile,
      username,
      userAvatar,
      userRole,
      collapseIcon,
      blogTitle,
      appVersion,
      currentYear,
      notifications,
      unreadCount,
      breadcrumbs,
      navItems,
      
      // 工具函数
      formatRelativeTime,
      
      // 方法
      isActive,
      getNotificationIcon,
      toggleSidebar,
      toggleUserMenu,
      toggleNotifications,
      toggleMobileMenu,
      closeMobileMenu,
      performSearch,
      markAllAsRead,
      removeNotification,
      handleLogout
    }
  }
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg-admin);
}

/* 侧边栏样式 */
.admin-sidebar {
  width: 250px;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
}

.admin-sidebar.collapsed {
  width: 60px;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: var(--text-primary);
  font-size: 1.2rem;
  font-weight: bold;
}

.sidebar-logo i {
  font-size: 1.5rem;
  color: var(--primary-color);
}

.collapse-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.collapse-btn:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.user-info {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid var(--border-color);
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-light);
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 4px 0;
}

.user-role {
  font-size: 0.85rem;
  color: var(--text-tertiary);
}

.sidebar-nav {
  flex: 1;
  padding: 20px 0;
  overflow-y: auto;
}

.nav-menu {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-menu li {
  margin-bottom: 4px;
}

.nav-menu li.active {
  background: var(--primary-light);
}

.nav-menu li.active .nav-link {
  color: var(--primary-color);
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  text-decoration: none;
  color: var(--text-secondary);
  transition: all 0.2s ease;
  position: relative;
}

.nav-link:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.nav-link i {
  font-size: 1.2rem;
  width: 24px;
  margin-right: 12px;
}

.admin-sidebar.collapsed .nav-link i {
  margin-right: 0;
}

.nav-link span:not(.nav-badge) {
  flex: 1;
}

.admin-sidebar.collapsed .nav-link span:not(.nav-badge) {
  display: none;
}

.nav-badge {
  background: var(--primary-color);
  color: white;
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 10px;
  margin-left: 8px;
}

.sidebar-footer {
  padding: 20px;
  border-top: 1px solid var(--border-color);
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.admin-sidebar.collapsed .logout-btn span {
  display: none;
}

/* 主内容区域 */
.admin-main {
  flex: 1;
  margin-left: 250px;
  transition: all 0.3s ease;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.admin-main.collapsed {
  margin-left: 60px;
}

/* 顶部导航栏 */
.admin-header {
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 90;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.menu-toggle {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
  display: none;
}

.menu-toggle:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
}

.breadcrumb-item {
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 0.9rem;
  transition: color 0.2s ease;
}

.breadcrumb-item:hover {
  color: var(--text-primary);
}

.breadcrumb-item.current {
  color: var(--primary-color);
  font-weight: 500;
}

.breadcrumb-separator {
  color: var(--text-tertiary);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.search-box {
  position: relative;
}

.search-box i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
}

.search-box input {
  width: 200px;
  padding: 8px 12px 8px 36px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.search-box input:focus {
  outline: none;
  border-color: var(--primary-color);
  width: 250px;
}

.notifications {
  position: relative;
}

.notification-btn {
  position: relative;
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.notification-btn:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.notification-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: var(--red-color);
  color: white;
  font-size: 0.7rem;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

.notification-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 350px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  margin-top: 8px;
  z-index: 1000;
}

.notification-header {
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.notification-header h3 {
  margin: 0;
  font-size: 1rem;
  color: var(--text-primary);
}

.mark-all-read {
  background: none;
  border: none;
  color: var(--primary-color);
  font-size: 0.85rem;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.mark-all-read:hover {
  background: var(--primary-light);
}

.notification-list {
  max-height: 400px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-light);
  transition: all 0.2s ease;
}

.notification-item.unread {
  background: var(--primary-light);
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-item:hover {
  background: var(--bg-hover);
}

.notification-icon {
  margin-right: 12px;
  color: var(--primary-color);
  font-size: 1.2rem;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-weight: 500;
  color: var(--text-primary);
  margin: 0 0 4px 0;
  font-size: 0.95rem;
}

.notification-message {
  color: var(--text-secondary);
  margin: 0 0 4px 0;
  font-size: 0.9rem;
  line-height: 1.4;
}

.notification-time {
  color: var(--text-tertiary);
  font-size: 0.8rem;
}

.notification-close {
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
  margin-left: 8px;
}

.notification-close:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.notification-empty {
  padding: 40px 20px;
  text-align: center;
  color: var(--text-tertiary);
}

.notification-footer {
  padding: 12px 16px;
  border-top: 1px solid var(--border-color);
  text-align: center;
}

.view-all {
  color: var(--primary-color);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
}

.view-all:hover {
  text-decoration: underline;
}

.user-menu {
  position: relative;
}

.user-menu-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 20px;
  transition: all 0.2s ease;
}

.user-menu-btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.user-menu-btn .user-avatar {
  width: 32px;
  height: 32px;
}

.user-name {
  font-size: 0.9rem;
  font-weight: 500;
}

.user-menu-btn i {
  font-size: 0.8rem;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 250px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  margin-top: 8px;
  z-index: 1000;
  padding: 16px 0;
}

.user-info-dropdown {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px 16px;
}

.dropdown-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-light);
}

.dropdown-user-info h4 {
  margin: 0 0 4px 0;
  font-size: 1rem;
  color: var(--text-primary);
}

.dropdown-user-info span {
  color: var(--text-tertiary);
  font-size: 0.85rem;
}

.dropdown-divider {
  height: 1px;
  background: var(--border-color);
  margin: 12px 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  text-decoration: none;
  color: var(--text-primary);
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  background: var(--bg-hover);
}

.dropdown-item i {
  width: 20px;
  text-align: center;
}

.dropdown-item.logout {
  color: var(--red-color);
}

/* 主内容 */
.admin-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

/* 页脚 */
.admin-footer {
  padding: 16px 24px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-card);
  display: flex;
  justify-content: space-between;
  color: var(--text-tertiary);
  font-size: 0.85rem;
}

.admin-footer p {
  margin: 0;
}

/* 移动端菜单 */
.mobile-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 199;
}

.mobile-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 280px;
  background: var(--bg-sidebar);
  z-index: 200;
  transform: translateX(0);
  transition: transform 0.3s ease;
}

.mobile-sidebar-header {
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mobile-sidebar-header h3 {
  margin: 0;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}

.close-btn:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.mobile-user-info {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid var(--border-color);
}

.mobile-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-light);
}

.mobile-user-details h3 {
  margin: 0 0 4px 0;
  font-size: 1.1rem;
  color: var(--text-primary);
}

.mobile-user-details span {
  color: var(--text-tertiary);
  font-size: 0.9rem;
}

.mobile-nav {
  padding: 20px 0;
}

.mobile-nav ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.mobile-nav li {
  margin-bottom: 4px;
}

.mobile-nav li.active {
  background: var(--primary-light);
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  padding: 14px 20px;
  text-decoration: none;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.mobile-nav-link:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.mobile-nav-link i {
  font-size: 1.2rem;
  width: 24px;
  margin-right: 12px;
}

.mobile-nav-link span:not(.mobile-badge) {
  flex: 1;
}

.mobile-badge {
  background: var(--primary-color);
  color: white;
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 10px;
  margin-left: 8px;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .admin-sidebar {
    transform: translateX(-100%);
  }
  
  .admin-sidebar.collapsed {
    transform: translateX(-100%);
  }
  
  .admin-main {
    margin-left: 0;
  }
  
  .admin-main.collapsed {
    margin-left: 0;
  }
  
  .menu-toggle {
    display: block;
  }
}

@media (max-width: 768px) {
  .admin-header {
    padding: 0 16px;
  }
  
  .admin-content {
    padding: 16px;
  }
  
  .search-box input {
    width: 150px;
  }
  
  .search-box input:focus {
    width: 180px;
  }
  
  .header-right {
    gap: 12px;
  }
  
  .notification-dropdown {
    width: 300px;
    right: -50px;
  }
  
  .admin-footer {
    flex-direction: column;
    gap: 8px;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .search-box {
    display: none;
  }
  
  .notification-dropdown {
    width: 280px;
    right: -80px;
  }
  
  .user-name {
    display: none;
  }
  
  .user-menu-btn {
    padding: 6px;
  }
}
</style>