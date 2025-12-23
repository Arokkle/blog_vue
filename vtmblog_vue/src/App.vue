<template>
  <div id="app" :class="theme">
    <!-- 导航栏 -->
    <AppHeader v-if="!hideHeader" />
    
    <!-- 侧边栏（移动端） -->
    <MobileSidebar v-if="isMobile" />
    
    <!-- 主内容区域 -->
    <main class="main-content" :class="{ 'admin-layout': isAdminRoute }">
      <RouterView v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </main>
    
    <!-- 页脚 -->
    <AppFooter v-if="!hideFooter" />
    
    <!-- 全局加载提示 -->
    <GlobalLoading v-if="globalLoading" />
    
    <!-- 全局通知 -->
    <NotificationContainer />
    
    <!-- 返回顶部按钮 -->
    <BackToTop v-if="showBackToTop" />
  </div>
</template>

<script>
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUIStore } from './store/uiStore'
import { useAuthStore } from './store/authStore'
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'
import GlobalLoading from './components/common/GlobalLoading.vue'
import NotificationContainer from './components/common/NotificationContainer.vue'
import BackToTop from './components/common/BackToTop.vue'

export default {
  name: 'App',
  components: {
    AppHeader,
    AppFooter,
    GlobalLoading,
    NotificationContainer,
    BackToTop
  },
  setup() {
    const route = useRoute()
    const uiStore = useUIStore()
    const authStore = useAuthStore()
    
    // 响应式数据
    const isMobile = ref(false)
    const showBackToTop = ref(false)
    const scrollPosition = ref(0)
    
    // 计算属性
    const theme = computed(() => uiStore.theme)
    const globalLoading = computed(() => uiStore.globalLoading)
    const isAdminRoute = computed(() => route.path.startsWith('/admin'))
    const hideHeader = computed(() => route.meta.hideHeader || false)
    const hideFooter = computed(() => route.meta.hideFooter || false)
     
    // 滚动处理
    const handleScroll = () => {
      scrollPosition.value = window.scrollY
      showBackToTop.value = scrollPosition.value > 300
    }
    
    // 检查登录状态
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token')
      if (token && !authStore.isLoggedIn) {
        try {
          await authStore.fetchCurrentUser()
        } catch (error) {
          console.log('自动登录失败:', error)
        }
      }
    }
    
    // 生命周期钩子
    onMounted(() => {
      checkAuth()
      window.addEventListener('scroll', handleScroll)
      
      // 设置主题
      const savedTheme = localStorage.getItem('theme') || 'light'
      uiStore.setTheme(savedTheme)
    })
    
    onUnmounted(() => {
      window.removeEventListener('resize', checkMobile)
      window.removeEventListener('scroll', handleScroll)
    })
    
    // 监听路由变化
    watch(() => route.path, (newPath) => {
      // 滚动到顶部
      window.scrollTo(0, 0)
      
      // 更新页面标题
      if (route.meta.title) {
        document.title = `${route.meta.title} - 个人博客`
      } else {
        document.title = '个人博客'
      }
    })
    
    return {
      theme,
      globalLoading,
      showBackToTop,
      isAdminRoute,
      hideHeader,
      hideFooter
    }
  }
}
</script>

<style>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  transition: background-color 0.3s, color 0.3s;
}

#app.light {
  background-color: #f8f9fa;
  color: #333;
}

#app.dark {
  background-color: #1a1a1a;
  color: #f0f0f0;
}

.main-content {
  flex: 1;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.main-content.admin-layout {
  padding: 0;
  max-width: 100%;
}

/* 页面过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-content {
    padding: 10px;
  }
}
</style>