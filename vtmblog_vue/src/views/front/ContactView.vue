<template>
  <div class="contact-view">
    <!-- 联系头部 -->
    <div class="contact-header">
      <div class="header-content">
        <h1 class="page-title">联系我们</h1>
        <p class="page-subtitle">有任何问题或建议？欢迎随时联系我们</p>
      </div>
    </div>

    <div class="contact-container">
      <div class="contact-grid">
        <!-- 联系信息 -->
        <aside class="contact-info">
          <div class="info-card">
            <h2 class="info-title">📞 联系信息</h2>
            
            <div class="info-item">
              <div class="info-icon">
                <i class="fas fa-envelope"></i>
              </div>
              <div class="info-content">
                <h3>电子邮件</h3>
                <a :href="`mailto:${contactInfo.email}`">{{ contactInfo.email }}</a>
                <p class="info-hint">通常会在 24 小时内回复</p>
              </div>
            </div>
            
            <div class="info-item">
              <div class="info-icon">
                <i class="fab fa-github"></i>
              </div>
              <div class="info-content">
                <h3>GitHub</h3>
                <a :href="contactInfo.github" target="_blank">访问项目仓库</a>
                <p class="info-hint">提交 Issue 或 Pull Request</p>
              </div>
            </div>
            
            <div class="info-item">
              <div class="info-icon">
                <i class="fas fa-sun"></i>
              </div>
              <div class="info-content">
                <h3>社交媒体</h3>
                <div class="social-links">
                  <a
                    v-for="social in contactInfo.social"
                    :key="social.platform"
                    :href="social.url"
                    target="_blank"
                    :title="social.platform"
                  >
                    <i :class="social.icon"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div class="faq-card">
            <h2 class="faq-title">❓ 常见问题</h2>
            <div class="faq-list">
              <div class="faq-item" v-for="faq in faqs" :key="faq.question">
                <h3>{{ faq.question }}</h3>
                <p>{{ faq.answer }}</p>
              </div>
            </div>
          </div>
        </aside>

        <!-- 联系表单 -->
        <main class="contact-form">
          <div class="form-card">
            <h2 class="form-title">📝 发送消息</h2>
            <p class="form-description">填写以下表单，我们会尽快回复您</p>
            
            <form @submit.prevent="handleSubmit" class="message-form">
              <div class="form-group">
                <label for="name">姓名 *</label>
                <input
                  id="name"
                  v-model="formData.name"
                  type="text"
                  :class="{ 'error': errors.name }"
                  placeholder="请输入您的姓名"
                  required
                />
                <div v-if="errors.name" class="error-message">
                  {{ errors.name }}
                </div>
              </div>
              
              <div class="form-group">
                <label for="email">邮箱 *</label>
                <input
                  id="email"
                  v-model="formData.email"
                  type="email"
                  :class="{ 'error': errors.email }"
                  placeholder="请输入您的邮箱"
                  required
                />
                <div v-if="errors.email" class="error-message">
                  {{ errors.email }}
                </div>
              </div>
              
              <div class="form-group">
                <label for="subject">主题 *</label>
                <input
                  id="subject"
                  v-model="formData.subject"
                  type="text"
                  :class="{ 'error': errors.subject }"
                  placeholder="请输入消息主题"
                  required
                />
                <div v-if="errors.subject" class="error-message">
                  {{ errors.subject }}
                </div>
              </div>
              
              <div class="form-group">
                <label for="category">消息类型</label>
                <select id="category" v-model="formData.category">
                  <option value="">请选择类型</option>
                  <option value="general">一般咨询</option>
                  <option value="technical">技术问题</option>
                  <option value="feedback">反馈建议</option>
                  <option value="cooperation">合作邀请</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="message">消息内容 *</label>
                <textarea
                  id="message"
                  v-model="formData.message"
                  :class="{ 'error': errors.message }"
                  rows="6"
                  placeholder="请输入详细的消息内容..."
                  required
                ></textarea>
                <div class="char-count">
                  {{ formData.message.length }} / 1000
                </div>
                <div v-if="errors.message" class="error-message">
                  {{ errors.message }}
                </div>
              </div>
              
              <div class="form-options">
                <label class="checkbox-label">
                  <input
                    type="checkbox"
                    v-model="formData.copyToSelf"
                    class="checkbox"
                  />
                  <span class="checkbox-custom"></span>
                  发送一份副本到我的邮箱
                </label>
              </div>
              
              <button 
                type="submit" 
                class="submit-btn"
                :disabled="submitting"
              >
                <span v-if="!submitting">发送消息</span>
                <div v-else class="spinner"></div>
              </button>
            </form>
            
            <!-- 提交状态 -->
            <div v-if="submitStatus" class="submit-status">
              <div v-if="submitStatus.success" class="success-message">
                <i class="fas fa-check-circle"></i>
                <h3>消息发送成功！</h3>
                <p>感谢您的联系，我们会尽快回复您。</p>
                <button @click="resetForm" class="reset-btn">
                  发送新消息
                </button>
              </div>
              
              <div v-else class="error-message">
                <i class="fas fa-alert-circle"></i>
                <h3>发送失败</h3>
                <p>{{ submitStatus.error }}</p>
                <button @click="resetStatus" class="reset-btn">
                  重新尝试
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      <!-- 地图/位置 -->
      <div class="location-section">
        <div class="location-card">
          <h2 class="location-title">📍 我们的位置</h2>
          <div class="location-content">
            <div class="location-info">
              <div class="location-item">
                <i class="fas fa-map-pin"></i>
                <div>
                  <h3>办公地址</h3>
                  <p>北京市海淀区中关村软件园</p>
                </div>
              </div>
              
              <div class="location-item">
                <i class="fas fa-clock"></i>
                <div>
                  <h3>工作时间</h3>
                  <p>周一至周五 9:00-18:00</p>
                </div>
              </div>
              
              <div class="location-item">
                <i class="fas fa-globe"></i>
                <div>
                  <h3>服务范围</h3>
                  <p>全球 - 在线服务</p>
                </div>
              </div>
            </div>
            
            <div class="location-map">
              <!-- 这里可以放置地图组件 -->
              <div class="map-placeholder">
                <i class="fas fa-map"></i>
                <p>地图位置</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed } from 'vue'
import { useUIStore } from '../../store/uiStore'

export default {
  name: 'ContactView',
  setup() {
    const uiStore = useUIStore()

    // 联系信息
    const contactInfo = {
      email: 'hello@example.com',
      github: 'https://github.com/yourusername/blog',
      social: [
        { platform: 'Twitter', icon: 'fab fa-twitter', url: 'https://twitter.com' },
        { platform: '知乎', icon: 'fab fa-zhihu', url: 'https://zhihu.com' },
        { platform: 'B站', icon: 'fab fa-bilibili', url: 'https://bilibili.com' }
      ]
    }

    // 常见问题
    const faqs = [
      {
        question: '文章投稿需要什么条件？',
        answer: '我们欢迎任何高质量的技术文章投稿，主题可以是前端、后端、算法等任何与技术相关的内容。'
      },
      {
        question: '如何成为博客的专栏作者？',
        answer: '如果您有持续的写作能力，可以联系我们申请成为专栏作者，我们会提供技术支持和推广。'
      },
      {
        question: '能否转载博客的文章？',
        answer: '可以，但需要注明原文出处并保留作者信息，如需商业转载请联系我们获得授权。'
      },
      {
        question: '技术问题需要付费咨询吗？',
        answer: '普通的技术问题我们可以免费解答，如果是复杂的项目咨询或定制开发，可能会有相应费用。'
      }
    ]

    // 表单数据
    const formData = reactive({
      name: '',
      email: '',
      subject: '',
      category: '',
      message: '',
      copyToSelf: false
    })

    // 表单状态
    const errors = reactive({})
    const submitting = ref(false)
    const submitStatus = ref(null)

    // 表单验证
    const validateForm = () => {
      const newErrors = {}

      if (!formData.name.trim()) {
        newErrors.name = '请输入姓名'
      } else if (formData.name.length < 2) {
        newErrors.name = '姓名至少2个字符'
      }

      if (!formData.email.trim()) {
        newErrors.email = '请输入邮箱'
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = '请输入有效的邮箱地址'
      }

      if (!formData.subject.trim()) {
        newErrors.subject = '请输入主题'
      } else if (formData.subject.length < 5) {
        newErrors.subject = '主题至少5个字符'
      }

      if (!formData.message.trim()) {
        newErrors.message = '请输入消息内容'
      } else if (formData.message.length < 10) {
        newErrors.message = '消息内容至少10个字符'
      } else if (formData.message.length > 1000) {
        newErrors.message = '消息内容不能超过1000个字符'
      }

      // 更新错误
      Object.keys(errors).forEach(key => delete errors[key])
      Object.assign(errors, newErrors)

      return Object.keys(newErrors).length === 0
    }

    // 处理提交
    const handleSubmit = async () => {
      // 验证表单
      if (!validateForm()) {
        return
      }

      // 提交状态
      submitting.value = true
      submitStatus.value = null

      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 1500))
        
        // 模拟成功响应
        submitStatus.value = {
          success: true,
          message: '消息发送成功'
        }
        
        // 显示成功通知
        uiStore.showSuccess('消息发送成功，我们会尽快回复您！')
        
        // 记录到控制台（实际项目中应该发送到后端）
        console.log('联系表单提交:', formData)
        
      } catch (error) {
        submitStatus.value = {
          success: false,
          error: error.message || '发送失败，请稍后重试'
        }
        
        uiStore.showError('消息发送失败，请稍后重试')
      } finally {
        submitting.value = false
      }
    }

    // 重置表单
    const resetForm = () => {
      Object.keys(formData).forEach(key => {
        if (key !== 'copyToSelf') {
          formData[key] = ''
        } else {
          formData[key] = false
        }
      })
      submitStatus.value = null
      Object.keys(errors).forEach(key => delete errors[key])
    }

    // 重置状态
    const resetStatus = () => {
      submitStatus.value = null
    }

    return {
      // 数据
      contactInfo,
      faqs,
      
      // 表单状态
      formData,
      errors,
      submitting,
      submitStatus,
      
      // 方法
      handleSubmit,
      resetForm,
      resetStatus
    }
  }
}
</script>

<style scoped>
.contact-view {
  min-height: 100vh;
  background: var(--bg-secondary);
}

.contact-header {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  padding: 80px 20px;
  text-align: center;
  margin-bottom: 40px;
}

.header-content {
  max-width: 800px;
  margin: 0 auto;
}

.page-title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.page-subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
}

.contact-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px 40px;
}

.contact-grid {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 40px;
  margin-bottom: 60px;
}

/* 联系信息 */
.contact-info {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.info-card,
.faq-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 30px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-md);
}

.info-title,
.faq-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 30px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 30px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-icon {
  width: 48px;
  height: 48px;
  background: var(--primary-light);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-icon i {
  font-size: 1.5rem;
  color: var(--primary-color);
}

.info-content h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.info-content a {
  color: var(--primary-color);
  text-decoration: none;
  font-size: 1rem;
  display: block;
  margin-bottom: 4px;
}

.info-content a:hover {
  text-decoration: underline;
}

.info-hint {
  color: var(--text-tertiary);
  font-size: 0.85rem;
  margin: 0;
}

.social-links {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.social-links a {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: var(--bg-secondary);
  border-radius: 8px;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 1.2rem;
  transition: all 0.2s ease;
}

.social-links a:hover {
  background: var(--primary-color);
  color: white;
  transform: translateY(-2px);
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.faq-item h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.faq-item p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
  font-size: 0.95rem;
}

/* 联系表单 */
.contact-form {
  grid-column: 2;
}

.form-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 40px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-md);
}

.form-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-description {
  color: var(--text-secondary);
  margin: 0 0 30px 0;
}

.message-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  margin-bottom: 8px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: var(--text-primary);
  font-weight: 500;
  font-size: 0.95rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.2s ease;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group input.error,
.form-group textarea.error {
  border-color: var(--error-color);
}

.form-group input.error:focus,
.form-group textarea.error:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.error-message {
  color: var(--error-color);
  font-size: 0.85rem;
  margin-top: 6px;
}

.char-count {
  text-align: right;
  color: var(--text-tertiary);
  font-size: 0.85rem;
  margin-top: 4px;
}

.form-options {
  margin: 10px 0;
}

.checkbox-label {
  display: flex;
  align-items: center;
  color: var(--text-secondary);
  font-size: 0.9rem;
  cursor: pointer;
}

.checkbox {
  display: none;
}

.checkbox-custom {
  width: 18px;
  height: 18px;
  border: 2px solid var(--border-color);
  border-radius: 4px;
  margin-right: 8px;
  position: relative;
  transition: all 0.2s ease;
}

.checkbox:checked + .checkbox-custom {
  background: var(--primary-color);
  border-color: var(--primary-color);
}

.checkbox:checked + .checkbox-custom::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.submit-btn {
  margin-top: 20px;
  padding: 16px 32px;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  align-self: flex-start;
}

.submit-btn:hover:not(:disabled) {
  background: var(--primary-dark);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.submit-btn .spinner {
  width: 24px;
  height: 24px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 提交状态 */
.submit-status {
  margin-top: 30px;
  padding: 30px;
  background: var(--bg-secondary);
  border-radius: 12px;
  text-align: center;
}

.success-message i {
  font-size: 3rem;
  color: var(--success-color);
  margin-bottom: 20px;
}

.success-message h3 {
  color: var(--success-color);
  margin: 0 0 12px 0;
  font-size: 1.5rem;
}

.success-message p {
  color: var(--text-secondary);
  margin: 0 0 20px 0;
}

.error-message i {
  font-size: 3rem;
  color: var(--error-color);
  margin-bottom: 20px;
}

.error-message h3 {
  color: var(--error-color);
  margin: 0 0 12px 0;
  font-size: 1.5rem;
}

.error-message p {
  color: var(--text-secondary);
  margin: 0 0 20px 0;
}

.reset-btn {
  padding: 10px 24px;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  color: var(--text-primary);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.reset-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

/* 位置信息 */
.location-section {
  margin-top: 40px;
}

.location-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 40px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-md);
}

.location-title {
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 30px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.location-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 40px;
}

.location-info {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.location-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.location-item i {
  font-size: 1.5rem;
  color: var(--primary-color);
  margin-top: 4px;
}

.location-item h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 4px 0;
}

.location-item p {
  color: var(--text-secondary);
  margin: 0;
}

.location-map {
  background: var(--bg-secondary);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.map-placeholder {
  text-align: center;
  color: var(--text-tertiary);
}

.map-placeholder i {
  font-size: 3rem;
  margin-bottom: 12px;
}

.map-placeholder p {
  margin: 0;
  font-size: 1.1rem;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .contact-grid {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .contact-form {
    grid-column: 1;
  }

  .location-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }
}

@media (max-width: 768px) {
  .contact-header {
    padding: 60px 20px;
  }

  .page-title {
    font-size: 2.2rem;
  }

  .contact-container {
    padding: 0 16px 30px;
  }

  .info-card,
  .faq-card,
  .form-card,
  .location-card {
    padding: 30px;
  }

  .form-title {
    font-size: 1.8rem;
  }

  .submit-btn {
    width: 100%;
    align-self: stretch;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.8rem;
  }

  .info-card,
  .faq-card,
  .form-card,
  .location-card {
    padding: 20px;
  }

  .form-title {
    font-size: 1.6rem;
  }

  .location-title {
    font-size: 1.6rem;
  }

  .location-item {
    flex-direction: column;
    gap: 8px;
  }
}
</style>