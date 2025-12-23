<template>
  <div class="rich-text-editor">
    <!-- 编辑器工具栏 -->
    <div class="editor-toolbar">
      <div class="toolbar-group">
        <button 
          v-for="tool in toolbarTools" 
          :key="tool.name"
          :title="tool.title"
          :class="{ 'active': isToolActive(tool.name) }"
          @click="execCommand(tool.name, tool.value)"
          class="toolbar-btn"
        >
          <i :class="tool.icon"></i>
        </button>
      </div>
      
      <div class="toolbar-group">
        <select v-model="headingLevel" @change="formatHeading" class="heading-select">
          <option value="">正文</option>
          <option value="h1">标题 1</option>
          <option value="h2">标题 2</option>
          <option value="h3">标题 3</option>
          <option value="h4">标题 4</option>
        </select>
        
        <button 
          class="toolbar-btn"
          title="插入链接"
          @click="insertLink"
        >
          <i class="fas fa-link"></i>
        </button>
        
        <button 
          class="toolbar-btn"
          title="插入图片"
          @click="insertImage"
        >
          <i class="fas fa-image"></i>
        </button>
      </div>
    </div>
    
    <!-- 编辑器内容区域 -->
    <div
      ref="editorRef"
      class="editor-content"
      :contenteditable="!readonly"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      @keydown="handleKeydown"
      v-html="modelValue"
    ></div>
    
    <!-- 图片上传对话框 -->
    <div v-if="showImageUpload" class="image-upload-modal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>插入图片</h3>
          <button @click="closeImageUpload" class="close-btn">
            <i class="fas fa-close"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="upload-options">
            <!-- URL输入 -->
            <div class="upload-option">
              <label>图片URL</label>
              <input 
                v-model="imageUrl" 
                type="text" 
                placeholder="输入图片链接"
                class="url-input"
              />
              <button 
                @click="insertImageFromUrl" 
                class="btn-primary"
                :disabled="!imageUrl"
              >
                插入
              </button>
            </div>
            
            <!-- 文件上传 -->
            <div class="upload-option">
              <label>上传图片</label>
              <div class="file-upload">
                <input 
                  type="file" 
                  ref="fileInput"
                  accept="image/*"
                  @change="handleFileSelect"
                  class="file-input"
                />
                <button @click="triggerFileInput" class="btn-outline">
                  选择文件
                </button>
                <span v-if="selectedFile" class="file-name">
                  {{ selectedFile.name }}
                </span>
              </div>
            </div>
            
            <!-- 上传进度 -->
            <div v-if="uploadProgress > 0" class="upload-progress">
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ width: uploadProgress + '%' }"
                ></div>
              </div>
              <span>{{ uploadProgress }}%</span>
            </div>
            
            <!-- 图片预览 -->
            <div v-if="imagePreview" class="image-preview">
              <img :src="imagePreview" alt="预览" />
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 字符统计 -->
    <div class="editor-footer">
      <div class="char-count">
        字符数: {{ charCount }} / {{ maxLength }}
      </div>
      <div class="word-count">
        字数: {{ wordCount }}
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, nextTick } from 'vue'
import { uploadAPI } from '../../api'
import { stripHtml } from '../../utils/formatters'

export default {
  name: 'RichTextEditor',
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请输入内容...'
    },
    readonly: {
      type: Boolean,
      default: false
    },
    maxLength: {
      type: Number,
      default: 10000
    }
  },
  emits: ['update:modelValue', 'change', 'focus', 'blur'],
  setup(props, { emit }) {
    const editorRef = ref(null)
    const fileInput = ref(null)
    
    // 编辑器状态
    const isFocused = ref(false)
    const selection = ref(null)
    const showImageUpload = ref(false)
    const imageUrl = ref('')
    const selectedFile = ref(null)
    const imagePreview = ref('')
    const uploadProgress = ref(0)
    const headingLevel = ref('')
    
    // 工具栏工具定义
    const toolbarTools = ref([
      { name: 'bold', title: '加粗', icon: 'fas fa-bold', value: null },
      { name: 'italic', title: '斜体', icon: 'fas fa-italic', value: null },
      { name: 'underline', title: '下划线', icon: 'fas fa-underline', value: null },
      { name: 'strikeThrough', title: '删除线', icon: 'fas fa-strikethrough', value: null },
      { name: 'separator', title: '', icon: '', value: null },
      { name: 'justifyLeft', title: '左对齐', icon: 'fas fa-align-left', value: null },
      { name: 'justifyCenter', title: '居中对齐', icon: 'fas fa-align-center', value: null },
      { name: 'justifyRight', title: '右对齐', icon: 'fas fa-align-right', value: null },
      { name: 'separator', title: '', icon: '', value: null },
      { name: 'insertUnorderedList', title: '无序列表', icon: 'fas fa-list-ul', value: null },
      { name: 'insertOrderedList', title: '有序列表', icon: 'fas fa-list-ol', value: null },
      { name: 'separator', title: '', icon: '', value: null },
      { name: 'formatBlock', title: '引用', icon: 'fas fa-quote', value: 'blockquote' },
      { name: 'code', title: '代码块', icon: 'fas fa-code', value: null }
    ])
    
    // 计算属性
    const charCount = computed(() => {
      return stripHtml(props.modelValue).length
    })
    
    const wordCount = computed(() => {
      const text = stripHtml(props.modelValue)
      return text ? text.trim().split(/\s+/).length : 0
    })
    
    // 检查工具是否激活
    const isToolActive = (command) => {
      if (!editorRef.value || !isFocused.value) return false
      
      try {
        return document.queryCommandState(command)
      } catch (error) {
        return false
      }
    }
    
    // 执行编辑器命令
    const execCommand = (command, value = null) => {
      if (!editorRef.value || !isFocused.value) {
        editorRef.value?.focus()
      }
      
      try {
        document.execCommand(command, false, value)
        updateContent()
      } catch (error) {
        console.error('执行编辑器命令失败:', error)
      }
    }
    
    // 格式化标题
    const formatHeading = () => {
      if (headingLevel.value) {
        execCommand('formatBlock', headingLevel.value)
      } else {
        execCommand('formatBlock', '<p>')
      }
    }
    
    // 插入链接
    const insertLink = () => {
      const url = prompt('请输入链接URL:', 'https://')
      if (url) {
        const text = prompt('请输入链接文本:', selection.value?.toString() || '链接')
        if (text) {
          execCommand('createLink', url)
        }
      }
    }
    
    // 插入图片
    const insertImage = () => {
      saveSelection()
      showImageUpload.value = true
    }
    
    // 从URL插入图片
    const insertImageFromUrl = () => {
      if (imageUrl.value) {
        restoreSelection()
        execCommand('insertImage', imageUrl.value)
        closeImageUpload()
      }
    }
    
    // 触发文件选择
    const triggerFileInput = () => {
      fileInput.value?.click()
    }
    
    // 处理文件选择
    const handleFileSelect = (event) => {
      const file = event.target.files[0]
      if (!file) return
      
      // 检查文件类型
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件')
        return
      }
      
      // 检查文件大小（限制5MB）
      if (file.size > 5 * 1024 * 1024) {
        alert('图片大小不能超过5MB')
        return
      }
      
      selectedFile.value = file
      
      // 生成预览
      const reader = new FileReader()
      reader.onload = (e) => {
        imagePreview.value = e.target.result
      }
      reader.readAsDataURL(file)
    }
    
    // 上传图片
    const uploadImage = async () => {
      if (!selectedFile.value) return
      
      try {
        const formData = new FormData()
        formData.append('file', selectedFile.value)
        
        const response = await uploadAPI.uploadImage(selectedFile.value, {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            )
            uploadProgress.value = percentCompleted
          }
        })
        
        if (response.success) {
          imageUrl.value = response.data.url
          insertImageFromUrl()
        } else {
          throw new Error(response.message || '上传失败')
        }
      } catch (error) {
        console.error('上传图片失败:', error)
        alert('图片上传失败，请重试')
      } finally {
        uploadProgress.value = 0
        selectedFile.value = null
        fileInput.value.value = ''
      }
    }
    
    // 关闭图片上传对话框
    const closeImageUpload = () => {
      showImageUpload.value = false
      imageUrl.value = ''
      selectedFile.value = null
      imagePreview.value = ''
      uploadProgress.value = 0
    }
    
    // 保存选区
    const saveSelection = () => {
      const selection = window.getSelection()
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0)
        const preSelectionRange = range.cloneRange()
        preSelectionRange.selectNodeContents(editorRef.value)
        preSelectionRange.setEnd(range.startContainer, range.startOffset)
        selection.value = {
          start: preSelectionRange.toString().length,
          end: preSelectionRange.toString().length + range.toString().length
        }
      }
    }
    
    // 恢复选区
    const restoreSelection = () => {
      if (!selection.value || !editorRef.value) return
      
      const charIndex = selection.value.start
      let range = document.createRange()
      range.setStart(editorRef.value, 0)
      range.collapse(true)
      
      let nodeStack = [editorRef.value]
      let node = null
      let foundStart = false
      let stop = false
      let charCount = 0
      
      while (!stop && (node = nodeStack.pop())) {
        if (node.nodeType === 3) {
          const nextCharCount = charCount + node.length
          if (!foundStart && charIndex >= charCount && charIndex <= nextCharCount) {
            range.setStart(node, charIndex - charCount)
            foundStart = true
          }
          if (foundStart && selection.value.end >= charCount && selection.value.end <= nextCharCount) {
            range.setEnd(node, selection.value.end - charCount)
            stop = true
          }
          charCount = nextCharCount
        } else {
          let i = node.childNodes.length
          while (i--) {
            nodeStack.push(node.childNodes[i])
          }
        }
      }
      
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    }
    
    // 更新内容
    const updateContent = () => {
      if (!editorRef.value) return
      
      const content = editorRef.value.innerHTML
      emit('update:modelValue', content)
      emit('change', content)
    }
    
    // 处理输入
    const handleInput = () => {
      updateContent()
    }
    
    // 处理聚焦
    const handleFocus = () => {
      isFocused.value = true
      emit('focus')
    }
    
    // 处理失焦
    const handleBlur = () => {
      isFocused.value = false
      emit('blur')
    }
    
    // 处理键盘事件
    const handleKeydown = (event) => {
      // 限制最大长度
      if (charCount.value >= props.maxLength && 
          event.key.length === 1 && 
          !event.ctrlKey && 
          !event.metaKey) {
        event.preventDefault()
        return
      }
      
      // 处理Tab键
      if (event.key === 'Tab') {
        event.preventDefault()
        execCommand('insertText', '    ')
      }
      
      // 处理Ctrl/Cmd + B
      if ((event.ctrlKey || event.metaKey) && event.key === 'b') {
        event.preventDefault()
        execCommand('bold')
      }
      
      // 处理Ctrl/Cmd + I
      if ((event.ctrlKey || event.metaKey) && event.key === 'i') {
        event.preventDefault()
        execCommand('italic')
      }
      
      // 处理Ctrl/Cmd + U
      if ((event.ctrlKey || event.metaKey) && event.key === 'u') {
        event.preventDefault()
        execCommand('underline')
      }
    }
    
    // 监听图片URL变化，自动上传
    watch(imageUrl, (newVal) => {
      if (newVal && selectedFile.value) {
        uploadImage()
      }
    })
    
    // 初始化编辑器
    const initEditor = () => {
      if (editorRef.value && !props.modelValue && props.placeholder) {
        editorRef.value.innerHTML = `<div class="editor-placeholder">${props.placeholder}</div>`
      }
    }
    
    // 组件挂载时初始化
    nextTick(() => {
      initEditor()
    })
    
    return {
      // 引用
      editorRef,
      fileInput,
      
      // 状态
      isFocused,
      showImageUpload,
      imageUrl,
      selectedFile,
      imagePreview,
      uploadProgress,
      headingLevel,
      toolbarTools,
      
      // 计算属性
      charCount,
      wordCount,
      
      // 方法
      isToolActive,
      execCommand,
      formatHeading,
      insertLink,
      insertImage,
      insertImageFromUrl,
      triggerFileInput,
      handleFileSelect,
      closeImageUpload,
      handleInput,
      handleFocus,
      handleBlur,
      handleKeydown
    }
  }
}
</script>

<style scoped>
.rich-text-editor {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
}

.editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-secondary);
  border-radius: 8px 8px 0 0;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-right: 16px;
}

.toolbar-group:last-child {
  margin-right: 0;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: var(--bg-primary);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.toolbar-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background: var(--primary-light);
}

.toolbar-btn.active {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background: var(--primary-light);
}

.heading-select {
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.9rem;
  cursor: pointer;
}

.editor-content {
  min-height: 300px;
  max-height: 500px;
  padding: 20px;
  overflow-y: auto;
  font-size: 1rem;
  line-height: 1.6;
  color: var(--text-primary);
  outline: none;
}

.editor-content:empty::before {
  content: attr(placeholder);
  color: var(--text-tertiary);
}

.editor-content:focus {
  outline: none;
}

.editor-content img {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
}

.editor-content h1,
.editor-content h2,
.editor-content h3,
.editor-content h4 {
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  color: var(--text-primary);
}

.editor-content h1 { font-size: 2em; }
.editor-content h2 { font-size: 1.5em; }
.editor-content h3 { font-size: 1.25em; }
.editor-content h4 { font-size: 1em; }

.editor-content p {
  margin-bottom: 1em;
}

.editor-content ul,
.editor-content ol {
  margin-left: 2em;
  margin-bottom: 1em;
}

.editor-content blockquote {
  margin: 1em 0;
  padding-left: 1em;
  border-left: 4px solid var(--primary-color);
  color: var(--text-secondary);
  font-style: italic;
}

.editor-content code {
  padding: 2px 6px;
  background: var(--bg-code);
  color: var(--code-color);
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9em;
}

.editor-content pre {
  padding: 1em;
  background: var(--bg-code);
  border-radius: 4px;
  overflow-x: auto;
  margin-bottom: 1em;
}

.editor-content pre code {
  padding: 0;
  background: none;
}

.editor-footer {
  display: flex;
  justify-content: space-between;
  padding: 12px 20px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-tertiary);
  font-size: 0.85rem;
  border-radius: 0 0 8px 8px;
}

/* 图片上传对话框 */
.image-upload-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-content {
  width: 90%;
  max-width: 500px;
  background: var(--bg-primary);
  border-radius: 12px;
  box-shadow: var(--shadow-xl);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
  margin: 0;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px;
  font-size: 1.2rem;
}

.close-btn:hover {
  color: var(--text-primary);
}

.modal-body {
  padding: 20px;
}

.upload-options {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.upload-option {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.upload-option label {
  font-weight: 500;
  color: var(--text-primary);
}

.url-input {
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.95rem;
}

.url-input:focus {
  outline: none;
  border-color: var(--primary-color);
}

.file-upload {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-input {
  display: none;
}

.btn-outline,
.btn-primary {
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-outline {
  border: 1px solid var(--border-color);
  background: transparent;
  color: var(--text-primary);
}

.btn-outline:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.btn-primary {
  border: none;
  background: var(--primary-color);
  color: white;
}

.btn-primary:hover {
  background: var(--primary-dark);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.file-name {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.upload-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: var(--bg-secondary);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--primary-color);
  transition: width 0.3s ease;
}

.image-preview {
  margin-top: 16px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.image-preview img {
  width: 100%;
  height: auto;
  display: block;
}

@media (max-width: 768px) {
  .editor-toolbar {
    padding: 8px;
    gap: 8px;
  }
  
  .toolbar-group {
    margin-right: 8px;
  }
  
  .toolbar-btn {
    width: 32px;
    height: 32px;
  }
  
  .editor-content {
    padding: 16px;
    min-height: 200px;
  }
  
  .modal-content {
    width: 95%;
    margin: 10px;
  }
}
</style>