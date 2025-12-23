<template>
  <div class="pagination-container" :class="[position, { 'compact': compact }]">
    <!-- 总条数和每页条数选择 -->
    <div class="pagination-info" v-if="showInfo">
      <div class="total-items">
        共 <span class="highlight">{{ total }}</span> 条记录
      </div>
      <div class="page-size-selector" v-if="showSizeChanger">
        <span>每页显示：</span>
        <el-select
          :value="localPageSize"
          size="small"
          style="width: 80px"
          @change="handleSizeChange"
        >
          <el-option
            v-for="size in pageSizes"
            :key="size"
            :label="size"
            :value="size"
          />
        </el-select>
      </div>
    </div>
    
    <!-- 分页器 -->
    <div class="pagination-main">
      <!-- 上一页 -->
      <button
        class="pagination-btn prev"
        :disabled="current === 1 || disabled"
        @click="goToPage(current - 1)"
      >
        <i class="fas fa-chevron-left"></i>
        <span v-if="!compact">上一页</span>
      </button>
      
      <!-- 第一页 -->
      <button
        v-if="showFirst"
        class="pagination-btn page-number"
        :class="{ active: current === 1 }"
        :disabled="disabled"
        @click="goToPage(1)"
      >
        1
      </button>
      
      <!-- 前省略号 -->
      <span 
        v-if="showPrevEllipsis" 
        class="pagination-ellipsis"
        @click="jumpToPrevRange"
      >
        <i class="fas fa-more-horizontal"></i>
      </span>
      
      <!-- 页码 -->
      <button
        v-for="page in pages"
        :key="page"
        class="pagination-btn page-number"
        :class="{ 
          active: current === page,
          'current-page': current === page
        }"
        :disabled="disabled"
        @click="goToPage(page)"
      >
        {{ page }}
      </button>
      
      <!-- 后省略号 -->
      <span 
        v-if="showNextEllipsis" 
        class="pagination-ellipsis"
        @click="jumpToNextRange"
      >
        <i class="fas fa-more-horizontal"></i>
      </span>
      
      <!-- 最后一页 -->
      <button
        v-if="showLast"
        class="pagination-btn page-number"
        :class="{ active: current === pageCount }"
        :disabled="disabled"
        @click="goToPage(pageCount)"
      >
        {{ pageCount }}
      </button>
      
      <!-- 下一页 -->
      <button
        class="pagination-btn next"
        :disabled="current === pageCount || disabled"
        @click="goToPage(current + 1)"
      >
        <span v-if="!compact">下一页</span>
        <i class="fas fa-chevron-right"></i>
      </button>
      
      <!-- 快速跳转 -->
      <div class="quick-jump" v-if="showQuickJumper">
        <span>跳至</span>
        <el-input
          v-model.number="jumpPage"
          type="number"
          :min="1"
          :max="pageCount"
          size="small"
          style="width: 60px"
          @keyup.enter="handleJump"
        />
        <span>页</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  // 当前页码
  current: {
    type: Number,
    default: 1
  },
  // 每页条数
  pageSize: {
    type: Number,
    default: 10
  },
  // 总条数
  total: {
    type: Number,
    default: 0
  },
  // 每页条数选项
  pageSizes: {
    type: Array,
    default: () => [10, 20, 50, 100]
  },
  // 是否显示每页条数选择器
  showSizeChanger: {
    type: Boolean,
    default: false
  },
  // 是否显示快速跳转
  showQuickJumper: {
    type: Boolean,
    default: false
  },
  // 是否显示总条数信息
  showInfo: {
    type: Boolean,
    default: false
  },
  // 是否显示第一页按钮
  showFirst: {
    type: Boolean,
    default: true
  },
  // 是否显示最后一页按钮
  showLast: {
    type: Boolean,
    default: true
  },
  // 页码显示数量
  pageCountDisplay: {
    type: Number,
    default: 7
  },
  // 是否紧凑模式
  compact: {
    type: Boolean,
    default: false
  },
  // 分页位置
  position: {
    type: String,
    default: 'center',
    validator: (value) => ['left', 'center', 'right'].includes(value)
  },
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:current', 'update:pageSize', 'change', 'size-change'])

// 本地状态
const localCurrent = ref(props.current)
const localPageSize = ref(props.pageSize)
const jumpPage = ref(null)

// 计算总页数
const pageCount = computed(() => {
  if (props.total === 0) return 0
  return Math.ceil(props.total / localPageSize.value)
})

// 计算显示的页码范围
const pageRange = computed(() => {
  const halfDisplay = Math.floor(props.pageCountDisplay / 2)
  let start = Math.max(1, localCurrent.value - halfDisplay)
  let end = Math.min(pageCount.value, start + props.pageCountDisplay - 1)
  
  // 调整起始位置
  if (end - start + 1 < props.pageCountDisplay) {
    start = Math.max(1, end - props.pageCountDisplay + 1)
  }
  
  // 确保显示足够的页码
  if (pageCount.value <= props.pageCountDisplay) {
    start = 1
    end = pageCount.value
  }
  
  return { start, end }
})

// 显示的页码数组
const pages = computed(() => {
  const { start, end } = pageRange.value
  const pages = []
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// 是否显示前省略号
const showPrevEllipsis = computed(() => {
  return pageRange.value.start > 2
})

// 是否显示后省略号
const showNextEllipsis = computed(() => {
  return pageRange.value.end < pageCount.value - 1
})

// 监听props变化
watch(() => props.current, (newVal) => {
  localCurrent.value = newVal
})

watch(() => props.pageSize, (newVal) => {
  localPageSize.value = newVal
})

watch(() => props.total, () => {
  // 如果总条数变化导致当前页超出范围，回到第一页
  if (localCurrent.value > pageCount.value && pageCount.value > 0) {
    goToPage(1)
  }
})

// 跳转到指定页
const goToPage = (page) => {
  if (page < 1 || page > pageCount.value || page === localCurrent.value || props.disabled) {
    return
  }
  
  localCurrent.value = page
  emit('update:current', page)
  emit('change', page, localPageSize.value)
  scrollToTop()
}

// 每页条数变化
const handleSizeChange = (size) => {
  localPageSize.value = size
  emit('update:pageSize', size)
  emit('size-change', size)
  
  // 重新计算当前页
  const newPageCount = Math.ceil(props.total / size)
  if (localCurrent.value > newPageCount && newPageCount > 0) {
    localCurrent.value = newPageCount
    emit('update:current', localCurrent.value)
  }
  
  emit('change', localCurrent.value, size)
}

// 快速跳转
const handleJump = () => {
  if (!jumpPage.value || jumpPage.value < 1 || jumpPage.value > pageCount.value) {
    return
  }
  
  goToPage(jumpPage.value)
  jumpPage.value = null
}

// 跳转到前一个范围
const jumpToPrevRange = () => {
  const jumpPage = Math.max(1, localCurrent.value - props.pageCountDisplay)
  goToPage(jumpPage)
}

// 跳转到后一个范围
const jumpToNextRange = () => {
  const jumpPage = Math.min(pageCount.value, localCurrent.value + props.pageCountDisplay)
  goToPage(jumpPage)
}

// 滚动到顶部
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// 上一页
const prevPage = () => {
  goToPage(localCurrent.value - 1)
}

// 下一页
const nextPage = () => {
  goToPage(localCurrent.value + 1)
}

// 暴露方法给父组件
defineExpose({
  prevPage,
  nextPage,
  goToPage,
  current: localCurrent,
  pageSize: localPageSize
})

onMounted(() => {
  // 初始化本地状态
  localCurrent.value = props.current
  localPageSize.value = props.pageSize
})
</script>

<style scoped>
.pagination-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.pagination-container.compact {
  gap: 8px;
}

/* 位置 */
.pagination-container.left {
  align-items: flex-start;
}

.pagination-container.center {
  align-items: center;
}

.pagination-container.right {
  align-items: flex-end;
}

/* 信息区域 */
.pagination-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 20px;
}

.total-items {
  color: var(--text-secondary);
}

.total-items .highlight {
  color: var(--primary-color);
  font-weight: 500;
  margin: 0 4px;
}

.page-size-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
}

/* 分页器主体 */
.pagination-main {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  color: var(--text-primary);
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  user-select: none;
}

.pagination-btn:hover:not(:disabled) {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-btn.prev,
.pagination-btn.next {
  gap: 4px;
}

.pagination-btn.prev i,
.pagination-btn.next i {
  font-size: 12px;
}

.pagination-btn.page-number {
  min-width: 32px;
  padding: 0;
}

.pagination-btn.page-number.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
  font-weight: 500;
}

.pagination-btn.page-number.current-page {
  position: relative;
  font-weight: 500;
}

.pagination-btn.page-number.current-page::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background: var(--primary-color);
  border-radius: 1px;
}

/* 省略号 */
.pagination-ellipsis {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--text-tertiary);
  cursor: pointer;
  user-select: none;
}

.pagination-ellipsis:hover {
  color: var(--primary-color);
}

.pagination-ellipsis i {
  font-size: 16px;
}

/* 快速跳转 */
.quick-jump {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 16px;
  color: var(--text-secondary);
}

.quick-jump :deep(.el-input) {
  --el-input-border-color: var(--border-color);
  --el-input-bg-color: var(--bg-primary);
  --el-input-text-color: var(--text-primary);
}

.quick-jump :deep(.el-input__inner) {
  text-align: center;
}

/* 响应式 */
@media (max-width: 768px) {
  .pagination-container {
    gap: 12px;
  }
  
  .pagination-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .pagination-main {
    gap: 2px;
  }
  
  .pagination-btn {
    min-width: 28px;
    height: 28px;
    font-size: 13px;
  }
  
  .pagination-btn.prev,
  .pagination-btn.next {
    padding: 0 6px;
  }
  
  .pagination-btn.prev span,
  .pagination-btn.next span {
    display: none;
  }
  
  .pagination-ellipsis {
    width: 28px;
    height: 28px;
  }
  
  .quick-jump {
    display: none;
  }
}

@media (max-width: 480px) {
  .pagination-container {
    padding: 16px 0;
  }
  
  .pagination-main {
    justify-content: center;
  }
  
  .pagination-btn {
    min-width: 24px;
    height: 24px;
    font-size: 12px;
  }
  
  .pagination-ellipsis {
    width: 24px;
    height: 24px;
  }
  
  .show-first-last {
    display: none;
  }
}
</style>

<style>
/* 覆盖Element Plus样式 */
.pagination-container .el-select {
  --el-border-color-hover: var(--primary-color);
}

.pagination-container .el-input__wrapper {
  background: var(--bg-primary);
  border-color: var(--border-color);
  box-shadow: none;
}

.pagination-container .el-input__wrapper:hover {
  border-color: var(--primary-color);
}

.pagination-container .el-input__wrapper.is-focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 1px var(--primary-color) inset;
}

.dark-mode .pagination-container .el-input__inner {
  color: var(--text-primary);
}

.dark-mode .pagination-container .el-select-dropdown {
  background: var(--bg-primary);
  border-color: var(--border-color);
}

.dark-mode .pagination-container .el-select-dropdown__item {
  color: var(--text-primary);
}

.dark-mode .pagination-container .el-select-dropdown__item.hover,
.dark-mode .pagination-container .el-select-dropdown__item:hover {
  background: var(--bg-hover);
}
</style>