<template>
  <header class="app-header" :class="{ 'scrolled': isScrolled }">
    <div class="container">
      <!-- Logo -->
      <router-link to="/" class="logo">
        <h1>维他命博客</h1>
      </router-link>
      
      <!-- 桌面导航 -->
      <nav class="main-nav" v-if="!isMobile">
        <router-link 
          v-for="item in navItems" 
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :class="{ 'active': isActive(item.path) }"
        >
          {{ item.title }}
        </router-link>
        
        <!-- 搜索按钮 -->
        <button class="nav-icon" @click="toggleSearch">
          <i class="fas fa-search"></i>
        </button>
        
        <!-- 主题切换 -->
        <button class="nav-icon" @click="toggleTheme">
          <i v-if="isDarkTheme" class="fas fa-sun"></i>
          <i v-else class="fas fa-moon"></i>
        </button>
        
        
        <!-- 用户菜单 -->
        <div class="user-menu" v-if="isLoggedIn">
          <button class="user-btn" @click="toggleUserMenu">
            <img :src="userAvatar" :alt="username" class="avatar" />
            <span class="username">{{ username }}</span>
            <i class="fas fa-chevron-down"></i>
          </button>
          
          <div class="dropdown-menu" v-if="showUserMenu">
            <router-link to="/admin" class="dropdown-item">
              <i class="fas fa-tachometer-alt"></i> 控制台
            </router-link>
            <router-link to="/admin/profile" class="dropdown-item">
              <i class="fas fa-user"></i> 个人资料
            </router-link>
            <div class="dropdown-divider"></div>
            <button @click="logout" class="dropdown-item">
              <i class="fas fa-sign-out-alt"></i> 退出登录
            </button>
          </div>
        </div>
        
        <!-- 登录/注册按钮 -->
         <template v-else>
          <router-link to="/login" class="btn btn-outline">
            <i class="fas fa-sign-in-alt"></i> 登录
          </router-link>
          <router-link to="/register" class="btn btn-primary">
            <i class="fas fa-user-plus"></i> 注册
          </router-link>
        </template>
      </nav>
      
    </div>
    
    <!-- 搜索框 -->
    <div class="search-overlay" v-if="searchOpen">
      <div class="search-container">
        <div class="search-input-wrapper">
          <i class="fas fa-search"></i>
          <input
            type="text"
            v-model="searchKeyword"
            @keyup.enter="performSearch"
            placeholder="搜索文章..."
            autofocus
          />
          <button class="close-btn" @click="closeSearch">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <!-- 搜索建议 -->
        <div class="search-suggestions" v-if="searchSuggestions.length > 0">
          <div 
            v-for="suggestion in searchSuggestions"
            :key="suggestion.id"
            class="suggestion-item"
            @click="goToArticle(suggestion.id)"
          >
            {{ suggestion.title }}
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import { useArticleStore } from '../../store/articleStore'
import { debounce } from '../../utils/helpers'

export default {
  name: 'AppHeader',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const authStore = useAuthStore()
    const uiStore = useUIStore()
    const articleStore = useArticleStore()
    
    // 响应式数据
    const isScrolled = ref(false)
    const showUserMenu = ref(false)
    const searchKeyword = ref('')
    const searchSuggestions = ref([])
    
    // 计算属性
    const isMobile = computed(() => uiStore.isMobile)
    const isLoggedIn = computed(() => authStore.isLoggedIn)
    const username = computed(() => authStore.username)
    const userAvatar = computed(() => {
      return authStore.avatar || '/images/default-avatar.png'
    })
    const themeIcon = computed(() => {
      return uiStore.isDarkTheme ? 'fas fa-sun' : 'fas fa-moon'
    })
    const searchOpen = computed(() => uiStore.searchOpen)
    const blogTitle = computed(() => {
      return import.meta.env.VITE_APP_NAME || '个人博客'
    })
    
    // 导航项
    const navItems = computed(() => {
      const items = [
        { path: '/', title: '首页' },
        { path: '/articles', title: '文章' },
        { path: '/categories', title: '分类' }
      ]
      
      // 博主/管理员添加后台链接
      if (authStore.isAuthor || authStore.isAdmin) {
        items.push({ path: '/admin', title: '后台' })
      }
      
      items.push(
        { path: '/about', title: '关于' },
        { path: '/contact', title: '联系' }
      )
      
      return items
    })
    
    // 检查路由是否激活
    const isActive = (path) => {
      if (path === '/') {
        return route.path === '/'
      }
      return route.path.startsWith(path)
    }
    
    // 滚动处理
    const handleScroll = () => {
      isScrolled.value = window.scrollY > 50
    }
    
    // 点击外部关闭用户菜单
    const handleClickOutside = (event) => {
      if (showUserMenu.value && !event.target.closest('.user-menu')) {
        showUserMenu.value = false
      }
    }
    
    // 搜索建议（防抖）
    const fetchSearchSuggestions = debounce(async (keyword) => {
      if (keyword.length < 2) {
        searchSuggestions.value = []
        return
      }
      
      try {
        const response = await articleStore.searchArticles(keyword, { limit: 5 })
        searchSuggestions.value = response.data || []
      } catch (error) {
        console.error('搜索建议失败:', error)
      }
    }, 300)
    
    // 执行搜索
    const performSearch = () => {
      if (searchKeyword.value.trim()) {
        router.push({
          path: '/search',
          query: { q: searchKeyword.value }
        })
        uiStore.closeSearch()
        searchKeyword.value = ''
      }
    }
    
    // 跳转到文章
    const goToArticle = (articleId) => {
      router.push(`/articles/${articleId}`)
      uiStore.closeSearch()
      searchKeyword.value = ''
    }
    
    // 切换用户菜单
    const toggleUserMenu = () => {
      showUserMenu.value = !showUserMenu.value
    }
    
    // 切换搜索
    const toggleSearch = () => {
      uiStore.toggleSearch()
    }
    
    // 关闭搜索
    const closeSearch = () => {
      uiStore.closeSearch()
    }
    
    // 切换主题
    const toggleTheme = () => {
      uiStore.toggleTheme()
    }
    
    // 切换移动菜单
    const toggleMobileMenu = () => {
      uiStore.toggleModal('mobileMenu')
    }
    
    // 退出登录
    const logout = async () => {
      await authStore.logout()
      showUserMenu.value = false
      router.push('/')
    }
    
    // 监听搜索关键词变化
    // watch(searchKeyword, (newVal) => {
    //   uiStore.setSearchKeyword(newVal)
    //   fetchSearchSuggestions(newVal)
    // })
    
    // 监听搜索状态变化
    // watch(searchOpen, (newVal) => {
    //   if (!newVal) {
    //     searchKeyword.value = ''
    //     searchSuggestions.value = []
    //   }
    // })
    
    // 生命周期钩子
    onMounted(() => {
      window.addEventListener('scroll', handleScroll)
      document.addEventListener('click', handleClickOutside)
    })
    
    onUnmounted(() => {
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('click', handleClickOutside)
    })
    
    return {
      // 状态
      isScrolled,
      showUserMenu,
      searchKeyword,
      searchSuggestions,
      
      // 计算属性
      isMobile,
      isLoggedIn,
      username,
      userAvatar,
      themeIcon,
      searchOpen,
      blogTitle,
      navItems,
      
      // 方法
      isActive,
      performSearch,
      goToArticle,
      toggleUserMenu,
      toggleSearch,
      closeSearch,
      toggleTheme,
      toggleMobileMenu,
      logout
    }
  }
}
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: var(--header-bg);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.app-header.scrolled {
  background: var(--header-bg-scrolled);
  box-shadow: var(--shadow-sm);
}

.container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 60px;
}

.logo {
  text-decoration: none;
  color: var(--text-primary);
}

.logo h1 {
  font-size: 1.5rem;
  font-weight: bold;
  margin: 0;
}

.main-nav {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-link {
  text-decoration: none;
  color: var(--text-secondary);
  padding: 8px 12px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.nav-link:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.nav-link.active {
  color: var(--primary-color);
  font-weight: 500;
}

.nav-icon {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.nav-icon:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.user-menu {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 20px;
  transition: all 0.2s ease;
}

.user-btn:hover {
  background: var(--bg-hover);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.username {
  font-size: 0.9rem;
  color: var(--text-primary);
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  min-width: 200px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  margin-top: 8px;
  z-index: 100;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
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

.dropdown-divider {
  height: 1px;
  background: var(--border-color);
  margin: 4px 0;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.btn-outline {
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  background: transparent;
}

.btn-outline:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.btn-primary {
  background: var(--primary-color);
  color: white;
  border: none;
}

.btn-primary:hover {
  background: var(--primary-dark);
}

/* 搜索框样式 */
.search-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 1001;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 100px;
}

.search-container {
  width: 90%;
  max-width: 600px;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--bg-primary);
  border-radius: 8px;
  padding: 16px;
}

.search-input-wrapper i {
  color: var(--text-secondary);
  margin-right: 12px;
}

.search-input-wrapper input {
  flex: 1;
  border: none;
  background: none;
  color: var(--text-primary);
  font-size: 1.1rem;
  outline: none;
}

.search-input-wrapper input::placeholder {
  color: var(--text-tertiary);
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px;
  margin-left: 12px;
}

.search-suggestions {
  background: var(--bg-primary);
  border-radius: 8px;
  margin-top: 8px;
  max-height: 300px;
  overflow-y: auto;
}

.suggestion-item {
  padding: 12px 16px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.suggestion-item:hover {
  background: var(--bg-hover);
}

/* 移动端样式 */
.mobile-nav {
  display: flex;
  align-items: center;
}

@media (max-width: 768px) {
  .container {
    padding: 0 16px;
  }
  
  .logo h1 {
    font-size: 1.2rem;
  }
  
  .search-overlay {
    padding-top: 60px;
  }
}
</style>