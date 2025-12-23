<template>
  <div class="article-list-container">
    <div class="list-header">
      <h2>文章管理</h2>
      <el-button type="primary" icon="Plus" @click="goToCreate">
        发布文章
      </el-button>
    </div>
    
    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="文章标题">
          <el-input
            v-model="filterForm.title"
            placeholder="请输入文章标题"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="文章分类">
          <el-select
            v-model="filterForm.categoryId"
            placeholder="请选择分类"
            clearable
          >
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="文章状态">
          <el-select
            v-model="filterForm.status"
            placeholder="请选择状态"
            clearable
          >
            <el-option label="已发布" value="published" />
            <el-option label="草稿" value="draft" />
            <el-option label="待审核" value="pending" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="loadArticles">
            搜索
          </el-button>
          <el-button @click="resetFilter">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 文章列表 -->
    <el-card>
      <el-table
        :data="articles"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="title" label="文章标题" min-width="200">
          <template #default="{ row }">
            <div class="article-title">
              <router-link
                :to="{ name: 'ArticleDetail', params: { id: row.id } }"
                target="_blank"
                class="title-link"
              >
                {{ row.title }}
              </router-link>
              <el-tag
                v-if="row.status === 'draft'"
                size="small"
                type="info"
              >
                草稿
              </el-tag>
              <el-tag
                v-else-if="row.status === 'pending'"
                size="small"
                type="warning"
              >
                待审核
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="category" label="分类" width="120" />
        
        <el-table-column prop="views" label="浏览" width="80" align="center">
          <template #default="{ row }">
            <span class="views-count">{{ row.views }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="comments" label="评论" width="80" align="center">
          <template #default="{ row }">
            <span class="comments-count">{{ row.comments }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="author" label="作者" width="100" />
        
        <el-table-column prop="createdAt" label="发布时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="editArticle(row.id)"
            >
              编辑
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="toggleStatus(row)"
              v-if="row.status !== 'published'"
            >
              发布
            </el-button>
            <el-button
              type="info"
              size="small"
              @click="toggleStatus(row)"
              v-else
            >
              下架
            </el-button>
            <el-popconfirm
              title="确定要删除这篇文章吗？"
              @confirm="deleteArticle(row.id)"
            >
              <template #reference>
                <el-button type="danger" size="small">
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
      <!-- 批量操作 -->
      <div class="batch-actions" v-if="selectedArticles.length > 0">
        <span class="selected-count">
          已选择 {{ selectedArticles.length }} 项
        </span>
        <el-button
          type="danger"
          size="small"
          @click="batchDelete"
        >
          批量删除
        </el-button>
        <el-button
          type="success"
          size="small"
          @click="batchPublish"
        >
          批量发布
        </el-button>
        <el-button
          type="info"
          size="small"
          @click="batchUnpublish"
        >
          批量下架
        </el-button>
        <el-button
          size="small"
          @click="clearSelection"
        >
          取消选择
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getArticles,
  deleteArticle,
  updateArticleStatus,
  batchDeleteArticles,
  batchUpdateArticlesStatus,
  getCategories
} from '@/api/admin/articles'

const router = useRouter()
const loading = ref(false)

// 筛选表单
const filterForm = reactive({
  title: '',
  categoryId: '',
  status: ''
})

// 分类列表
const categories = ref([])

// 文章列表
const articles = ref([])

// 选中的文章
const selectedArticles = ref([])

// 分页配置
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 加载文章列表
const loadArticles = async () => {
  try {
    loading.value = true
    
    const params = {
      page: pagination.current,
      pageSize: pagination.size,
      ...filterForm
    }
    
    const response = await getArticles(params)
    articles.value = response.data
    pagination.total = response.total
  } catch (error) {
    console.error('加载文章列表失败:', error)
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

// 加载分类列表
const loadCategories = async () => {
  try {
    const data = await getCategories()
    categories.value = data
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

// 重置筛选条件
const resetFilter = () => {
  Object.assign(filterForm, {
    title: '',
    categoryId: '',
    status: ''
  })
  loadArticles()
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 分页大小变化
const handleSizeChange = (size) => {
  pagination.size = size
  loadArticles()
}

// 当前页变化
const handleCurrentChange = (page) => {
  pagination.current = page
  loadArticles()
}

// 选择文章
const handleSelectionChange = (selection) => {
  selectedArticles.value = selection.map(item => item.id)
}

// 清空选择
const clearSelection = () => {
  selectedArticles.value = []
}

// 导航到创建页面
const goToCreate = () => {
  router.push({ name: 'ArticleCreate' })
}

// 编辑文章
const editArticle = (id) => {
  router.push({ name: 'ArticleEdit', params: { id } })
}

// 切换文章状态
const toggleStatus = async (article) => {
  try {
    const newStatus = article.status === 'published' ? 'draft' : 'published'
    
    await updateArticleStatus(article.id, newStatus)
    ElMessage.success('操作成功')
    loadArticles()
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败')
  }
}

// 删除文章
const deleteArticle = async (id) => {
  try {
    await deleteArticle(id)
    ElMessage.success('删除成功')
    loadArticles()
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败')
  }
}

// 批量删除
const batchDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除选中的文章吗？', '提示', {
      type: 'warning'
    })
    
    await batchDeleteArticles(selectedArticles.value)
    ElMessage.success('批量删除成功')
    clearSelection()
    loadArticles()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 批量发布
const batchPublish = async () => {
  try {
    await batchUpdateArticlesStatus(selectedArticles.value, 'published')
    ElMessage.success('批量发布成功')
    clearSelection()
    loadArticles()
  } catch (error) {
    console.error('批量发布失败:', error)
    ElMessage.error('操作失败')
  }
}

// 批量下架
const batchUnpublish = async () => {
  try {
    await batchUpdateArticlesStatus(selectedArticles.value, 'draft')
    ElMessage.success('批量下架成功')
    clearSelection()
    loadArticles()
  } catch (error) {
    console.error('批量下架失败:', error)
    ElMessage.error('操作失败')
  }
}

onMounted(() => {
  loadCategories()
  loadArticles()
})
</script>

<style scoped>
.article-list-container {
  padding: 20px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.article-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-link {
  color: #409eff;
  text-decoration: none;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.title-link:hover {
  text-decoration: underline;
}

.views-count,
.comments-count {
  font-weight: bold;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.batch-actions {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 10px;
}

.selected-count {
  color: #409eff;
  margin-right: 10px;
}
</style>