<template>
  <button 
    class="back-to-top" 
    :class="{ 'visible': isVisible, 'scrolling': isScrolling }"
    @click="scrollToTop"
    :title="title"
  >
    <i class="fas fa-arrow-up"></i>
    
    <!-- 进度指示器 -->
    <svg 
      v-if="showProgress" 
      class="progress-ring" 
      width="60" 
      height="60"
    >
      <circle 
        class="progress-ring-circle"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="strokeDashoffset"
        stroke-width="3"
        fill="transparent"
        r="24"
        cx="30"
        cy="30"
      />
    </svg>
    
    <!-- 滚动进度文本 -->
    <span v-if="showProgressText" class="progress-text">
      {{ scrollProgress }}%
    </span>
  </button>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useUIStore } from '../../store/uiStore'

const uiStore = useUIStore()

// 响应式数据
const isVisible = ref(false)
const isScrolling = ref(false)
const scrollProgress = ref(0)
const scrollTimeout = ref(null)

// 配置选项
const config = ref({
  showAfter: 300, // 滚动多少像素后显示
  showProgress: true, // 是否显示进度环
  showProgressText: false, // 是否显示进度文本
  animationDuration: 300, // 滚动动画时长
  title: '返回顶部'
})

// 进度环计算属性
const circumference = computed(() => 2 * Math.PI * 24) // 周长
const strokeDashoffset = computed(() => {
  return circumference.value * (1 - scrollProgress.value / 100)
})

// 计算滚动进度
const calculateScrollProgress = () => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
  
  if (docHeight > 0) {
    scrollProgress.value = Math.round((scrollTop / docHeight) * 100)
  } else {
    scrollProgress.value = 0
  }
  
  // 控制按钮显示
  isVisible.value = scrollTop > config.value.showAfter
}

// 滚动处理
const handleScroll = () => {
  if (!isScrolling.value) {
    isScrolling.value = true
  }
  
  calculateScrollProgress()
  
  // 清除之前的定时器
  if (scrollTimeout.value) {
    clearTimeout(scrollTimeout.value)
  }
  
  // 设置新的定时器
  scrollTimeout.value = setTimeout(() => {
    isScrolling.value = false
  }, 150)
}

// 滚动到顶部
const scrollToTop = () => {
  const startPosition = window.pageYOffset
  const targetPosition = 0
  const distance = targetPosition - startPosition
  const duration = config.value.animationDuration
  let startTime = null
  
  const animation = (currentTime) => {
    if (startTime === null) startTime = currentTime
    const timeElapsed = currentTime - startTime
    const run = easeInOutQuad(timeElapsed, startPosition, distance, duration)
    
    window.scrollTo(0, run)
    
    if (timeElapsed < duration) {
      requestAnimationFrame(animation)
    }
  }
  
  // 缓动函数
  const easeInOutQuad = (t, b, c, d) => {
    t /= d / 2
    if (t < 1) return c / 2 * t * t + b
    t--
    return -c / 2 * (t * (t - 2) - 1) + b
  }
  
  requestAnimationFrame(animation)
}

// 点击外部事件
const handleClickOutside = (event) => {
  const button = document.querySelector('.back-to-top')
  if (button && !button.contains(event.target)) {
    isScrolling.value = false
  }
}

onMounted(() => {
  // 初始化计算
  calculateScrollProgress()
  
  // 监听滚动事件
  window.addEventListener('scroll', handleScroll)
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  // 清理事件监听器
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('click', handleClickOutside)
  
  if (scrollTimeout.value) {
    clearTimeout(scrollTimeout.value)
  }
})
</script>

<style scoped>
.back-to-top {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--back-to-top-bg);
  color: var(--back-to-top-color);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-lg);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s ease;
  z-index: 999;
  overflow: hidden;
}

.back-to-top.visible {
  opacity: 1;
  transform: translateY(0);
}

.back-to-top.scrolling {
  transform: scale(1.1);
  box-shadow: var(--shadow-xl);
}

.back-to-top:hover {
  background: var(--back-to-top-bg-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-xl);
}

.back-to-top:hover.scrolling {
  transform: translateY(-2px) scale(1.1);
}

.back-to-top i {
  font-size: 1.2rem;
  position: relative;
  z-index: 2;
}

/* 进度环 */
.progress-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  transform: rotate(-90deg);
}

.progress-ring-circle {
  stroke: var(--primary-color);
  stroke-linecap: round;
  transition: stroke-dashoffset 0.1s ease;
}

.back-to-top:hover .progress-ring-circle {
  stroke: var(--primary-dark);
}

/* 进度文本 */
.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 0.75rem;
  font-weight: bold;
  color: var(--primary-color);
  z-index: 2;
}

.back-to-top:hover .progress-text {
  color: var(--primary-dark);
}

/* 响应式 */
@media (max-width: 768px) {
  .back-to-top {
    width: 50px;
    height: 50px;
    bottom: 20px;
    right: 20px;
  }
  
  .progress-ring {
    width: 50px;
    height: 50px;
  }
  
  .progress-ring-circle {
    r: 20; /* 调整半径 */
  }
  
  .progress-text {
    font-size: 0.7rem;
  }
}

@media (max-width: 480px) {
  .back-to-top {
    width: 44px;
    height: 44px;
    bottom: 16px;
    right: 16px;
  }
  
  .progress-ring {
    width: 44px;
    height: 44px;
  }
  
  .progress-ring-circle {
    r: 18;
  }
}
</style>