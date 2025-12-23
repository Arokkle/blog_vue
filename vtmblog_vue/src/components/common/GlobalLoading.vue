<template>
  <div class="global-loading" :class="{ 'active': isLoading, 'fullscreen': fullscreen }">
    <div class="loading-content">
      <!-- 加载动画 -->
      <div class="spinner">
        <div class="spinner-ring"></div>
        <div class="spinner-ring"></div>
        <div class="spinner-ring"></div>
        <div class="spinner-ring"></div>
      </div>
      
      <!-- 加载文本 -->
      <div class="loading-text" v-if="loadingText">
        {{ loadingText }}
      </div>
      
      <!-- 进度条 -->
      <div class="loading-progress" v-if="showProgress">
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: progress + '%' }"
          ></div>
        </div>
        <div class="progress-text">{{ progress }}%</div>
      </div>
      
      <!-- 取消按钮 -->
      <button 
        v-if="showCancel" 
        class="cancel-btn"
        @click="handleCancel"
      >
        取消
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useUIStore } from '../../store/uiStore'

const uiStore = useUIStore()

// 计算属性
const isLoading = computed(() => uiStore.loading.isActive)
const loadingText = computed(() => uiStore.loading.text)
const fullscreen = computed(() => uiStore.loading.fullscreen)
const showProgress = computed(() => uiStore.loading.showProgress)
const progress = computed(() => uiStore.loading.progress)
const showCancel = computed(() => uiStore.loading.showCancel)

// 取消加载
const handleCancel = () => {
  if (uiStore.loading.onCancel) {
    uiStore.loading.onCancel()
  }
  uiStore.hideLoading()
}
</script>

<style scoped>
.global-loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  backdrop-filter: blur(5px);
}

.global-loading.active {
  opacity: 1;
  visibility: visible;
}

.global-loading.fullscreen {
  z-index: 99999;
  background: rgba(0, 0, 0, 0.7);
}

.dark-mode .global-loading:not(.fullscreen) {
  background: rgba(0, 0, 0, 0.8);
}

.loading-content {
  text-align: center;
  max-width: 300px;
  padding: 30px;
  background: var(--bg-primary);
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
}

.fullscreen .loading-content {
  background: transparent;
  box-shadow: none;
}

/* 加载动画 */
.spinner {
  display: inline-block;
  position: relative;
  width: 60px;
  height: 60px;
  margin-bottom: 20px;
}

.spinner-ring {
  box-sizing: border-box;
  display: block;
  position: absolute;
  width: 48px;
  height: 48px;
  margin: 6px;
  border: 4px solid var(--primary-color);
  border-radius: 50%;
  animation: spinner-ring 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
  border-color: var(--primary-color) transparent transparent transparent;
}

.spinner-ring:nth-child(1) {
  animation-delay: -0.45s;
}

.spinner-ring:nth-child(2) {
  animation-delay: -0.3s;
}

.spinner-ring:nth-child(3) {
  animation-delay: -0.15s;
}

@keyframes spinner-ring {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.fullscreen .spinner-ring {
  border-color: white transparent transparent transparent;
}

.loading-text {
  font-size: 1rem;
  color: var(--text-primary);
  margin-bottom: 20px;
  font-weight: 500;
}

.fullscreen .loading-text {
  color: white;
}

/* 进度条 */
.loading-progress {
  margin: 20px 0;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: var(--bg-tertiary);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: var(--primary-color);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.fullscreen .progress-bar {
  background: rgba(255, 255, 255, 0.2);
}

.fullscreen .progress-fill {
  background: white;
}

.progress-text {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.fullscreen .progress-text {
  color: white;
}

/* 取消按钮 */
.cancel-btn {
  margin-top: 15px;
  padding: 8px 24px;
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  color: var(--text-primary);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: var(--bg-hover-dark);
  border-color: var(--error-color);
  color: var(--error-color);
}

.fullscreen .cancel-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border-color: rgba(255, 255, 255, 0.3);
}

.fullscreen .cancel-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: white;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .loading-content {
    padding: 20px;
    max-width: 280px;
  }
  
  .spinner {
    width: 50px;
    height: 50px;
  }
  
  .spinner-ring {
    width: 40px;
    height: 40px;
    margin: 5px;
    border-width: 3px;
  }
  
  .loading-text {
    font-size: 0.95rem;
  }
}
</style>