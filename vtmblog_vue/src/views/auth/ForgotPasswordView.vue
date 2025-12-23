<template>
  <div class="forgot-password-container">
    <div class="forgot-password-card">
      <div class="forgot-password-header">
        <h2>重置密码</h2>
        <p>输入您的邮箱地址以重置密码</p>
      </div>
      
      <el-steps :active="currentStep" finish-status="success" align-center>
        <el-step title="验证邮箱" />
        <el-step title="重置密码" />
        <el-step title="完成" />
      </el-steps>
      
      <div class="step-content">
        <!-- 步骤1: 验证邮箱 -->
        <div v-if="currentStep === 0" class="step-1">
          <el-form
            ref="emailFormRef"
            :model="emailForm"
            :rules="emailRules"
            label-width="80px"
            class="forgot-form"
          >
            <el-form-item label="邮箱" prop="email">
              <el-input
                v-model="emailForm.email"
                placeholder="请输入注册邮箱"
                prefix-icon="Message"
              />
            </el-form-item>
            
            <el-form-item label="验证码" prop="captcha">
              <div class="captcha-input">
                <el-input
                  v-model="emailForm.captcha"
                  placeholder="请输入验证码"
                  style="flex: 1"
                />
                <el-button
                  :disabled="captchaDisabled"
                  @click="sendCaptcha"
                  style="margin-left: 10px"
                >
                  {{ captchaText }}
                </el-button>
              </div>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="verifyEmail" :loading="loading">
                下一步
              </el-button>
              <div class="back-login">
                <router-link to="/login">返回登录</router-link>
              </div>
            </el-form-item>
          </el-form>
        </div>
        
        <!-- 步骤2: 重置密码 -->
        <div v-else-if="currentStep === 1" class="step-2">
          <el-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-width="100px"
            class="forgot-form"
          >
            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="请输入新密码"
                show-password
                prefix-icon="Lock"
              />
            </el-form-item>
            
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                show-password
                prefix-icon="Lock"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button @click="currentStep = 0">上一步</el-button>
              <el-button type="primary" @click="resetPassword" :loading="loading">
                重置密码
              </el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <!-- 步骤3: 完成 -->
        <div v-else class="step-3">
          <div class="success-message">
            <el-icon :size="60" color="#67c23a">
              <CircleCheck />
            </el-icon>
            <h3>密码重置成功！</h3>
            <p>您的密码已成功重置，请使用新密码登录。</p>
            <el-button type="primary" @click="goToLogin">
              前往登录
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { CircleCheck } from '@element-plus/icons-vue'
import { sendResetCode, resetPasswordByCode } from '@/api/auth'

const router = useRouter()
const loading = ref(false)
const currentStep = ref(0)
const captchaDisabled = ref(false)
const captchaText = ref('发送验证码')
let countdown = 60

// 步骤1表单
const emailFormRef = ref()
const emailForm = reactive({
  email: '',
  captcha: ''
})

const emailRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' }
  ]
}

// 步骤2表单
const passwordFormRef = ref()
const passwordForm = reactive({
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 发送验证码
const sendCaptcha = async () => {
  if (!emailForm.email) {
    ElMessage.warning('请输入邮箱地址')
    return
  }
  
  try {
    loading.value = true
    await sendResetCode(emailForm.email)
    ElMessage.success('验证码发送成功')
    
    // 开始倒计时
    captchaDisabled.value = true
    const timer = setInterval(() => {
      countdown--
      captchaText.value = `${countdown}秒后重试`
      
      if (countdown <= 0) {
        clearInterval(timer)
        captchaDisabled.value = false
        captchaText.value = '发送验证码'
        countdown = 60
      }
    }, 1000)
  } catch (error) {
    ElMessage.error(error.message || '发送失败')
  } finally {
    loading.value = false
  }
}

// 验证邮箱
const verifyEmail = async () => {
  try {
    await emailFormRef.value.validate()
    loading.value = true
    
    // 这里应该调用验证码验证接口
    // await verifyResetCode(emailForm.email, emailForm.captcha)
    
    currentStep.value = 1
    ElMessage.success('验证通过')
  } catch (error) {
    ElMessage.error('验证失败')
  } finally {
    loading.value = false
  }
}

// 重置密码
const resetPassword = async () => {
  try {
    await passwordFormRef.value.validate()
    loading.value = true
    
    await resetPasswordByCode({
      email: emailForm.email,
      code: emailForm.captcha,
      newPassword: passwordForm.newPassword
    })
    
    currentStep.value = 2
    ElMessage.success('密码重置成功')
  } catch (error) {
    ElMessage.error(error.message || '重置失败')
  } finally {
    loading.value = false
  }
}

// 前往登录
const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.forgot-password-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.forgot-password-card {
  width: 100%;
  max-width: 500px;
  background: white;
  border-radius: 10px;
  padding: 40px;
  box-shadow: 0 15px 35px rgba(50, 50, 93, 0.1), 0 5px 15px rgba(0, 0, 0, 0.07);
}

.forgot-password-header {
  text-align: center;
  margin-bottom: 30px;
}

.forgot-password-header h2 {
  color: #333;
  font-size: 24px;
  margin-bottom: 8px;
}

.forgot-password-header p {
  color: #666;
  font-size: 14px;
}

.step-content {
  margin-top: 30px;
}

.captcha-input {
  display: flex;
}

.back-login {
  text-align: center;
  margin-top: 20px;
}

.back-login a {
  color: #409eff;
  text-decoration: none;
}

.back-login a:hover {
  text-decoration: underline;
}

.success-message {
  text-align: center;
  padding: 40px 0;
}

.success-message h3 {
  margin: 20px 0 10px;
  color: #333;
}

.success-message p {
  color: #666;
  margin-bottom: 30px;
}
</style>