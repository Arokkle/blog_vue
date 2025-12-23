<template>
  <div class="article-edit-container">
    <div class="edit-header">
      <h2>编辑文章</h2>
      <div class="action-buttons">
        <el-button @click="goBack">返回</el-button>
        <el-button type="info" @click="saveDraft">保存草稿</el-button>
        <el-button type="primary" @click="updateArticle">更新</el-button>
      </div>
    </div>
    
    <el-card v-loading="loading">
      <!-- 使用与 ArticleCreateView 相同的表单结构 -->
      <!-- 这里应该复用 ArticleCreateView 的表单 -->
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getArticleById, updateArticle } from '@/api/admin/articles'

const route = useRoute()
const router = useRouter()
const loading = ref(false)

const loadArticle = async () => {
  try {
    loading.value = true
    const id = route.params.id
    const article = await getArticleById(id)
    // 填充表单数据
  } catch (error) {
    console.error('加载文章失败:', error)
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

const updateArticle = async () => {
  try {
    // 更新文章逻辑
    ElMessage.success('更新成功')
    router.push({ name: 'ArticleListAdmin' })
  } catch (error) {
    ElMessage.error('更新失败')
  }
}

onMounted(() => {
  loadArticle()
})
</script>