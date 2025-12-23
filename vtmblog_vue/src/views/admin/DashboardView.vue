<template>
  <div class="dashboard-container">
    <h2 class="dashboard-title">仪表板</h2>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card article-card">
          <el-icon class="stat-icon">
            <Document />
          </el-icon>
          <div class="stat-content">
            <div class="stat-number">{{ stats.articles }}</div>
            <div class="stat-label">文章总数</div>
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card comment-card">
          <el-icon class="stat-icon">
            <ChatDotSquare />
          </el-icon>
          <div class="stat-content">
            <div class="stat-number">{{ stats.comments }}</div>
            <div class="stat-label">评论总数</div>
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card category-card">
          <el-icon class="stat-icon">
            <Folder />
          </el-icon>
          <div class="stat-content">
            <div class="stat-number">{{ stats.categories }}</div>
            <div class="stat-label">分类数量</div>
          </div>
        </div>
      </el-col>
      
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card view-card">
          <el-icon class="stat-icon">
            <View />
          </el-icon>
          <div class="stat-content">
            <div class="stat-number">{{ stats.views }}</div>
            <div class="stat-label">总访问量</div>
          </div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 主要内容区 -->
    <el-row :gutter="20" class="main-content">
      <!-- 左边：最近文章 -->
      <el-col :xs="24" :lg="16">
        <el-card class="recent-articles">
          <template #header>
            <div class="card-header">
              <span>最近文章</span>
              <el-button type="primary" text @click="goToArticles">
                查看更多
              </el-button>
            </div>
          </template>
          
          <el-table :data="recentArticles" style="width: 100%">
            <el-table-column prop="title" label="标题" width="300">
              <template #default="{ row }">
                <router-link 
                  :to="{ name: 'ArticleDetail', params: { id: row.id } }"
                  class="article-title"
                >
                  {{ row.title }}
                </router-link>
              </template>
            </el-table-column>
            <el-table-column prop="category" label="分类" width="120" />
            <el-table-column prop="views" label="浏览" width="80" />
            <el-table-column prop="comments" label="评论" width="80" />
            <el-table-column prop="createdAt" label="发布时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  @click="editArticle(row.id)"
                >
                  编辑
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
        
        <!-- 访问统计 -->
        <el-card class="visit-stats">
          <template #header>
            <div class="card-header">
              <span>访问统计</span>
              <el-select v-model="visitRange" @change="loadVisitStats">
                <el-option label="最近7天" value="7days" />
                <el-option label="最近30天" value="30days" />
                <el-option label="最近90天" value="90days" />
              </el-select>
            </div>
          </template>
          
          <div v-if="visitData.length > 0" style="height: 300px">
            <!-- 这里可以接入ECharts图表 -->
            <div class="chart-placeholder">
              <el-icon :size="40" color="#909399">
                <PieChart />
              </el-icon>
              <p>访问统计图表</p>
            </div>
          </div>
          <el-empty v-else description="暂无访问数据" />
        </el-card>
      </el-col>
      
      <!-- 右边：快速操作和系统信息 -->
      <el-col :xs="24" :lg="8">
        <!-- 快速操作 -->
        <el-card class="quick-actions">
          <template #header>
            <span>快速操作</span>
          </template>
          
          <div class="action-buttons">
            <el-button
              type="primary"
              icon="Edit"
              @click="goToCreateArticle"
              class="action-btn"
            >
              写文章
            </el-button>
            <el-button
              type="success"
              icon="Folder"
              @click="goToCategories"
              class="action-btn"
            >
              管理分类
            </el-button>
            <el-button
              type="info"
              icon="Picture"
              @click="goToMedia"
              class="action-btn"
            >
              媒体库
            </el-button>
            <el-button
              type="warning"
              icon="Setting"
              @click="goToSettings"
              class="action-btn"
            >
              系统设置
            </el-button>
          </div>
        </el-card>
        
        <!-- 最新评论 -->
        <el-card class="recent-comments">
          <template #header>
            <div class="card-header">
              <span>最新评论</span>
              <el-button type="primary" text @click="goToComments">
                查看更多
              </el-button>
            </div>
          </template>
          
          <div v-if="recentComments.length > 0" class="comment-list">
            <div
              v-for="comment in recentComments"
              :key="comment.id"
              class="comment-item"
            >
              <div class="comment-header">
                <span class="comment-author">{{ comment.author }}</span>
                <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
              </div>
              <div class="comment-content">{{ comment.content }}</div>
              <div class="comment-article">
                文章：{{ comment.articleTitle }}
              </div>
              <div class="comment-actions">
                <el-button size="small" @click="replyComment(comment.id)">
                  回复
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  @click="deleteComment(comment.id)"
                >
                  删除
                </el-button>
              </div>
            </div>
          </div>
          <el-empty v-else description="暂无评论" />
        </el-card>
        
        <!-- 系统信息 -->
        <el-card class="system-info">
          <template #header>
            <span>系统信息</span>
          </template>
          
          <div class="info-item">
            <span class="info-label">博客版本：</span>
            <span class="info-value">{{ systemInfo.version }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Vue版本：</span>
            <span class="info-value">{{ systemInfo.vueVersion }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">最后登录：</span>
            <span class="info-value">{{ formatTime(systemInfo.lastLogin) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">服务器时间：</span>
            <span class="info-value">{{ currentTime }}</span>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  ChatDotSquare,
  Folder,
  View,
  PieChart,
  Edit,
  Picture,
  Setting
} from '@element-plus/icons-vue'
import {
  getDashboardStats,
  getRecentArticles,
  getRecentComments,
  deleteComment
} from '@/api/admin'

const router = useRouter()

// 统计数据
const stats = reactive({
  articles: 0,
  comments: 0,
  categories: 0,
  views: 0
})

// 最近文章
const recentArticles = ref([])

// 最近评论
const recentComments = ref([])

// 访问统计
const visitRange = ref('7days')
const visitData = ref([])

// 系统信息
const systemInfo = reactive({
  version: '1.0.0',
  vueVersion: '3.2.0',
  lastLogin: new Date()
})

// 当前时间
const currentTime = ref('')
let timer = null

// 加载数据
const loadDashboardData = async () => {
  try {
    // 加载统计数据
    const statsData = await getDashboardStats()
    Object.assign(stats, statsData)
    
    // 加载最近文章
    const articlesData = await getRecentArticles({ limit: 5 })
    recentArticles.value = articlesData
    
    // 加载最近评论
    const commentsData = await getRecentComments({ limit: 5 })
    recentComments.value = commentsData
  } catch (error) {
    console.error('加载仪表板数据失败:', error)
  }
}

// 加载访问统计
const loadVisitStats = async () => {
  try {
    // 这里应该调用访问统计接口
    // visitData.value = await getVisitStats({ range: visitRange.value })
  } catch (error) {
    console.error('加载访问统计失败:', error)
  }
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 格式化时间
const formatTime = (date) => {
  return new Date(date).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 更新时间
const updateCurrentTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })
}

// 导航方法
const goToArticles = () => {
  router.push({ name: 'ArticleListAdmin' })
}

const goToCreateArticle = () => {
  router.push({ name: 'ArticleCreate' })
}

const goToCategories = () => {
  router.push({ name: 'CategoryList' })
}

const goToMedia = () => {
  router.push({ name: 'MediaList' })
}

const goToSettings = () => {
  router.push({ name: 'Settings' })
}

const goToComments = () => {
  router.push({ name: 'CommentList' })
}

const editArticle = (id) => {
  router.push({ name: 'ArticleEdit', params: { id } })
}

// 评论操作
const replyComment = (id) => {
  console.log('回复评论:', id)
  // 实现回复逻辑
}

const deleteComment = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
      type: 'warning'
    })
    
    await deleteComment(id)
    ElMessage.success('删除成功')
    loadDashboardData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadDashboardData()
  loadVisitStats()
  
  // 启动定时器更新当前时间
  updateCurrentTime()
  timer = setInterval(updateCurrentTime, 1000)
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.dashboard-title {
  margin-bottom: 20px;
  color: #303133;
}

/* 统计卡片样式 */
.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  border-radius: 8px;
  color: white;
  margin-bottom: 20px;
}

.stat-icon {
  font-size: 40px;
  margin-right: 20px;
  opacity: 0.9;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.article-card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
.comment-card { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
.category-card { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
.view-card { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }

/* 卡片公共样式 */
.main-content {
  margin-top: 20px;
}

.el-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 文章标题链接 */
.article-title {
  color: #409eff;
  text-decoration: none;
}

.article-title:hover {
  text-decoration: underline;
}

/* 图表占位符 */
.chart-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
}

/* 快速操作按钮 */
.action-buttons {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.action-btn {
  height: 80px;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.action-btn .el-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

/* 评论列表 */
.comment-list {
  max-height: 400px;
  overflow-y: auto;
}

.comment-item {
  padding: 15px;
  border-bottom: 1px solid #ebeef5;
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.comment-author {
  font-weight: bold;
  color: #303133;
}

.comment-time {
  color: #909399;
  font-size: 12px;
}

.comment-content {
  color: #606266;
  margin-bottom: 8px;
  line-height: 1.5;
}

.comment-article {
  color: #409eff;
  font-size: 12px;
  margin-bottom: 8px;
}

.comment-actions {
  text-align: right;
}

/* 系统信息 */
.info-item {
  padding: 8px 0;
  border-bottom: 1px dashed #ebeef5;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  color: #909399;
}

.info-value {
  color: #303133;
  float: right;
}
</style>