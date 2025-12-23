<template>
  <div class="notification-container" :class="position">
    <transition-group name="notification-slide" tag="div">
      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="notification"
        :class="[
          `notification-${notification.type}`,
          { 'notification-closing': notification.closing }
        ]"
        @mouseenter="pauseTimeout(notification)"
        @mouseleave="resumeTimeout(notification)"
      >
        <!-- 图标 -->
        <div class="notification-icon">
          <i :class="getIcon(notification.type)"></i>
        </div>
        
        <!-- 内容 -->
        <div class="notification-content">
          <div class="notification-title" v-if="notification.title">
            {{ notification.title }}
          </div>
          <div class="notification-message">
            {{ notification.message }}
          </div>
          
          <!-- 进度条 -->
          <div 
            v-if="notification.progress !== undefined" 
            class="notification-progress"
          >
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: notification.progress + '%' }"
              ></div>
            </div>
            <span class="progress-text">{{ notification.progress }}%</span>
          </div>
          
          <!-- 操作按钮 -->
          <div class="notification-actions" v-if="notification.actions">
            <button
              v-for="action in notification.actions"
              :key="action.text"
              class="action-btn"
              :class="action.type"
              @click="handleAction(notification, action)"
            >
              {{ action.text }}
            </button>
          </div>
        </div>
        
        <!-- 关闭按钮 -->
        <button
          v-if="notification.dismissible"
          class="notification-close"
          @click="removeNotification(notification.id)"
        >
          <i class="fas fa-close"></i>
        </button>
        
        <!-- 倒计时条 -->
        <div
          v-if="notification.duration > 0"
          class="notification-timer"
          :style="{ animationDuration: notification.duration + 'ms' }"
        ></div>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useUIStore } from '../../store/uiStore'

const uiStore = useUIStore()

// 计算属性
const notifications = computed(() => uiStore.notifications)
const position = computed(() => uiStore.notificationPosition || 'top-right')

// 获取图标
const getIcon = (type) => {
  const icons = {
    success: 'fas fa-check-circle',
    error: 'fas fa-x-circle',
    warning: 'fas fa-alert-circle',
    info: 'fas fa-info-circle',
    loading: 'fas fa-loader'
  }
  return icons[type] || 'fas fa-bell'
}

// 暂停通知超时
const pauseTimeout = (notification) => {
  if (notification.timeoutId && notification.duration > 0) {
    clearTimeout(notification.timeoutId)
    notification.timeoutId = null
    notification.paused = true
  }
}

// 恢复通知超时
const resumeTimeout = (notification) => {
  if (notification.paused && notification.duration > 0) {
    notification.timeoutId = setTimeout(() => {
      removeNotification(notification.id)
    }, notification.duration)
    notification.paused = false
  }
}

// 处理操作按钮
const handleAction = (notification, action) => {
  if (action.handler) {
    action.handler(notification)
  }
  
  if (action.dismiss) {
    removeNotification(notification.id)
  }
}

// 移除通知
const removeNotification = (id) => {
  uiStore.removeNotification(id)
}

// 监听 Esc 键关闭所有通知
const handleEscapeKey = (event) => {
  if (event.key === 'Escape') {
    uiStore.clearNotifications()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleEscapeKey)
})
</script>

<style scoped>
.notification-container {
  position: fixed;
  z-index: 9998;
  max-width: 400px;
  pointer-events: none;
}

/* 位置 */
.notification-container.top-right {
  top: 20px;
  right: 20px;
}

.notification-container.top-left {
  top: 20px;
  left: 20px;
}

.notification-container.bottom-right {
  bottom: 20px;
  right: 20px;
}

.notification-container.bottom-left {
  bottom: 20px;
  left: 20px;
}

.notification-container.top-center {
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
}

.notification-container.bottom-center {
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
}

/* 单个通知 */
.notification {
  position: relative;
  width: 100%;
  margin-bottom: 12px;
  background: var(--notification-bg);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
  display: flex;
  align-items: flex-start;
  pointer-events: auto;
  overflow: hidden;
  transition: all 0.3s ease;
}

/* 通知类型 */
.notification-success {
  border-left: 4px solid var(--success-color);
}

.notification-error {
  border-left: 4px solid var(--error-color);
}

.notification-warning {
  border-left: 4px solid var(--warning-color);
}

.notification-info {
  border-left: 4px solid var(--info-color);
}

.notification-loading {
  border-left: 4px solid var(--primary-color);
}

/* 图标 */
.notification-icon {
  padding: 16px 0 16px 16px;
  display: flex;
  align-items: flex-start;
}

.notification-icon i {
  font-size: 1.2rem;
}

.notification-success .notification-icon i {
  color: var(--success-color);
}

.notification-error .notification-icon i {
  color: var(--error-color);
}

.notification-warning .notification-icon i {
  color: var(--warning-color);
}

.notification-info .notification-icon i {
  color: var(--info-color);
}

.notification-loading .notification-icon i {
  color: var(--primary-color);
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 内容 */
.notification-content {
  flex: 1;
  padding: 16px;
}

.notification-title {
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
  font-size: 1rem;
}

.notification-message {
  color: var(--text-secondary);
  font-size: 0.95rem;
  line-height: 1.5;
}

/* 进度条 */
.notification-progress {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: var(--bg-tertiary);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--primary-color);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.85rem;
  color: var(--text-secondary);
  min-width: 40px;
}

/* 操作按钮 */
.notification-actions {
  margin-top: 12px;
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn.primary {
  background: var(--primary-color);
  color: white;
}

.action-btn.primary:hover {
  background: var(--primary-dark);
}

.action-btn.secondary {
  background: var(--bg-hover);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.action-btn.secondary:hover {
  background: var(--bg-hover-dark);
}

.action-btn.danger {
  background: transparent;
  color: var(--error-color);
  border: 1px solid var(--error-color);
}

.action-btn.danger:hover {
  background: var(--error-color);
  color: white;
}

/* 关闭按钮 */
.notification-close {
  padding: 8px;
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: flex-start;
}

.notification-close:hover {
  color: var(--text-primary);
}

/* 倒计时条 */
.notification-timer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--primary-color);
  animation: timer linear forwards;
}

.notification-success .notification-timer {
  background: var(--success-color);
}

.notification-error .notification-timer {
  background: var(--error-color);
}

.notification-warning .notification-timer {
  background: var(--warning-color);
}

.notification-info .notification-timer {
  background: var(--info-color);
}

@keyframes timer {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}

/* 过渡动画 */
.notification-slide-enter-active,
.notification-slide-leave-active {
  transition: all 0.3s ease;
}

.notification-slide-enter-from,
.notification-slide-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

.notification-slide-enter-to,
.notification-slide-leave-from {
  opacity: 1;
  transform: translateX(0);
}

.notification-slide-move {
  transition: transform 0.3s ease;
}

/* 响应式 */
@media (max-width: 768px) {
  .notification-container {
    max-width: calc(100% - 32px);
  }
  
  .notification-container.top-right,
  .notification-container.top-left,
  .notification-container.bottom-right,
  .notification-container.bottom-left {
    left: 16px;
    right: 16px;
  }
  
  .notification-container.top-center,
  .notification-container.bottom-center {
    left: 16px;
    right: 16px;
    transform: none;
  }
  
  .notification {
    margin-bottom: 8px;
  }
  
  .notification-content {
    padding: 12px;
  }
  
  .notification-icon {
    padding: 12px 0 12px 12px;
  }
}
</style>