<template>
  <div class="login-view">
    <div class="login-container">
      <!-- 背景装饰 -->
      <div class="login-background"></div>
      
      <!-- 登录表单 -->
      <div class="login-form-wrapper">
        <!-- Logo -->
        <div class="login-header">
          <router-link to="/" class="logo">
            <h1>{{ blogTitle }}</h1>
          </router-link>
          <p class="welcome-text">欢迎回来，请登录您的账户</p>
        </div>
        
        <!-- 登录表单 -->
        <form @submit.prevent="handleLogin" class="login-form">
          <!-- 用户名 -->
          <div class="form-group">
            <label for="username">用户名</label>
            <input
              id="username"
              v-model="formData.username"
              type="text"
              :class="{ 'error': errors.username }"
              placeholder="请输入用户名"
              autocomplete="username"
              required
            />
            <div v-if="errors.username" class="error-message">
              {{ errors.username }}
            </div>
          </div>
          
          <!-- 密码 -->
          <div class="form-group">
            <label for="password">密码</label>
            <div class="password-input">
              <input
                id="password"
                v-model="formData.password"
                :type="showPassword ? 'text' : 'password'"
                :class="{ 'error': errors.password }"
                placeholder="请输入密码"
                autocomplete="current-password"
                required
              />
              <button
                type="button"
                class="toggle-password"
                @click="togglePasswordVisibility"
              >
                <i :class="showPassword ? 'fas fa-eye-off' : 'fas fa-eye'"></i>
              </button>
            </div>
            <div v-if="errors.password" class="error-message">
              {{ errors.password }}
            </div>
          </div>
          
          <!-- 记住我 -->
          <div class="form-options">
            <label class="checkbox-label">
              <input
                type="checkbox"
                v-model="formData.rememberMe"
                class="checkbox"
              />
              <span class="checkbox-custom"></span>
              记住我
            </label>
            
            <router-link to="/forgot-password" class="forgot-password">
              忘记密码？
            </router-link>
          </div>
          
          <!-- 提交按钮 -->
          <button 
            type="submit" 
            class="submit-btn"
            :disabled="loading"
          >
            <span v-if="!loading">登录</span>
            <div v-else class="spinner"></div>
          </button>
          
          <!-- 错误信息 -->
          <div v-if="authError" class="auth-error">
            <i class="fas fa-alert"></i>
            {{ authError }}
          </div>
        </form>
        
        <!-- 注册链接 -->
        <div class="login-footer">
          <p>
            还没有账户？
            <router-link to="/register" class="register-link">
              立即注册
            </router-link>
          </p>
        </div>
        
        <!-- 社交登录 -->
        <div class="social-login">
          <p class="divider-text">或使用社交账户登录</p>
          <div class="social-buttons">
            <button type="button" class="social-btn github">
              <i class="fas fa-github"></i>
            </button>
            <button type="button" class="social-btn wechat">
              <i class="fas fa-wechat"></i>
            </button>
            <button type="button" class="social-btn qq">
              <i class="fas fa-qq"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import { validateForm } from '../../utils/validators'

export default {
  name: 'LoginView',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    const uiStore = useUIStore()
    
    // 表单数据
    const formData = reactive({
      username: '',
      password: '',
      rememberMe: false
    })
    
    // 表单状态
    const showPassword = ref(false)
    const errors = reactive({})
    const loading = ref(false)
    const authError = ref('')
    
    // 计算属性
    const blogTitle = computed(() => {
      return import.meta.env.VITE_APP_NAME || '个人博客'
    })
    
    // 切换密码显示
    const togglePasswordVisibility = () => {
      showPassword.value = !showPassword.value
    }
    
    // 验证表单
    const validate = () => {
      const { isValid, errors: validationErrors } = validateForm(formData, {
        username: [
          value => value ? '' : '用户名不能为空',
          value => value.length >= 3 ? '' : '用户名至少3个字符'
        ],
        password: [
          value => value ? '' : '密码不能为空',
          value => value.length >= 6 ? '' : '密码至少6个字符'
        ]
      })
      
      Object.keys(errors).forEach(key => delete errors[key])
      Object.assign(errors, validationErrors)
      
      return isValid
    }
    
    // 处理登录
    const handleLogin = async () => {
      // 验证表单
      if (!validate()) {
        return
      }
      
      // 重置错误信息
      authError.value = ''
      loading.value = true
      
      try {
        const result = await authStore.login({
          username: formData.username,
          password: formData.password
        })
        
        if (result.success) {
          // 显示成功消息
          uiStore.showSuccess('登录成功')
          
          // 跳转到首页或原来的页面
          const redirect = router.currentRoute.value.query.redirect || '/'
          router.push(redirect)
        } else {
          authError.value = result.error || '登录失败，请检查用户名和密码'
        }
      } catch (error) {
        authError.value = error.message || '登录失败，请稍后重试'
        console.error('登录失败:', error)
      } finally {
        loading.value = false
      }
    }
    
    return {
      // 状态
      formData,
      showPassword,
      errors,
      loading,
      authError,
      
      // 计算属性
      blogTitle,
      
      // 方法
      togglePasswordVisibility,
      handleLogin
    }
  }
}
</script>

<style scoped>
.login-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 1200px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  min-height: 600px;
}

/* 背景装饰 */
.login-background {
  background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
  position: relative;
  overflow: hidden;
}

.login-background::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 30px 30px;
  opacity: 0.3;
}

/* 登录表单 */
.login-form-wrapper {
  padding: 60px 50px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  text-decoration: none;
  color: #333;
}

.logo h1 {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.welcome-text {
  color: #666;
  font-size: 1.1rem;
}

/* 表单样式 */
.login-form {
  max-width: 400px;
  margin: 0 auto;
  width: 100%;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
  font-size: 0.95rem;
}

.form-group input {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 1rem;
  color: #333;
  background: white;
  transition: all 0.3s ease;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group input.error {
  border-color: #f56565;
}

.form-group input.error:focus {
  box-shadow: 0 0 0 3px rgba(245, 101, 101, 0.1);
}

.error-message {
  color: #f56565;
  font-size: 0.85rem;
  margin-top: 6px;
}

/* 密码输入框 */
.password-input {
  position: relative;
}

.password-input input {
  padding-right: 50px;
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 4px;
  font-size: 1.1rem;
  transition: color 0.2s ease;
}

.toggle-password:hover {
  color: #667eea;
}

/* 表单选项 */
.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  color: #666;
  font-size: 0.9rem;
  cursor: pointer;
}

.checkbox {
  display: none;
}

.checkbox-custom {
  width: 18px;
  height: 18px;
  border: 2px solid #e0e0e0;
  border-radius: 4px;
  margin-right: 8px;
  position: relative;
  transition: all 0.2s ease;
}

.checkbox:checked + .checkbox-custom {
  background: #667eea;
  border-color: #667eea;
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

.forgot-password {
  color: #667eea;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: color 0.2s ease;
}

.forgot-password:hover {
  color: #764ba2;
  text-decoration: underline;
}

/* 提交按钮 */
.submit-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.submit-btn:active:not(:disabled) {
  transform: translateY(0);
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

/* 认证错误 */
.auth-error {
  margin-top: 20px;
  padding: 12px 16px;
  background: #fff5f5;
  border: 1px solid #feb2b2;
  border-radius: 8px;
  color: #c53030;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.auth-error i {
  font-size: 1.1rem;
}

/* 登录页脚 */
.login-footer {
  text-align: center;
  margin-top: 30px;
  color: #666;
  font-size: 0.95rem;
}

.login-footer p {
  margin: 0;
}

.register-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  margin-left: 4px;
  transition: color 0.2s ease;
}

.register-link:hover {
  color: #764ba2;
  text-decoration: underline;
}

/* 社交登录 */
.social-login {
  margin-top: 40px;
  text-align: center;
}

.divider-text {
  color: #999;
  font-size: 0.9rem;
  position: relative;
  margin-bottom: 30px;
}

.divider-text::before,
.divider-text::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 30%;
  height: 1px;
  background: #e0e0e0;
}

.divider-text::before {
  left: 0;
}

.divider-text::after {
  right: 0;
}

.social-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.social-btn {
  width: 50px;
  height: 50px;
  border: 2px solid #e0e0e0;
  border-radius: 50%;
  background: white;
  color: #666;
  font-size: 1.3rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.social-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.social-btn.github:hover {
  border-color: #333;
  color: #333;
}

.social-btn.wechat:hover {
  border-color: #07c160;
  color: #07c160;
}

.social-btn.qq:hover {
  border-color: #12b7f5;
  color: #12b7f5;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .login-container {
    grid-template-columns: 1fr;
    max-width: 500px;
  }
  
  .login-background {
    display: none;
  }
  
  .login-form-wrapper {
    padding: 40px 30px;
  }
}

@media (max-width: 480px) {
  .login-view {
    padding: 10px;
  }
  
  .login-container {
    border-radius: 10px;
  }
  
  .login-form-wrapper {
    padding: 30px 20px;
  }
  
  .logo h1 {
    font-size: 2rem;
  }
  
  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .social-buttons {
    gap: 15px;
  }
  
  .social-btn {
    width: 45px;
    height: 45px;
    font-size: 1.2rem;
  }
}
</style>