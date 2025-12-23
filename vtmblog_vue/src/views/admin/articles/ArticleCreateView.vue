<template>
  <div class="article-create-container">
    <div class="create-header">
      <h2>发布文章</h2>
      <div class="action-buttons">
        <el-button @click="goBack">返回</el-button>
        <el-button type="info" @click="saveDraft">保存草稿</el-button>
        <el-button type="primary" @click="publishArticle">发布</el-button>
      </div>
    </div>
    
    <el-card>
      <!-- 文章表单 -->
      <el-form
        ref="articleFormRef"
        :model="articleForm"
        :rules="articleRules"
        label-width="80px"
      >
        <el-form-item label="文章标题" prop="title">
          <el-input
            v-model="articleForm.title"
            placeholder="请输入文章标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="文章摘要" prop="summary">
          <el-input
            v-model="articleForm.summary"
            type="textarea"
            :rows="3"
            placeholder="请输入文章摘要"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文章分类" prop="categoryId">
              <el-select
                v-model="articleForm.categoryId"
                placeholder="请选择分类"
                style="width: 100%"
              >
                <el-option
                  v-for="category in categories"
                  :key="category.id"
                  :label="category.name"
                  :value="category.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="文章标签">
              <el-select
                v-model="articleForm.tags"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="请选择或输入标签"
                style="width: 100%"
              >
                <el-option
                  v-for="tag in tags"
                  :key="tag"
                  :label="tag"
                  :value="tag"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="封面图片">
          <div class="cover-upload">
            <el-upload
              class="uploader"
              action="/api/upload"
              :show-file-list="false"
              :on-success="handleCoverSuccess"
              :before-upload="beforeCoverUpload"
            >
              <img
                v-if="articleForm.coverImage"
                :src="articleForm.coverImage"
                class="cover-image"
              />
              <div v-else class="upload-placeholder">
                <el-icon :size="40" color="#8c939d">
                  <Picture />
                </el-icon>
                <div>点击上传封面</div>
              </div>
            </el-upload>
            <div class="upload-tips">
              建议尺寸：1200×630px，支持 JPG、PNG 格式
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="文章内容" prop="content">
          <div class="editor-container">
            <!-- 这里集成富文本编辑器，例如 wangEditor、TinyMCE 或 Quill -->
            <div class="editor-toolbar">
              <el-button-group>
                <el-button size="small" @click="editorBold">
                  <strong>B</strong>
                </el-button>
                <el-button size="small" @click="editorItalic">
                  <em>I</em>
                </el-button>
                <el-button size="small" @click="editorUnderline">
                  <u>U</u>
                </el-button>
              </el-button-group>
              
              <el-button-group style="margin-left: 10px;">
                <el-button size="small" @click="insertImage">
                  图片
                </el-button>
                <el-button size="small" @click="insertLink">
                  链接
                </el-button>
                <el-button size="small" @click="insertCode">
                  代码
                </el-button>
              </el-button-group>
            </div>
            
            <textarea
              v-model="articleForm.content"
              class="editor-textarea"
              placeholder="请输入文章内容..."
              rows="20"
            />
            
            <!-- 预览区域 -->
            <div class="preview-container" v-if="showPreview">
              <div class="preview-header">
                <h3>预览</h3>
                <el-button @click="showPreview = false">关闭预览</el-button>
              </div>
              <div class="preview-content" v-html="renderedContent"></div>
            </div>
          </div>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发布时间">
              <el-date-picker
                v-model="articleForm.publishTime"
                type="datetime"
                placeholder="选择发布时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="文章状态">
              <el-radio-group v-model="articleForm.status">
                <el-radio label="draft">草稿</el-radio>
                <el-radio label="published">发布</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="SEO设置">
          <el-input
            v-model="articleForm.seoTitle"
            placeholder="SEO标题（留空则使用文章标题）"
            class="seo-input"
          />
          <el-input
            v-model="articleForm.seoDescription"
            type="textarea"
            :rows="2"
            placeholder="SEO描述（留空则使用文章摘要）"
            class="seo-input"
            maxlength="200"
            show-word-limit
          />
          <el-input
            v-model="articleForm.seoKeywords"
            placeholder="SEO关键词，用逗号分隔"
            class="seo-input"
          />
        </el-form-item>
        
        <el-form-item>
          <el-checkbox v-model="articleForm.allowComment">
            允许评论
          </el-checkbox>
          <el-checkbox v-model="articleForm.isTop">
            置顶文章
          </el-checkbox>
          <el-checkbox v-model="articleForm.isRecommend">
            推荐阅读
          </el-checkbox>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 辅助工具栏 -->
    <div class="floating-tools">
      <el-button
        type="info"
        circle
        @click="showPreview = !showPreview"
        :title="showPreview ? '隐藏预览' : '预览文章'"
      >
        <el-icon>
          <View />
        </el-icon>
      </el-button>
      <el-button
        type="warning"
        circle
        @click="wordCount"
        title="字数统计"
      >
        <el-icon>
          <Document />
        </el-icon>
      </el-button>
      <el-button
        type="success"
        circle
        @click="saveDraft"
        title="保存草稿"
      >
        <el-icon>
          <Folder />
        </el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture, View, Document, Folder } from '@element-plus/icons-vue'
import { getCategories, createArticle } from '@/api/admin/articles'
import { uploadImage } from '@/api/admin/media'

const router = useRouter()

// 表单引用
const articleFormRef = ref()

// 表单数据
const articleForm = reactive({
  title: '',
  summary: '',
  categoryId: '',
  tags: [],
  coverImage: '',
  content: '',
  publishTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
  status: 'draft',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  allowComment: true,
  isTop: false,
  isRecommend: false
})

// 验证规则
const articleRules = {
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' },
    { min: 3, max: 100, message: '长度在 3 到 100 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择文章分类', trigger: 'change' }
  ]
}

// 分类列表
const categories = ref([])

// 标签列表
const tags = ref(['Vue', 'JavaScript', 'CSS', 'HTML', 'Node.js', '前端'])

// 是否显示预览
const showPreview = ref(false)

// 渲染后的内容（预览用）
const renderedContent = computed(() => {
  // 这里应该实现 Markdown 解析或富文本渲染
  return articleForm.content
    .replace(/\n/g, '<br>')
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
})

// 加载分类
const loadCategories = async () => {
  try {
    const data = await getCategories()
    categories.value = data
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

// 封面图片上传
const handleCoverSuccess = (response) => {
  if (response.code === 0) {
    articleForm.coverImage = response.data.url
    ElMessage.success('封面上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

const beforeCoverUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB！')
  }
  
  return isImage && isLt5M
}

// 编辑器工具方法
const editorBold = () => {
  // 实现加粗功能
}

const editorItalic = () => {
  // 实现斜体功能
}

const editorUnderline = () => {
  // 实现下划线功能
}

const insertImage = () => {
  // 实现插入图片功能
  const url = prompt('请输入图片地址：')
  if (url) {
    articleForm.content += `\n![图片](${url})\n`
  }
}

const insertLink = () => {
  // 实现插入链接功能
  const url = prompt('请输入链接地址：')
  const text = prompt('请输入链接文本：', url)
  if (url && text) {
    articleForm.content += `\n[${text}](${url})\n`
  }
}

const insertCode = () => {
  // 实现插入代码功能
  const language = prompt('请输入编程语言（可选）：', 'javascript')
  const code = prompt('请输入代码：')
  if (code) {
    const lang = language ? language : ''
    articleForm.content += `\n\`\`\`${lang}\n${code}\n\`\`\`\n`
  }
}

// 字数统计
const wordCount = () => {
  const content = articleForm.content
  const chinese = (content.match(/[\u4e00-\u9fa5]/g) || []).length
  const english = (content.match(/[a-zA-Z]/g) || []).length
  const digit = (content.match(/\d/g) || []).length
  const space = (content.match(/\s/g) || []).length
  const total = content.length
  
  ElMessage.info(
    `中文字数：${chinese}，英文字数：${english}，数字：${digit}，空格：${space}，总字符数：${total}`
  )
}

// 保存草稿
const saveDraft = async () => {
  try {
    await articleFormRef.value.validate()
    
    articleForm.status = 'draft'
    await createArticle(articleForm)
    
    ElMessage.success('草稿保存成功')
  } catch (error) {
    if (error.fields) {
      ElMessage.error('请检查表单填写是否正确')
    } else {
      console.error('保存草稿失败:', error)
      ElMessage.error('保存失败')
    }
  }
}

// 发布文章
const publishArticle = async () => {
  try {
    await articleFormRef.value.validate()
    
    articleForm.status = 'published'
    await createArticle(articleForm)
    
    ElMessage.success('文章发布成功')
    router.push({ name: 'ArticleListAdmin' })
  } catch (error) {
    if (error.fields) {
      ElMessage.error('请检查表单填写是否正确')
    } else {
      console.error('发布文章失败:', error)
      ElMessage.error('发布失败')
    }
  }
}

// 返回
const goBack = () => {
  router.back()
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.article-create-container {
  padding: 20px;
}

.create-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.cover-upload {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 300px;
  height: 200px;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8c939d;
}

.upload-tips {
  margin-top: 10px;
  color: #909399;
  font-size: 12px;
}

.editor-container {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.editor-toolbar {
  padding: 8px;
  background: #f5f7fa;
  border-bottom: 1px solid #dcdfe6;
}

.editor-textarea {
  width: 100%;
  padding: 12px;
  border: none;
  outline: none;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  min-height: 400px;
}

.preview-container {
  border-top: 1px solid #dcdfe6;
  max-height: 400px;
  overflow-y: auto;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background: #f5f7fa;
  border-bottom: 1px solid #dcdfe6;
}

.preview-content {
  padding: 20px;
  line-height: 1.8;
}

.preview-content h1,
.preview-content h2,
.preview-content h3,
.preview-content h4,
.preview-content h5,
.preview-content h6 {
  margin: 1em 0 0.5em;
}

.preview-content p {
  margin: 0.5em 0;
}

.preview-content code {
  background: #f5f7fa;
  padding: 2px 4px;
  border-radius: 3px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.preview-content pre {
  background: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
}

.preview-content pre code {
  background: none;
  padding: 0;
}

.seo-input {
  margin-bottom: 10px;
}

.floating-tools {
  position: fixed;
  right: 20px;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>