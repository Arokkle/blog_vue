<template>
  <div class="profile-container">
    <h2 class="profile-title">个人资料</h2>
    
    <div class="profile-content">
      <!-- 左侧：个人信息 -->
      <div class="left-column">
        <el-card class="profile-card">
          <template #header>
            <div class="profile-header">
              <span>个人信息</span>
              <el-button
                type="primary"
                size="small"
                @click="editProfile"
                :disabled="editing"
              >
                {{ editing ? '编辑中...' : '编辑资料' }}
              </el-button>
            </div>
          </template>
          
          <div class="profile-info">
            <!-- 头像区域 -->
            <div class="avatar-section">
              <el-avatar
                :size="120"
                :src="profileForm.avatar"
                class="profile-avatar"
              >
                {{ getAvatarText(profileForm.username) }}
              </el-avatar>
              
              <el-upload
                class="avatar-upload"
                action="/api/upload"
                :show-file-list="false"
                :on-success="handleAvatarSuccess"
                :before-upload="beforeAvatarUpload"
              >
                <el-button type="primary" size="small">
                  更换头像
                </el-button>
              </el-upload>
              
              <div class="avatar-tips">
                支持 JPG、PNG 格式，建议尺寸 200×200px
              </div>
            </div>
            
            <!-- 基本信息 -->
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="100px"
              class="profile-form"
              :disabled="!editing"
            >
              <el-form-item label="用户名" prop="username">
                <el-input
                  v-model="profileForm.username"
                  placeholder="请输入用户名"
                  style="width: 300px"
                />
              </el-form-item>
              
              <el-form-item label="昵称" prop="nickname">
                <el-input
                  v-model="profileForm.nickname"
                  placeholder="请输入昵称"
                  style="width: 300px"
                />
                <div class="form-tips">显示在网站上的名称</div>
              </el-form-item>
              
              <el-form-item label="邮箱" prop="email">
                <el-input
                  v-model="profileForm.email"
                  placeholder="请输入邮箱"
                  style="width: 300px"
                />
              </el-form-item>
              
              <el-form-item label="个人网站">
                <el-input
                  v-model="profileForm.website"
                  placeholder="请输入个人网站地址"
                  style="width: 300px"
                />
              </el-form-item>
              
              <el-form-item label="个人简介">
                <el-input
                  v-model="profileForm.bio"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入个人简介"
                  style="width: 300px"
                  maxlength="200"
                  show-word-limit
                />
              </el-form-item>
              
              <el-form-item label="所在地">
                <el-input
                  v-model="profileForm.location"
                  placeholder="请输入所在地"
                  style="width: 300px"
                />
              </el-form-item>
              
              <el-form-item label="公司">
                <el-input
                  v-model="profileForm.company"
                  placeholder="请输入公司名称"
                  style="width: 300px"
                />
              </el-form-item>
              
              <el-form-item label="职位">
                <el-input
                  v-model="profileForm.jobTitle"
                  placeholder="请输入职位"
                  style="width: 300px"
                />
              </el-form-item>
              
              <div v-if="editing" class="form-actions">
                <el-button type="primary" @click="saveProfile">
                  保存
                </el-button>
                <el-button @click="cancelEdit">
                  取消
                </el-button>
              </div>
            </el-form>
          </div>
        </el-card>
        
        <!-- 账号安全 -->
        <el-card class="security-card">
          <template #header>
            <span>账号安全</span>
          </template>
          
          <div class="security-content">
            <div class="security-item">
              <div class="security-info">
                <div class="security-label">登录密码</div>
                <div class="security-value">********</div>
              </div>
              <el-button
                type="primary"
                size="small"
                @click="showPasswordDialog"
              >
                修改密码
              </el-button>
            </div>
            
            <div class="security-item">
              <div class="security-info">
                <div class="security-label">账号绑定</div>
                <div class="security-value">
                  <el-tag
                    v-if="profileForm.emailVerified"
                    type="success"
                    size="small"
                  >
                    邮箱已绑定
                  </el-tag>
                  <el-tag v-else type="warning" size="small">
                    邮箱未验证
                  </el-tag>
                </div>
              </div>
              <el-button
                v-if="!profileForm.emailVerified"
                type="primary"
                size="small"
                @click="verifyEmail"
              >
                验证邮箱
              </el-button>
            </div>
            
            <div class="security-item">
              <div class="security-info">
                <div class="security-label">登录设备</div>
                <div class="security-value">当前有 {{ devices.length }} 台设备</div>
              </div>
              <el-button
                type="primary"
                size="small"
                @click="showDevicesDialog"
              >
                管理设备
              </el-button>
            </div>
            
            <div class="security-item">
              <div class="security-info">
                <div class="security-label">账号状态</div>
                <div class="security-value">
                  <el-tag type="success" size="small">
                    正常
                  </el-tag>
                </div>
              </div>
              <el-button
                type="danger"
                size="small"
                @click="showDeleteDialog"
              >
                注销账号
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
      
      <!-- 右侧：统计和活动 -->
      <div class="right-column">
        <!-- 个人统计 -->
        <el-card class="stats-card">
          <template #header>
            <span>个人统计</span>
          </template>
          
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-icon article-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.articles }}</div>
                <div class="stat-label">文章数</div>
              </div>
            </div>
            
            <div class="stat-item">
              <div class="stat-icon comment-icon">
                <el-icon><ChatDotSquare /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.comments }}</div>
                <div class="stat-label">评论数</div>
              </div>
            </div>
            
            <div class="stat-item">
              <div class="stat-icon view-icon">
                <el-icon><View /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.views }}</div>
                <div class="stat-label">文章浏览</div>
              </div>
            </div>
            
            <div class="stat-item">
              <div class="stat-icon like-icon">
                <el-icon><Star /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.likes }}</div>
                <div class="stat-label">获赞数</div>
              </div>
            </div>
          </div>
        </el-card>
        
        <!-- 最近活动 -->
        <el-card class="activity-card">
          <template #header>
            <div class="activity-header">
              <span>最近活动</span>
              <el-button type="text" @click="loadMoreActivities">
                查看更多
              </el-button>
            </div>
          </template>
          
          <div class="activity-list">
            <div
              v-for="activity in activities"
              :key="activity.id"
              class="activity-item"
            >
              <div class="activity-icon">
                <el-icon :size="20">
                  <component :is="getActivityIcon(activity.type)" />
                </el-icon>
              </div>
              <div class="activity-content">
                <div class="activity-title">{{ activity.title }}</div>
                <div class="activity-time">{{ formatTime(activity.createdAt) }}</div>
              </div>
            </div>
            
            <div v-if="activities.length === 0" class="empty-activities">
              暂无活动记录
            </div>
          </div>
        </el-card>
        
        <!-- 登录日志 -->
        <el-card class="login-log-card">
          <template #header>
            <div class="login-log-header">
              <span>登录日志</span>
              <el-button type="text" @click="clearLoginLogs">
                清空记录
              </el-button>
            </div>
          </template>
          
          <el-table
            :data="loginLogs"
            height="250"
            style="width: 100%"
          >
            <el-table-column prop="ip" label="IP地址" width="150" />
            <el-table-column prop="location" label="登录地点" width="150" />
            <el-table-column prop="device" label="登录设备" width="180" />
            <el-table-column prop="browser" label="浏览器" width="150" />
            <el-table-column prop="createdAt" label="登录时间" width="180">
              <template #default="{ row }">
                {{ formatDateTime(row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                <el-tag
                  :type="row.success ? 'success' : 'danger'"
                  size="small"
                >
                  {{ row.success ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
    
    <!-- 修改密码对话框 -->
    <el-dialog
      v-model="passwordDialogVisible"
      title="修改密码"
      width="400px"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
      >
        <el-form-item label="当前密码" prop="currentPassword">
          <el-input
            v-model="passwordForm.currentPassword"
            type="password"
            placeholder="请输入当前密码"
            show-password
          />
        </el-form-item>
        
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
          <div class="form-tips">密码长度至少6位</div>
        </el-form-item>
        
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="passwordDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="changePassword">
            确认修改
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 设备管理对话框 -->
    <el-dialog
      v-model="devicesDialogVisible"
      title="登录设备管理"
      width="600px"
    >
      <div class="devices-dialog">
        <div class="devices-list">
          <div
            v-for="device in devices"
            :key="device.id"
            class="device-item"
            :class="{ current: device.isCurrent }"
          >
            <div class="device-icon">
              <el-icon :size="24">
                <Monitor v-if="device.type === 'desktop'" />
                <Iphone v-else-if="device.type === 'mobile'" />
                <Monitor v-else />
              </el-icon>
            </div>
            <div class="device-info">
              <div class="device-name">{{ device.name }}</div>
              <div class="device-details">
                <span class="device-location">{{ device.location }}</span>
                <span class="device-time">{{ formatTime(device.lastLogin) }}</span>
              </div>
            </div>
            <div class="device-actions">
              <el-button
                v-if="!device.isCurrent"
                type="danger"
                size="small"
                @click="logoutDevice(device.id)"
              >
                退出登录
              </el-button>
              <el-tag v-else type="info" size="small">当前设备</el-tag>
            </div>
          </div>
        </div>
        
        <div class="devices-tips">
          <h4>设备管理说明：</h4>
          <ul>
            <li>您可以查看所有已登录的设备</li>
            <li>点击"退出登录"可以远程登出该设备</li>
            <li>当前设备无法退出登录</li>
          </ul>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="devicesDialogVisible = false">关闭</el-button>
          <el-button type="danger" @click="logoutAllDevices">
            退出所有设备
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 注销账号对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="注销账号"
      width="500px"
    >
      <div class="delete-dialog">
        <el-alert
          title="警告"
          type="error"
          description="此操作将永久删除您的账号，包括所有文章、评论等数据，且不可恢复！"
          show-icon
          :closable="false"
        />
        
        <div class="delete-confirm">
          <p>请输入您的密码以确认注销：</p>
          <el-input
            v-model="deletePassword"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </div>
        
        <div class="delete-tips">
          <h4>注销前请注意：</h4>
          <ul>
            <li>您的所有文章将被删除</li>
            <li>您的所有评论将被删除</li>
            <li>您的个人数据将被永久清除</li>
            <li>此操作不可撤销</li>
          </ul>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteDialogVisible = false">取消</el-button>
          <el-button
            type="danger"
            @click="deleteAccount"
            :disabled="!deletePassword"
          >
            确认注销
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  ChatDotSquare,
  View,
  Star,
  Monitor,
  Iphone,
  Edit,
  Lock,
  Bell,
  User,
  Message
} from '@element-plus/icons-vue'
import {
  getProfile,
  updateProfile,
  changePassword,
  verifyEmail,
  getLoginDevices,
  logoutDevice,
  logoutAllDevices,
  getLoginLogs,
  clearLoginLogs,
  deleteAccount,
  getProfileStats,
  getActivities
} from '@/api/admin/profile'

const router = useRouter()

// 编辑状态
const editing = ref(false)

// 个人资料表单
const profileFormRef = ref()
const profileForm = reactive({
  username: '',
  nickname: '',
  email: '',
  website: '',
  bio: '',
  location: '',
  company: '',
  jobTitle: '',
  avatar: '',
  emailVerified: false
})

const profileRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

// 修改密码
const passwordDialogVisible = ref(false)
const passwordFormRef = ref()
const passwordForm = reactive({
  currentPassword: '',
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
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 设备管理
const devicesDialogVisible = ref(false)
const devices = ref([])

// 注销账号
const deleteDialogVisible = ref(false)
const deletePassword = ref('')

// 个人统计
const stats = reactive({
  articles: 0,
  comments: 0,
  views: 0,
  likes: 0
})

// 最近活动
const activities = ref([])

// 登录日志
const loginLogs = ref([])

// 加载个人资料
const loadProfile = async () => {
  try {
    const data = await getProfile()
    Object.assign(profileForm, data)
  } catch (error) {
    console.error('加载个人资料失败:', error)
    ElMessage.error('加载失败')
  }
}

// 加载个人统计
const loadStats = async () => {
  try {
    const data = await getProfileStats()
    Object.assign(stats, data)
  } catch (error) {
    console.error('加载统计失败:', error)
  }
}

// 加载最近活动
const loadActivities = async () => {
  try {
    const data = await getActivities({ limit: 10 })
    activities.value = data
  } catch (error) {
    console.error('加载活动失败:', error)
  }
}

// 加载更多活动
const loadMoreActivities = async () => {
  try {
    const data = await getActivities({ limit: 50 })
    activities.value = data
  } catch (error) {
    console.error('加载更多活动失败:', error)
  }
}

// 加载登录日志
const loadLoginLogs = async () => {
  try {
    const data = await getLoginLogs()
    loginLogs.value = data
  } catch (error) {
    console.error('加载登录日志失败:', error)
  }
}

// 加载登录设备
const loadDevices = async () => {
  try {
    const data = await getLoginDevices()
    devices.value = data
  } catch (error) {
    console.error('加载设备失败:', error)
  }
}

// 获取头像文本
const getAvatarText = (username) => {
  if (!username) return ''
  return username.charAt(0).toUpperCase()
}

// 获取活动图标
const getActivityIcon = (type) => {
  const iconMap = {
    login: User,
    logout: User,
    create_article: Edit,
    update_article: Edit,
    delete_article: Edit,
    comment: Message,
    like: Star,
    follow: Bell
  }
  return iconMap[type] || Bell
}

// 格式化时间
const formatTime = (date) => {
  const now = new Date()
  const target = new Date(date)
  const diff = now.getTime() - target.getTime()
  
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  
  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < 7 * day) {
    return `${Math.floor(diff / day)}天前`
  } else {
    return target.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit'
    })
  }
}

// 格式化日期时间
const formatDateTime = (date) => {
  return new Date(date).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 头像上传
const handleAvatarSuccess = (response) => {
  if (response.code === 0) {
    profileForm.avatar = response.data.url
    ElMessage.success('头像上传成功')
  }
}

const beforeAvatarUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB！')
  }
  
  return isImage && isLt2M
}

// 编辑资料
const editProfile = () => {
  editing.value = true
}

const cancelEdit = () => {
  editing.value = false
  loadProfile() // 重新加载原始数据
}

const saveProfile = async () => {
  try {
    await profileFormRef.value.validate()
    
    await updateProfile(profileForm)
    ElMessage.success('个人资料更新成功')
    editing.value = false
  } catch (error) {
    if (error.fields) {
      ElMessage.error('请检查表单填写是否正确')
    } else {
      console.error('更新失败:', error)
      ElMessage.error('更新失败')
    }
  }
}

// 修改密码
const showPasswordDialog = () => {
  passwordDialogVisible.value = true
  Object.assign(passwordForm, {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
}

const changePassword = async () => {
  try {
    await passwordFormRef.value.validate()
    
    await changePassword(passwordForm)
    ElMessage.success('密码修改成功')
    passwordDialogVisible.value = false
    
    // 清空表单
    Object.assign(passwordForm, {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
  } catch (error) {
    if (error.fields) {
      ElMessage.error('请检查表单填写是否正确')
    } else {
      console.error('修改密码失败:', error)
      ElMessage.error('修改失败，请检查当前密码是否正确')
    }
  }
}

// 验证邮箱
const verifyEmail = async () => {
  try {
    await verifyEmail()
    ElMessage.success('验证邮件已发送，请查收')
  } catch (error) {
    console.error('发送验证邮件失败:', error)
    ElMessage.error('发送失败')
  }
}

// 设备管理
const showDevicesDialog = async () => {
  await loadDevices()
  devicesDialogVisible.value = true
}

const logoutDevice = async (deviceId) => {
  try {
    await logoutDevice(deviceId)
    ElMessage.success('设备已退出登录')
    loadDevices()
  } catch (error) {
    console.error('退出设备失败:', error)
    ElMessage.error('操作失败')
  }
}

const logoutAllDevices = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要退出所有设备的登录吗？当前设备也会被退出！',
      '警告',
      { type: 'warning' }
    )
    
    await logoutAllDevices()
    ElMessage.success('所有设备已退出登录')
    devicesDialogVisible.value = false
    
    // 重新登录
    setTimeout(() => {
      router.push('/login')
    }, 1000)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('退出所有设备失败:', error)
      ElMessage.error('操作失败')
    }
  }
}

// 清空登录日志
const clearLoginLogs = async () => {
  try {
    await clearLoginLogs()
    ElMessage.success('登录日志已清空')
    loadLoginLogs()
  } catch (error) {
    console.error('清空登录日志失败:', error)
    ElMessage.error('清空失败')
  }
}

// 注销账号
const showDeleteDialog = () => {
  deleteDialogVisible.value = true
  deletePassword.value = ''
}

const deleteAccount = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要永久注销账号吗？此操作不可恢复！',
      '最后确认',
      { type: 'error' }
    )
    
    await deleteAccount(deletePassword.value)
    ElMessage.success('账号注销成功')
    deleteDialogVisible.value = false
    
    // 跳转到首页
    setTimeout(() => {
      router.push('/')
    }, 1000)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('注销账号失败:', error)
      ElMessage.error('注销失败，请检查密码')
    }
  }
}

onMounted(() => {
  loadProfile()
  loadStats()
  loadActivities()
  loadLoginLogs()
})
</script>

<style scoped>
.profile-container {
  padding: 20px;
}

.profile-title {
  margin-bottom: 20px;
  color: #303133;
}

.profile-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

@media (max-width: 1200px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
}

/* 左侧列 */
.left-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.profile-info {
  padding: 10px;
}

.avatar-section {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.profile-avatar {
  margin-bottom: 15px;
  border: 3px solid white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.avatar-tips {
  margin-top: 10px;
  font-size: 12px;
  color: #909399;
}

.profile-form {
  padding: 10px;
}

.form-tips {
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

.form-actions {
  margin-top: 20px;
  text-align: center;
}

/* 账号安全 */
.security-content {
  padding: 10px;
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #ebeef5;
}

.security-item:last-child {
  border-bottom: none;
}

.security-info {
  flex: 1;
}

.security-label {
  font-weight: 500;
  color: #303133;
  margin-bottom: 5px;
}

.security-value {
  color: #606266;
  font-size: 14px;
}

/* 右侧列 */
.right-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 个人统计 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border-radius: 8px;
  background: #f5f7fa;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
  font-size: 24px;
}

.article-icon { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
.comment-icon { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
.view-icon { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
.like-icon { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

/* 最近活动 */
.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.activity-list {
  max-height: 300px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #ebeef5;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: #409eff;
}

.activity-content {
  flex: 1;
}

.activity-title {
  color: #303133;
  margin-bottom: 5px;
}

.activity-time {
  font-size: 12px;
  color: #909399;
}

.empty-activities {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}

/* 登录日志 */
.login-log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 设备管理对话框 */
.devices-dialog {
  padding: 10px;
}

.devices-list {
  max-height: 300px;
  overflow-y: auto;
  margin-bottom: 20px;
}

.device-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  margin-bottom: 10px;
  background: white;
}

.device-item.current {
  border-color: #409eff;
  background: #f0f7ff;
}

.device-icon {
  margin-right: 15px;
  color: #409eff;
}

.device-info {
  flex: 1;
}

.device-name {
  font-weight: 500;
  color: #303133;
  margin-bottom: 5px;
}

.device-details {
  font-size: 12px;
  color: #909399;
}

.device-location {
  margin-right: 10px;
}

.device-actions {
  min-width: 100px;
  text-align: right;
}

.devices-tips {
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 13px;
  color: #606266;
}

.devices-tips h4 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #303133;
}

.devices-tips ul {
  margin: 0;
  padding-left: 20px;
}

/* 注销账号对话框 */
.delete-dialog {
  padding: 10px;
}

.delete-confirm {
  margin: 20px 0;
}

.delete-confirm p {
  margin-bottom: 10px;
  color: #606266;
}

.delete-tips {
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 13px;
  color: #606266;
}

.delete-tips h4 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #303133;
}

.delete-tips ul {
  margin: 0;
  padding-left: 20px;
}
</style>