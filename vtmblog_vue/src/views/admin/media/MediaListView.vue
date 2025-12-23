<template>
  <div class="media-list-container">
    <div class="list-header">
      <h2>媒体管理</h2>
      <el-button type="primary" icon="Upload" @click="uploadDialogVisible = true">
        上传文件
      </el-button>
    </div>
    
    <!-- 文件上传对话框 -->
    <el-dialog
      v-model="uploadDialogVisible"
      title="上传文件"
      width="600px"
      destroy-on-close
    >
      <div class="upload-dialog-content">
        <!-- 拖拽上传 -->
        <el-upload
          class="upload-dragger"
          drag
          multiple
          :action="uploadAction"
          :headers="uploadHeaders"
          :data="uploadData"
          :before-upload="beforeUpload"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :on-progress="handleUploadProgress"
          :show-file-list="false"
        >
          <el-icon :size="60" color="#409eff">
            <UploadFilled />
          </el-icon>
          <div class="upload-text">
            <div>将文件拖到此处，或<em>点击上传</em></div>
            <div class="upload-tips">
              支持图片、视频、文档等文件，单个文件不超过 20MB
            </div>
          </div>
        </el-upload>
        
        <!-- 上传队列 -->
        <div v-if="uploadQueue.length > 0" class="upload-queue">
          <h4>上传队列 ({{ uploadQueue.length }})</h4>
          <div class="queue-list">
            <div
              v-for="file in uploadQueue"
              :key="file.uid"
              class="queue-item"
            >
              <div class="queue-item-info">
                <el-icon class="file-icon">
                  <component :is="getFileIcon(file.name)" />
                </el-icon>
                <div class="file-details">
                  <div class="file-name">{{ file.name }}</div>
                  <div class="file-size">{{ formatFileSize(file.size) }}</div>
                </div>
              </div>
              <div class="queue-item-progress">
                <el-progress
                  :percentage="file.percentage"
                  :status="file.status"
                  :stroke-width="6"
                />
              </div>
              <div class="queue-item-actions">
                <el-button
                  v-if="file.status === 'uploading'"
                  type="danger"
                  size="small"
                  @click="cancelUpload(file)"
                >
                  取消
                </el-button>
                <el-button
                  v-if="file.status === 'success'"
                  type="success"
                  size="small"
                  disabled
                >
                  完成
                </el-button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 上传设置 -->
        <el-collapse v-model="activeCollapse" class="upload-settings">
          <el-collapse-item title="上传设置" name="settings">
            <el-form :model="uploadSettings" label-width="100px">
              <el-form-item label="文件分类">
                <el-select
                  v-model="uploadSettings.category"
                  placeholder="选择分类"
                  style="width: 100%"
                >
                  <el-option label="未分类" value="" />
                  <el-option
                    v-for="category in categories"
                    :key="category.id"
                    :label="category.name"
                    :value="category.id"
                  />
                </el-select>
              </el-form-item>
              
              <el-form-item label="图片压缩">
                <el-switch v-model="uploadSettings.compressImage" />
                <div class="setting-tips">
                  自动压缩过大的图片文件
                </div>
              </el-form-item>
              
              <el-form-item label="添加水印" v-if="uploadSettings.compressImage">
                <el-switch v-model="uploadSettings.addWatermark" />
                <div class="setting-tips">
                  为图片添加网站水印
                </div>
              </el-form-item>
              
              <el-form-item label="重命名规则">
                <el-radio-group v-model="uploadSettings.renameRule">
                  <el-radio label="original">保留原文件名</el-radio>
                  <el-radio label="timestamp">时间戳命名</el-radio>
                  <el-radio label="random">随机命名</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-form>
          </el-collapse-item>
        </el-collapse>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="uploadDialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            @click="startUpload"
            :disabled="uploadQueue.length === 0"
          >
            开始上传
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 筛选和操作栏 -->
    <div class="filter-bar">
      <div class="filter-left">
        <el-input
          v-model="filterForm.keyword"
          placeholder="搜索文件名"
          style="width: 200px"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        
        <el-select
          v-model="filterForm.category"
          placeholder="文件分类"
          style="width: 150px; margin-left: 10px"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option
            v-for="category in categories"
            :key="category.id"
            :label="category.name"
            :value="category.id"
          />
        </el-select>
        
        <el-select
          v-model="filterForm.fileType"
          placeholder="文件类型"
          style="width: 150px; margin-left: 10px"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option label="图片" value="image" />
          <el-option label="视频" value="video" />
          <el-option label="文档" value="document" />
          <el-option label="音频" value="audio" />
          <el-option label="其他" value="other" />
        </el-select>
        
        <el-date-picker
          v-model="filterForm.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 250px; margin-left: 10px"
        />
        
        <el-button
          type="primary"
          @click="loadMediaFiles"
          style="margin-left: 10px"
        >
          搜索
        </el-button>
        <el-button @click="resetFilter">
          重置
        </el-button>
      </div>
      
      <div class="filter-right">
        <el-button-group>
          <el-button
            :type="viewMode === 'grid' ? 'primary' : 'default'"
            @click="viewMode = 'grid'"
            title="网格视图"
          >
            <el-icon><Grid /></el-icon>
          </el-button>
          <el-button
            :type="viewMode === 'list' ? 'primary' : 'default'"
            @click="viewMode = 'list'"
            title="列表视图"
          >
            <el-icon><List /></el-icon>
          </el-button>
        </el-button-group>
        
        <el-dropdown @command="handleBatchCommand" style="margin-left: 10px">
          <el-button>
            批量操作<i class="fas fa-chevron-down ml-2"></i>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="delete">删除</el-dropdown-item>
              <el-dropdown-item command="move">移动到分类</el-dropdown-item>
              <el-dropdown-item command="download">下载</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    
    <!-- 媒体文件列表 -->
    <el-card>
      <!-- 网格视图 -->
      <div v-if="viewMode === 'grid'" class="media-grid">
        <div
          v-for="file in mediaFiles"
          :key="file.id"
          class="media-item"
          :class="{ selected: selectedFiles.includes(file.id) }"
          @click="toggleSelectFile(file.id)"
        >
          <div class="media-item-preview">
            <!-- 图片预览 -->
            <div v-if="isImage(file)" class="image-preview">
              <el-image
                :src="file.url"
                :preview-src-list="previewImages"
                :initial-index="getImageIndex(file)"
                fit="cover"
                loading="lazy"
              >
                <template #placeholder>
                  <div class="image-loading">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
            </div>
            
            <!-- 视频预览 -->
            <div v-else-if="isVideo(file)" class="video-preview">
              <video :src="file.url" preload="metadata"></video>
              <div class="video-overlay">
                <el-icon><VideoPlay /></el-icon>
              </div>
            </div>
            
            <!-- 文档预览 -->
            <div v-else-if="isDocument(file)" class="document-preview">
              <el-icon :size="60" color="#409eff">
                <Document />
              </el-icon>
              <div class="document-format">{{ getFileExtension(file.name) }}</div>
            </div>
            
            <!-- 音频预览 -->
            <div v-else-if="isAudio(file)" class="audio-preview">
              <el-icon :size="60" color="#67c23a">
                <Headset />
              </el-icon>
            </div>
            
            <!-- 其他文件 -->
            <div v-else class="other-preview">
              <el-icon :size="60" color="#909399">
                <Files />
              </el-icon>
            </div>
            
            <!-- 选择复选框 -->
            <div class="select-checkbox">
              <el-checkbox
                :model-value="selectedFiles.includes(file.id)"
                @click.stop
                @change="toggleSelectFile(file.id)"
              />
            </div>
            
            <!-- 操作按钮 -->
            <div class="media-actions">
              <el-button
                type="primary"
                size="small"
                circle
                @click.stop="copyFileUrl(file)"
                title="复制链接"
              >
                <el-icon><CopyDocument /></el-icon>
              </el-button>
              <el-button
                type="success"
                size="small"
                circle
                @click.stop="downloadFile(file)"
                title="下载"
              >
                <el-icon><Download /></el-icon>
              </el-button>
              <el-button
                type="danger"
                size="small"
                circle
                @click.stop="deleteFile(file.id)"
                title="删除"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
          
          <div class="media-item-info">
            <div class="file-name" :title="file.name">
              {{ file.name }}
            </div>
            <div class="file-meta">
              <span class="file-size">{{ formatFileSize(file.size) }}</span>
              <span class="file-date">{{ formatDate(file.createdAt) }}</span>
            </div>
            <div class="file-category" v-if="file.category">
              <el-tag size="small">{{ file.category.name }}</el-tag>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 列表视图 -->
      <el-table
        v-else
        :data="mediaFiles"
        v-loading="loading"
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column label="文件" width="300">
          <template #default="{ row }">
            <div class="file-cell">
              <div class="file-icon">
                <el-icon :size="24">
                  <component :is="getFileIcon(row.name)" />
                </el-icon>
              </div>
              <div class="file-info">
                <div class="file-name">{{ row.name }}</div>
                <div class="file-size">{{ formatFileSize(row.size) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="category.name" label="分类" width="120" />
        
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ getFileTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="尺寸" width="120">
          <template #default="{ row }">
            <span v-if="row.width && row.height">
              {{ row.width }}×{{ row.height }}
            </span>
            <span v-else>—</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="views" label="访问" width="80" align="center">
          <template #default="{ row }">
            {{ row.views || 0 }}
          </template>
        </el-table-column>
        
        <el-table-column prop="createdAt" label="上传时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="copyFileUrl(row)"
            >
              复制链接
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="downloadFile(row)"
            >
              下载
            </el-button>
            <el-popconfirm
              title="确定要删除这个文件吗？"
              @confirm="deleteFile(row.id)"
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
          :page-sizes="[20, 50, 100, 200]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
      <!-- 批量操作提示 -->
      <div class="batch-hint" v-if="selectedFiles.length > 0">
        已选择 {{ selectedFiles.length }} 个文件
        <el-button type="text" @click="clearSelection">
          取消选择
        </el-button>
      </div>
    </el-card>
    
    <!-- 文件详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="文件详情"
      width="600px"
    >
      <div v-if="selectedFile" class="file-detail">
        <div class="detail-preview">
          <div v-if="isImage(selectedFile)" class="preview-image">
            <el-image
              :src="selectedFile.url"
              fit="contain"
              style="max-height: 300px"
            />
          </div>
          <div v-else class="preview-icon">
            <el-icon :size="80" color="#409eff">
              <component :is="getFileIcon(selectedFile.name)" />
            </el-icon>
          </div>
        </div>
        
        <el-descriptions :column="2" border class="detail-info">
          <el-descriptions-item label="文件名">
            {{ selectedFile.name }}
          </el-descriptions-item>
          <el-descriptions-item label="文件大小">
            {{ formatFileSize(selectedFile.size) }}
          </el-descriptions-item>
          <el-descriptions-item label="文件类型">
            {{ selectedFile.type }}
          </el-descriptions-item>
          <el-descriptions-item label="文件分类">
            {{ selectedFile.category?.name || '未分类' }}
          </el-descriptions-item>
          <el-descriptions-item label="上传时间">
            {{ formatDateTime(selectedFile.createdAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="最后修改">
            {{ formatDateTime(selectedFile.updatedAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="访问次数">
            {{ selectedFile.views || 0 }}
          </el-descriptions-item>
          <el-descriptions-item label="尺寸" v-if="selectedFile.width && selectedFile.height">
            {{ selectedFile.width }}×{{ selectedFile.height }}
          </el-descriptions-item>
        </el-descriptions>
        
        <div class="detail-url">
          <div class="url-label">文件链接：</div>
          <div class="url-content">
            <el-input
              :model-value="selectedFile.url"
              readonly
              ref="urlInputRef"
            >
              <template #append>
                <el-button @click="copyFileUrl(selectedFile)">
                  复制
                </el-button>
              </template>
            </el-input>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  UploadFilled,
  Search,
  Grid,
  List,
  ArrowDown,
  Picture,
  VideoPlay,
  Document,
  Headset,
  Files,
  CopyDocument,
  Download,
  Delete,
  Folder,
  VideoCamera,
  Headphone,
  File
} from '@element-plus/icons-vue'
import {
  getMediaFiles,
  getMediaCategories,
  deleteMediaFile,
  batchDeleteMediaFiles,
  updateMediaFile,
  uploadFile,
  downloadMediaFile
} from '@/api/admin/media'

const router = useRouter()

// 上传相关
const uploadDialogVisible = ref(false)
const uploadQueue = ref([])
const activeCollapse = ref([])
const uploadAction = ref('/api/upload')
const uploadHeaders = reactive({
  Authorization: `Bearer ${localStorage.getItem('token')}`
})
const uploadData = reactive({
  category: '',
  compress: false,
  watermark: false
})

const uploadSettings = reactive({
  category: '',
  compressImage: true,
  addWatermark: false,
  renameRule: 'original'
})

// 筛选表单
const filterForm = reactive({
  keyword: '',
  category: '',
  fileType: '',
  dateRange: ''
})

// 视图模式
const viewMode = ref('grid')

// 加载状态
const loading = ref(false)

// 分类列表
const categories = ref([])

// 媒体文件列表
const mediaFiles = ref([])

// 预览图片列表
const previewImages = computed(() => {
  return mediaFiles.value
    .filter(file => isImage(file))
    .map(file => file.url)
})

// 选中的文件
const selectedFiles = ref([])

// 分页配置
const pagination = reactive({
  current: 1,
  size: 20,
  total: 0
})

// 文件详情对话框
const detailDialogVisible = ref(false)
const selectedFile = ref(null)

// 加载媒体文件
const loadMediaFiles = async () => {
  try {
    loading.value = true
    
    const params = {
      page: pagination.current,
      pageSize: pagination.size,
      keyword: filterForm.keyword,
      category: filterForm.category,
      type: filterForm.fileType,
      startDate: filterForm.dateRange?.[0] || '',
      endDate: filterForm.dateRange?.[1] || ''
    }
    
    const response = await getMediaFiles(params)
    mediaFiles.value = response.data
    pagination.total = response.total
  } catch (error) {
    console.error('加载媒体文件失败:', error)
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

// 加载分类
const loadCategories = async () => {
  try {
    const data = await getMediaCategories()
    categories.value = data
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

// 重置筛选条件
const resetFilter = () => {
  Object.assign(filterForm, {
    keyword: '',
    category: '',
    fileType: '',
    dateRange: ''
  })
  loadMediaFiles()
}

// 分页大小变化
const handleSizeChange = (size) => {
  pagination.size = size
  loadMediaFiles()
}

// 当前页变化
const handleCurrentChange = (page) => {
  pagination.current = page
  loadMediaFiles()
}

// 表格选择变化
const handleSelectionChange = (selection) => {
  selectedFiles.value = selection.map(item => item.id)
}

// 切换选择文件
const toggleSelectFile = (fileId) => {
  const index = selectedFiles.value.indexOf(fileId)
  if (index > -1) {
    selectedFiles.value.splice(index, 1)
  } else {
    selectedFiles.value.push(fileId)
  }
}

// 清空选择
const clearSelection = () => {
  selectedFiles.value = []
}

// 批量操作
const handleBatchCommand = async (command) => {
  if (selectedFiles.value.length === 0) {
    ElMessage.warning('请先选择文件')
    return
  }
  
  switch (command) {
    case 'delete':
      await batchDeleteFiles()
      break
    case 'move':
      // 实现移动到分类逻辑
      ElMessage.info('移动到分类功能开发中')
      break
    case 'download':
      await batchDownloadFiles()
      break
  }
}

// 批量删除文件
const batchDeleteFiles = async () => {
  try {
    await ElMessageBox.confirm('确定要删除选中的文件吗？', '提示', {
      type: 'warning'
    })
    
    await batchDeleteMediaFiles(selectedFiles.value)
    ElMessage.success('删除成功')
    clearSelection()
    loadMediaFiles()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 批量下载文件
const batchDownloadFiles = async () => {
  try {
    // 这里应该实现批量下载逻辑
    ElMessage.info('批量下载功能开发中')
  } catch (error) {
    ElMessage.error('下载失败')
  }
}

// 删除单个文件
const deleteFile = async (fileId) => {
  try {
    await deleteMediaFile(fileId)
    ElMessage.success('删除成功')
    loadMediaFiles()
  } catch (error) {
    console.error('删除文件失败:', error)
    ElMessage.error('删除失败')
  }
}

// 复制文件链接
const copyFileUrl = async (file) => {
  try {
    await navigator.clipboard.writeText(file.url)
    ElMessage.success('链接已复制到剪贴板')
  } catch (error) {
    console.error('复制失败:', error)
    // 降级方案
    const input = document.createElement('input')
    input.value = file.url
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
    ElMessage.success('链接已复制到剪贴板')
  }
}

// 下载文件
const downloadFile = async (file) => {
  try {
    await downloadMediaFile(file.id, file.name)
  } catch (error) {
    console.error('下载文件失败:', error)
    ElMessage.error('下载失败')
  }
}

// 文件类型判断
const isImage = (file) => file.type === 'image'
const isVideo = (file) => file.type === 'video'
const isDocument = (file) => file.type === 'document'
const isAudio = (file) => file.type === 'audio'

// 获取文件图标
const getFileIcon = (fileName) => {
  const extension = getFileExtension(fileName).toLowerCase()
  
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(extension)) {
    return Picture
  } else if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv'].includes(extension)) {
    return VideoCamera
  } else if (['mp3', 'wav', 'ogg', 'flac'].includes(extension)) {
    return Headphone
  } else if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(extension)) {
    return Document
  } else {
    return File
  }
}

// 获取文件扩展名
const getFileExtension = (fileName) => {
  return fileName.split('.').pop() || ''
}

// 获取图片索引
const getImageIndex = (file) => {
  return previewImages.value.indexOf(file.url)
}

// 获取文件类型文本
const getFileTypeText = (type) => {
  const map = {
    image: '图片',
    video: '视频',
    document: '文档',
    audio: '音频',
    other: '其他'
  }
  return map[type] || type
}

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 格式化日期
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

// 格式化日期时间
const formatDateTime = (date) => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 上传相关方法
const beforeUpload = (file) => {
  const maxSize = 20 * 1024 * 1024 // 20MB
  if (file.size > maxSize) {
    ElMessage.error('文件大小不能超过 20MB')
    return false
  }
  return true
}

const handleUploadSuccess = (response, file) => {
  if (response.code === 0) {
    file.status = 'success'
    ElMessage.success(`${file.name} 上传成功`)
  } else {
    file.status = 'exception'
    ElMessage.error(response.message || '上传失败')
  }
  
  // 从队列中移除已完成的文件
  setTimeout(() => {
    const index = uploadQueue.value.findIndex(f => f.uid === file.uid)
    if (index > -1) {
      uploadQueue.value.splice(index, 1)
    }
  }, 2000)
}

const handleUploadError = (error, file) => {
  console.error('上传失败:', error)
  file.status = 'exception'
  ElMessage.error(`${file.name} 上传失败`)
}

const handleUploadProgress = (event, file) => {
  file.percentage = Math.round(event.percent)
}

const cancelUpload = (file) => {
  // 取消上传逻辑
  const index = uploadQueue.value.findIndex(f => f.uid === file.uid)
  if (index > -1) {
    uploadQueue.value.splice(index, 1)
  }
}

const startUpload = () => {
  // 这里应该实现开始上传逻辑
  ElMessage.info('开始上传功能开发中')
}

onMounted(() => {
  loadCategories()
  loadMediaFiles()
})
</script>

<style scoped>
.media-list-container {
  padding: 20px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

/* 上传对话框样式 */
.upload-dialog-content {
  padding: 10px;
}

.upload-dragger {
  margin-bottom: 20px;
}

.upload-text {
  margin-top: 10px;
}

.upload-text em {
  color: #409eff;
  font-style: normal;
}

.upload-tips {
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

/* 上传队列 */
.upload-queue {
  margin: 20px 0;
}

.queue-list {
  max-height: 200px;
  overflow-y: auto;
}

.queue-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 8px;
  background: #fafafa;
}

.queue-item-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.file-icon {
  margin-right: 10px;
  font-size: 20px;
}

.file-details {
  flex: 1;
}

.file-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

.queue-item-progress {
  width: 200px;
  margin: 0 20px;
}

.queue-item-actions {
  width: 60px;
  text-align: right;
}

/* 上传设置 */
.upload-settings {
  margin-top: 20px;
}

.setting-tips {
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.filter-left {
  display: flex;
  align-items: center;
}

/* 网格视图 */
.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.media-item {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  overflow: hidden;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.media-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.media-item.selected {
  border-color: #409eff;
  background: #f0f7ff;
}

.media-item-preview {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.image-preview,
.video-preview,
.document-preview,
.audio-preview,
.other-preview {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
}

.image-preview :deep(.el-image) {
  width: 100%;
  height: 100%;
}

.video-preview video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
  color: white;
  font-size: 30px;
}

.document-format {
  position: absolute;
  bottom: 10px;
  font-size: 12px;
  color: #606266;
  text-transform: uppercase;
}

.select-checkbox {
  position: absolute;
  top: 10px;
  left: 10px;
}

.media-actions {
  position: absolute;
  top: 10px;
  right: 10px;
  opacity: 0;
  transition: opacity 0.3s;
}

.media-item:hover .media-actions {
  opacity: 1;
}

.media-item-info {
  padding: 12px;
  border-top: 1px solid #ebeef5;
}

.file-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.file-category {
  text-align: right;
}

/* 文件单元格（列表视图） */
.file-cell {
  display: flex;
  align-items: center;
}

.file-icon {
  margin-right: 12px;
}

.file-info {
  flex: 1;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 批量操作提示 */
.batch-hint {
  margin-top: 20px;
  padding: 10px;
  background: #f0f7ff;
  border: 1px solid #409eff;
  border-radius: 4px;
  text-align: center;
  color: #409eff;
}

/* 文件详情 */
.file-detail {
  padding: 10px;
}

.detail-preview {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.preview-image {
  max-width: 100%;
}

.preview-icon {
  padding: 40px;
  background: #f5f7fa;
  border-radius: 6px;
}

.detail-info {
  margin-bottom: 20px;
}

.detail-url {
  margin-top: 20px;
}

.url-label {
  margin-bottom: 8px;
  font-size: 14px;
  color: #303133;
}

.url-content {
  display: flex;
  gap: 10px;
}

.image-loading {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}
</style>