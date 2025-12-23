<template>
  <div class="settings-container">
    <h2 class="settings-title">系统设置</h2>
    
    <el-card class="settings-card">
      <el-tabs v-model="activeTab">
        <!-- 基本设置 -->
        <el-tab-pane label="基本设置" name="basic">
          <el-form
            ref="basicFormRef"
            :model="basicForm"
            :rules="basicRules"
            label-width="120px"
            class="settings-form"
          >
            <el-form-item label="站点标题" prop="siteTitle">
              <el-input
                v-model="basicForm.siteTitle"
                placeholder="请输入站点标题"
                style="width: 300px"
              />
            </el-form-item>
            
            <el-form-item label="站点副标题">
              <el-input
                v-model="basicForm.siteSubtitle"
                placeholder="请输入站点副标题"
                style="width: 300px"
              />
            </el-form-item>
            
            <el-form-item label="站点描述">
              <el-input
                v-model="basicForm.siteDescription"
                type="textarea"
                :rows="3"
                placeholder="请输入站点描述"
                style="width: 400px"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
            
            <el-form-item label="站点关键词">
              <el-input
                v-model="basicForm.siteKeywords"
                placeholder="请输入站点关键词，用逗号分隔"
                style="width: 400px"
              />
              <div class="form-tips">用于SEO优化，多个关键词用逗号分隔</div>
            </el-form-item>
            
            <el-form-item label="站点Logo">
              <div class="logo-upload">
                <el-upload
                  class="logo-uploader"
                  action="/api/upload"
                  :show-file-list="false"
                  :on-success="handleLogoSuccess"
                  :before-upload="beforeLogoUpload"
                >
                  <img
                    v-if="basicForm.siteLogo"
                    :src="basicForm.siteLogo"
                    class="logo-image"
                  />
                  <div v-else class="logo-placeholder">
                    <el-icon><Picture /></el-icon>
                    <div>点击上传Logo</div>
                  </div>
                </el-upload>
                <div class="logo-tips">
                  建议尺寸：200×60px，支持 PNG、JPG 格式
                </div>
              </div>
            </el-form-item>
            
            <el-form-item label="站点图标">
              <div class="favicon-upload">
                <el-upload
                  class="favicon-uploader"
                  action="/api/upload"
                  :show-file-list="false"
                  :on-success="handleFaviconSuccess"
                  :before-upload="beforeFaviconUpload"
                >
                  <img
                    v-if="basicForm.siteFavicon"
                    :src="basicForm.siteFavicon"
                    class="favicon-image"
                  />
                  <div v-else class="favicon-placeholder">
                    <el-icon><Picture /></el-icon>
                    <div>点击上传Favicon</div>
                  </div>
                </el-upload>
                <div class="favicon-tips">
                  建议尺寸：32×32px，支持 ICO、PNG 格式
                </div>
              </div>
            </el-form-item>
            
            <el-form-item label="备案信息">
              <el-input
                v-model="basicForm.icpNumber"
                placeholder="请输入备案号"
                style="width: 300px"
              />
              <div class="form-tips">例如：京ICP备12345678号-1</div>
            </el-form-item>
            
            <el-form-item label="站长邮箱">
              <el-input
                v-model="basicForm.adminEmail"
                placeholder="请输入站长邮箱"
                style="width: 300px"
              />
            </el-form-item>
            
            <el-form-item label="站点地址">
              <el-input
                v-model="basicForm.siteUrl"
                placeholder="请输入站点地址"
                style="width: 400px"
              />
              <div class="form-tips">例如：https://www.example.com</div>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="saveBasicSettings">
                保存设置
              </el-button>
              <el-button @click="resetBasicSettings">
                恢复默认
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <!-- 外观设置 -->
        <el-tab-pane label="外观设置" name="appearance">
          <el-form
            ref="appearanceFormRef"
            :model="appearanceForm"
            label-width="120px"
            class="settings-form"
          >
            <el-form-item label="主题颜色">
              <el-color-picker
                v-model="appearanceForm.primaryColor"
                :predefine="predefineColors"
              />
              <div class="color-preview">
                <div
                  class="color-block"
                  :style="{ backgroundColor: appearanceForm.primaryColor }"
                ></div>
                <span class="color-value">{{ appearanceForm.primaryColor }}</span>
              </div>
            </el-form-item>
            
            <el-form-item label="主题模式">
              <el-radio-group v-model="appearanceForm.themeMode">
                <el-radio label="light">明亮模式</el-radio>
                <el-radio label="dark">暗黑模式</el-radio>
                <el-radio label="auto">自动切换</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="首页布局">
              <el-radio-group v-model="appearanceForm.homeLayout">
                <el-radio label="blog">博客布局</el-radio>
                <el-radio label="magazine">杂志布局</el-radio>
                <el-radio label="portfolio">作品集布局</el-radio>
              </el-radio-group>
              <div class="form-tips">选择首页文章的展示方式</div>
            </el-form-item>
            
            <el-form-item label="侧边栏位置">
              <el-radio-group v-model="appearanceForm.sidebarPosition">
                <el-radio label="right">右侧</el-radio>
                <el-radio label="left">左侧</el-radio>
                <el-radio label="hidden">隐藏</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="文章列表样式">
              <el-radio-group v-model="appearanceForm.articleListStyle">
                <el-radio label="card">卡片式</el-radio>
                <el-radio label="list">列表式</el-radio>
                <el-radio label="magazine">杂志式</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="自定义CSS">
              <el-input
                v-model="appearanceForm.customCSS"
                type="textarea"
                :rows="8"
                placeholder="请输入自定义CSS代码"
                style="width: 500px"
                resize="none"
              />
              <div class="form-tips">输入自定义CSS代码，覆盖默认样式</div>
            </el-form-item>
            
            <el-form-item label="自定义页脚">
              <el-input
                v-model="appearanceForm.customFooter"
                type="textarea"
                :rows="3"
                placeholder="请输入自定义页脚HTML代码"
                style="width: 500px"
              />
              <div class="form-tips">支持HTML代码，显示在页面底部</div>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="saveAppearanceSettings">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <!-- 评论设置 -->
        <el-tab-pane label="评论设置" name="comment">
          <el-form
            ref="commentFormRef"
            :model="commentForm"
            label-width="180px"
            class="settings-form"
          >
            <el-form-item label="开启评论功能">
              <el-switch v-model="commentForm.enableComment" />
              <div class="form-tips">关闭后，所有文章将无法评论</div>
            </el-form-item>
            
            <el-form-item label="评论审核机制">
              <el-radio-group v-model="commentForm.commentAudit">
                <el-radio label="auto">自动通过</el-radio>
                <el-radio label="manual">人工审核</el-radio>
              </el-radio-group>
              <div class="form-tips">设置新评论是否需要审核</div>
            </el-form-item>
            
            <el-form-item label="评论回复通知">
              <el-switch v-model="commentForm.replyNotification" />
              <div class="form-tips">开启后，评论被回复时会发送邮件通知</div>
            </el-form-item>
            
            <el-form-item label="评论嵌套深度">
              <el-input-number
                v-model="commentForm.commentDepth"
                :min="1"
                :max="5"
              />
              <div class="form-tips">允许评论嵌套的层级数</div>
            </el-form-item>
            
            <el-form-item label="评论分页数量">
              <el-input-number
                v-model="commentForm.commentsPerPage"
                :min="10"
                :max="100"
              />
              <div class="form-tips">每页显示的评论数量</div>
            </el-form-item>
            
            <el-form-item label="评论排序方式">
              <el-select v-model="commentForm.commentOrder" style="width: 200px">
                <el-option label="最新优先" value="newest" />
                <el-option label="最早优先" value="oldest" />
                <el-option label="最热优先" value="hottest" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="禁止评论关键字">
              <el-input
                v-model="commentForm.bannedKeywords"
                type="textarea"
                :rows="4"
                placeholder="请输入禁止的关键字，每行一个"
                style="width: 400px"
              />
              <div class="form-tips">包含这些关键字的评论将被自动屏蔽</div>
            </el-form-item>
            
            <el-form-item label="评论者需填写信息">
              <el-checkbox-group v-model="commentForm.requiredFields">
                <el-checkbox label="name">姓名</el-checkbox>
                <el-checkbox label="email">邮箱</el-checkbox>
                <el-checkbox label="website">网址</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            
            <el-form-item label="防垃圾评论">
              <el-checkbox v-model="commentForm.antiSpam">启用反垃圾评论</el-checkbox>
              <div class="form-tips">使用算法过滤垃圾评论</div>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="saveCommentSettings">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <!-- SEO设置 -->
        <el-tab-pane label="SEO设置" name="seo">
          <el-form
            ref="seoFormRef"
            :model="seoForm"
            label-width="150px"
            class="settings-form"
          >
            <el-form-item label="开启SEO优化">
              <el-switch v-model="seoForm.enableSEO" />
            </el-form-item>
            
            <el-form-item label="文章URL格式">
              <el-radio-group v-model="seoForm.urlFormat">
                <el-radio label="id">数字ID</el-radio>
                <el-radio label="slug">自定义别名</el-radio>
                <el-radio label="date-slug">日期+别名</el-radio>
              </el-radio-group>
              <div class="form-tips">设置文章的URL格式</div>
            </el-form-item>
            
            <el-form-item label="首页标题">
              <el-input
                v-model="seoForm.homeTitle"
                placeholder="请输入首页标题"
                style="width: 400px"
              />
            </el-form-item>
            
            <el-form-item label="首页描述">
              <el-input
                v-model="seoForm.homeDescription"
                type="textarea"
                :rows="3"
                placeholder="请输入首页描述"
                style="width: 400px"
              />
            </el-form-item>
            
            <el-form-item label="开启网站地图">
              <el-switch v-model="seoForm.enableSitemap" />
              <div class="form-tips">开启后会自动生成sitemap.xml</div>
            </el-form-item>
            
            <el-form-item label="开启Robots.txt">
              <el-switch v-model="seoForm.enableRobots" />
              <div class="form-tips">开启后会自动生成robots.txt</div>
            </el-form-item>
            
            <el-form-item label="百度站长平台">
              <el-input
                v-model="seoForm.baiduSiteVerification"
                placeholder="请输入百度验证码"
                style="width: 300px"
              />
            </el-form-item>
            
            <el-form-item label="Google Search Console">
              <el-input
                v-model="seoForm.googleSiteVerification"
                placeholder="请输入Google验证码"
                style="width: 300px"
              />
            </el-form-item>
            
            <el-form-item label="开启结构化数据">
              <el-switch v-model="seoForm.enableSchema" />
              <div class="form-tips">为文章添加Schema.org结构化数据</div>
            </el-form-item>
            
            <el-form-item label="开启Canonical链接">
              <el-switch v-model="seoForm.enableCanonical" />
              <div class="form-tips">防止重复内容被搜索引擎收录</div>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="saveSeoSettings">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <!-- 邮件设置 -->
        <el-tab-pane label="邮件设置" name="email">
          <el-form
            ref="emailFormRef"
            :model="emailForm"
            :rules="emailRules"
            label-width="180px"
            class="settings-form"
          >
            <el-form-item label="邮件服务">
              <el-select
                v-model="emailForm.emailService"
                placeholder="请选择邮件服务"
                style="width: 200px"
              >
                <el-option label="SMTP" value="smtp" />
                <el-option label="SendGrid" value="sendgrid" />
                <el-option label="Mailgun" value="mailgun" />
                <el-option label="自定义" value="custom" />
              </el-select>
            </el-form-item>
            
            <template v-if="emailForm.emailService === 'smtp'">
              <el-form-item label="SMTP服务器" prop="smtpHost">
                <el-input
                  v-model="emailForm.smtpHost"
                  placeholder="例如：smtp.example.com"
                  style="width: 300px"
                />
              </el-form-item>
              
              <el-form-item label="SMTP端口" prop="smtpPort">
                <el-input
                  v-model="emailForm.smtpPort"
                  placeholder="例如：465"
                  style="width: 150px"
                />
              </el-form-item>
              
              <el-form-item label="加密方式">
                <el-radio-group v-model="emailForm.smtpEncryption">
                  <el-radio label="ssl">SSL</el-radio>
                  <el-radio label="tls">TLS</el-radio>
                  <el-radio label="none">无</el-radio>
                </el-radio-group>
              </el-form-item>
              
              <el-form-item label="发件邮箱" prop="smtpUsername">
                <el-input
                  v-model="emailForm.smtpUsername"
                  placeholder="请输入发件邮箱"
                  style="width: 300px"
                />
              </el-form-item>
              
              <el-form-item label="发件密码" prop="smtpPassword">
                <el-input
                  v-model="emailForm.smtpPassword"
                  type="password"
                  placeholder="请输入邮箱密码或授权码"
                  style="width: 300px"
                  show-password
                />
              </el-form-item>
            </template>
            
            <el-form-item label="发件人名称">
              <el-input
                v-model="emailForm.senderName"
                placeholder="请输入发件人名称"
                style="width: 300px"
              />
            </el-form-item>
            
            <el-form-item label="测试收件邮箱">
              <el-input
                v-model="testEmail"
                placeholder="请输入测试邮箱地址"
                style="width: 300px"
              />
              <el-button
                type="primary"
                @click="sendTestEmail"
                style="margin-left: 10px"
              >
                发送测试邮件
              </el-button>
            </el-form-item>
            
            <el-form-item label="启用邮件通知">
              <el-checkbox v-model="emailForm.enableNewComment">新评论通知</el-checkbox>
              <el-checkbox v-model="emailForm.enableCommentReply">评论回复通知</el-checkbox>
              <el-checkbox v-model="emailForm.enableUserRegister">用户注册通知</el-checkbox>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="saveEmailSettings">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <!-- 备份与恢复 -->
        <el-tab-pane label="备份与恢复" name="backup">
          <div class="backup-container">
            <el-card class="backup-card">
              <template #header>
                <div class="backup-header">
                  <span>数据备份</span>
                  <el-button type="primary" @click="createBackup">
                    创建备份
                  </el-button>
                </div>
              </template>
              
              <el-table :data="backupList" v-loading="backupLoading">
                <el-table-column prop="name" label="备份名称" width="200" />
                <el-table-column prop="size" label="大小" width="100">
                  <template #default="{ row }">
                    {{ formatFileSize(row.size) }}
                  </template>
                </el-table-column>
                <el-table-column prop="createdAt" label="备份时间" width="180">
                  <template #default="{ row }">
                    {{ formatDateTime(row.createdAt) }}
                  </template>
                </el-table-column>
                <el-table-column prop="type" label="类型" width="100">
                  <template #default="{ row }">
                    <el-tag size="small">{{ row.type }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="200">
                  <template #default="{ row }">
                    <el-button
                      type="primary"
                      size="small"
                      @click="downloadBackup(row)"
                    >
                      下载
                    </el-button>
                    <el-button
                      type="success"
                      size="small"
                      @click="restoreBackup(row)"
                    >
                      恢复
                    </el-button>
                    <el-popconfirm
                      title="确定要删除这个备份吗？"
                      @confirm="deleteBackup(row)"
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
              
              <div class="backup-tips">
                <h4>备份说明：</h4>
                <ul>
                  <li>备份包含文章、评论、分类、标签等所有数据</li>
                  <li>建议定期备份，以防数据丢失</li>
                  <li>恢复备份将覆盖当前所有数据，请谨慎操作</li>
                </ul>
              </div>
            </el-card>
            
            <el-card class="restore-card">
              <template #header>
                <span>恢复数据</span>
              </template>
              
              <div class="restore-content">
                <el-upload
                  class="restore-upload"
                  drag
                  :action="uploadAction"
                  :on-success="handleRestoreSuccess"
                  :before-upload="beforeRestoreUpload"
                  :show-file-list="false"
                >
                  <el-icon :size="50" color="#409eff">
                    <UploadFilled />
                  </el-icon>
                  <div class="restore-text">
                    <div>将备份文件拖到此处，或<em>点击上传</em></div>
                    <div class="restore-tips">支持JSON格式的备份文件</div>
                  </div>
                </el-upload>
                
                <div class="restore-options">
                  <el-checkbox v-model="restoreOptions.overwriteData">
                    覆盖现有数据
                  </el-checkbox>
                  <el-checkbox v-model="restoreOptions.keepUsers">
                    保留现有用户
                  </el-checkbox>
                  <el-checkbox v-model="restoreOptions.keepSettings">
                    保留系统设置
                  </el-checkbox>
                </div>
              </div>
            </el-card>
            
            <el-card class="export-card">
              <template #header>
                <span>数据导出</span>
              </template>
              
              <div class="export-content">
                <div class="export-options">
                  <el-checkbox-group v-model="exportOptions">
                    <el-checkbox label="articles">文章</el-checkbox>
                    <el-checkbox label="comments">评论</el-checkbox>
                    <el-checkbox label="categories">分类</el-checkbox>
                    <el-checkbox label="tags">标签</el-checkbox>
                    <el-checkbox label="users">用户</el-checkbox>
                  </el-checkbox-group>
                </div>
                
                <el-button
                  type="primary"
                  @click="exportData"
                  :disabled="exportOptions.length === 0"
                >
                  导出选中数据
                </el-button>
                
                <div class="export-tips">
                  <h4>导出说明：</h4>
                  <ul>
                    <li>导出的数据为JSON格式</li>
                    <li>可以用于数据迁移或数据分析</li>
                    <li>导出不包含媒体文件，需要单独备份</li>
                  </ul>
                </div>
              </div>
            </el-card>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 系统信息 -->
    <el-card class="system-info-card">
      <template #header>
        <span>系统信息</span>
      </template>
      
      <el-descriptions :column="2" border>
        <el-descriptions-item label="系统版本">
          {{ systemInfo.version }}
        </el-descriptions-item>
        <el-descriptions-item label="Vue版本">
          {{ systemInfo.vueVersion }}
        </el-descriptions-item>
        <el-descriptions-item label="Node版本">
          {{ systemInfo.nodeVersion }}
        </el-descriptions-item>
        <el-descriptions-item label="数据库">
          {{ systemInfo.database }}
        </el-descriptions-item>
        <el-descriptions-item label="服务器时间">
          {{ currentTime }}
        </el-descriptions-item>
        <el-descriptions-item label="运行时间">
          {{ formatUptime(systemInfo.uptime) }}
        </el-descriptions-item>
        <el-descriptions-item label="文章总数">
          {{ systemInfo.articleCount }}
        </el-descriptions-item>
        <el-descriptions-item label="评论总数">
          {{ systemInfo.commentCount }}
        </el-descriptions-item>
      </el-descriptions>
      
      <div class="system-actions">
        <el-button type="primary" @click="clearCache">
          清除缓存
        </el-button>
        <el-button type="warning" @click="checkUpdate">
          检查更新
        </el-button>
        <el-button type="danger" @click="showResetDialog">
          重置系统
        </el-button>
      </div>
    </el-card>
    
    <!-- 重置系统对话框 -->
    <el-dialog
      v-model="resetDialogVisible"
      title="重置系统"
      width="400px"
    >
      <div class="reset-dialog">
        <el-alert
          title="警告"
          type="warning"
          description="此操作将清除所有数据，包括文章、评论、用户等，且不可恢复！"
          show-icon
          :closable="false"
        />
        
        <div class="reset-confirm">
          <p>请输入管理员密码以确认重置：</p>
          <el-input
            v-model="resetPassword"
            type="password"
            placeholder="请输入管理员密码"
            show-password
          />
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="resetDialogVisible = false">取消</el-button>
          <el-button
            type="danger"
            @click="resetSystem"
            :disabled="!resetPassword"
          >
            确认重置
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture, UploadFilled } from '@element-plus/icons-vue'
import {
  getSettings,
  saveSettings,
  getSystemInfo,
  createBackup,
  getBackupList,
  deleteBackup,
  restoreBackup,
  exportData,
  clearCache,
  checkUpdate,
  resetSystem,
  testEmailService
} from '@/api/admin/settings'

const activeTab = ref('basic')

// 基本设置
const basicFormRef = ref()
const basicForm = reactive({
  siteTitle: '个人博客',
  siteSubtitle: '记录生活，分享技术',
  siteDescription: '一个专注于技术分享和个人成长的博客',
  siteKeywords: '博客,技术,编程,前端',
  siteLogo: '',
  siteFavicon: '',
  icpNumber: '',
  adminEmail: '',
  siteUrl: 'https://example.com'
})

const basicRules = {
  siteTitle: [
    { required: true, message: '请输入站点标题', trigger: 'blur' }
  ]
}

// 外观设置
const appearanceFormRef = ref()
const appearanceForm = reactive({
  primaryColor: '#409eff',
  themeMode: 'light',
  homeLayout: 'blog',
  sidebarPosition: 'right',
  articleListStyle: 'card',
  customCSS: '',
  customFooter: ''
})

const predefineColors = [
  '#409eff',
  '#67c23a',
  '#e6a23c',
  '#f56c6c',
  '#909399',
  '#ff5c93',
  '#36cfc9',
  '#ffc53d'
]

// 评论设置
const commentFormRef = ref()
const commentForm = reactive({
  enableComment: true,
  commentAudit: 'manual',
  replyNotification: true,
  commentDepth: 3,
  commentsPerPage: 20,
  commentOrder: 'newest',
  bannedKeywords: '',
  requiredFields: ['name', 'email'],
  antiSpam: true
})

// SEO设置
const seoFormRef = ref()
const seoForm = reactive({
  enableSEO: true,
  urlFormat: 'slug',
  homeTitle: '',
  homeDescription: '',
  enableSitemap: true,
  enableRobots: true,
  baiduSiteVerification: '',
  googleSiteVerification: '',
  enableSchema: true,
  enableCanonical: true
})

// 邮件设置
const emailFormRef = ref()
const emailForm = reactive({
  emailService: 'smtp',
  smtpHost: '',
  smtpPort: '465',
  smtpEncryption: 'ssl',
  smtpUsername: '',
  smtpPassword: '',
  senderName: '',
  enableNewComment: true,
  enableCommentReply: true,
  enableUserRegister: true
})

const emailRules = {
  smtpHost: [
    { required: true, message: '请输入SMTP服务器地址', trigger: 'blur' }
  ],
  smtpPort: [
    { required: true, message: '请输入SMTP端口', trigger: 'blur' }
  ],
  smtpUsername: [
    { required: true, message: '请输入发件邮箱', trigger: 'blur' }
  ],
  smtpPassword: [
    { required: true, message: '请输入邮箱密码', trigger: 'blur' }
  ]
}

const testEmail = ref('')

// 备份相关
const backupList = ref([])
const backupLoading = ref(false)
const restoreOptions = reactive({
  overwriteData: true,
  keepUsers: false,
  keepSettings: false
})
const exportOptions = ref(['articles', 'comments', 'categories'])

// 系统信息
const systemInfo = reactive({
  version: '1.0.0',
  vueVersion: '3.2.0',
  nodeVersion: '16.14.0',
  database: 'MySQL 8.0',
  uptime: 0,
  articleCount: 0,
  commentCount: 0
})

const currentTime = ref('')
let timer = null

// 重置系统
const resetDialogVisible = ref(false)
const resetPassword = ref('')

// 加载设置
const loadSettings = async () => {
  try {
    const data = await getSettings()
    
    // 合并设置数据
    Object.assign(basicForm, data.basic || {})
    Object.assign(appearanceForm, data.appearance || {})
    Object.assign(commentForm, data.comment || {})
    Object.assign(seoForm, data.seo || {})
    Object.assign(emailForm, data.email || {})
  } catch (error) {
    console.error('加载设置失败:', error)
  }
}

// 加载备份列表
const loadBackupList = async () => {
  try {
    backupLoading.value = true
    const data = await getBackupList()
    backupList.value = data
  } catch (error) {
    console.error('加载备份列表失败:', error)
  } finally {
    backupLoading.value = false
  }
}

// 加载系统信息
const loadSystemInfo = async () => {
  try {
    const data = await getSystemInfo()
    Object.assign(systemInfo, data)
  } catch (error) {
    console.error('加载系统信息失败:', error)
  }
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

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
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

// 格式化运行时间
const formatUptime = (seconds) => {
  const days = Math.floor(seconds / (3600 * 24))
  const hours = Math.floor((seconds % (3600 * 24)) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  const parts = []
  if (days > 0) parts.push(`${days}天`)
  if (hours > 0) parts.push(`${hours}小时`)
  if (minutes > 0) parts.push(`${minutes}分钟`)
  
  return parts.join(' ') || '0分钟'
}

// 图片上传处理
const handleLogoSuccess = (response) => {
  if (response.code === 0) {
    basicForm.siteLogo = response.data.url
    ElMessage.success('Logo上传成功')
  }
}

const beforeLogoUpload = (file) => {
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

const handleFaviconSuccess = (response) => {
  if (response.code === 0) {
    basicForm.siteFavicon = response.data.url
    ElMessage.success('Favicon上传成功')
  }
}

const beforeFaviconUpload = (file) => {
  const isImage = file.type.startsWith('image/') || file.type === 'image/x-icon'
  const isLt1M = file.size / 1024 / 1024 < 1
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
  }
  if (!isLt1M) {
    ElMessage.error('文件大小不能超过 1MB！')
  }
  
  return isImage && isLt1M
}

// 保存设置方法
const saveBasicSettings = async () => {
  try {
    await basicFormRef.value.validate()
    
    await saveSettings({
      type: 'basic',
      data: basicForm
    })
    
    ElMessage.success('基本设置保存成功')
  } catch (error) {
    if (error.fields) {
      ElMessage.error('请检查表单填写是否正确')
    } else {
      console.error('保存失败:', error)
      ElMessage.error('保存失败')
    }
  }
}

const resetBasicSettings = () => {
  Object.assign(basicForm, {
    siteTitle: '个人博客',
    siteSubtitle: '记录生活，分享技术',
    siteDescription: '一个专注于技术分享和个人成长的博客',
    siteKeywords: '博客,技术,编程,前端',
    siteLogo: '',
    siteFavicon: '',
    icpNumber: '',
    adminEmail: '',
    siteUrl: 'https://example.com'
  })
  ElMessage.info('已恢复为默认设置')
}

const saveAppearanceSettings = async () => {
  try {
    await saveSettings({
      type: 'appearance',
      data: appearanceForm
    })
    
    ElMessage.success('外观设置保存成功')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

const saveCommentSettings = async () => {
  try {
    await saveSettings({
      type: 'comment',
      data: commentForm
    })
    
    ElMessage.success('评论设置保存成功')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

const saveSeoSettings = async () => {
  try {
    await saveSettings({
      type: 'seo',
      data: seoForm
    })
    
    ElMessage.success('SEO设置保存成功')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

const saveEmailSettings = async () => {
  try {
    await emailFormRef.value.validate()
    
    await saveSettings({
      type: 'email',
      data: emailForm
    })
    
    ElMessage.success('邮件设置保存成功')
  } catch (error) {
    if (error.fields) {
      ElMessage.error('请检查表单填写是否正确')
    } else {
      console.error('保存失败:', error)
      ElMessage.error('保存失败')
    }
  }
}

// 发送测试邮件
const sendTestEmail = async () => {
  if (!testEmail.value) {
    ElMessage.warning('请输入测试邮箱地址')
    return
  }
  
  try {
    await testEmailService(testEmail.value)
    ElMessage.success('测试邮件发送成功，请查收')
  } catch (error) {
    console.error('发送测试邮件失败:', error)
    ElMessage.error('发送失败，请检查邮件设置')
  }
}

// 备份相关方法
const createBackup = async () => {
  try {
    await createBackup()
    ElMessage.success('备份创建成功')
    loadBackupList()
  } catch (error) {
    console.error('创建备份失败:', error)
    ElMessage.error('创建备份失败')
  }
}

const downloadBackup = (backup) => {
  // 实现下载备份文件
  ElMessage.info('下载备份功能开发中')
}

const restoreBackup = async (backup) => {
  try {
    await ElMessageBox.confirm(
      '确定要恢复这个备份吗？这将覆盖当前数据，且不可恢复！',
      '警告',
      { type: 'warning' }
    )
    
    await restoreBackup(backup.id, restoreOptions)
    ElMessage.success('数据恢复成功，请刷新页面')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('恢复备份失败:', error)
      ElMessage.error('恢复备份失败')
    }
  }
}

const deleteBackup = async (backup) => {
  try {
    await deleteBackup(backup.id)
    ElMessage.success('备份删除成功')
    loadBackupList()
  } catch (error) {
    console.error('删除备份失败:', error)
    ElMessage.error('删除备份失败')
  }
}

const handleRestoreSuccess = (response) => {
  if (response.code === 0) {
    ElMessage.success('备份文件上传成功')
    // 处理上传的备份文件
  }
}

const beforeRestoreUpload = (file) => {
  const isJSON = file.type === 'application/json' || file.name.endsWith('.json')
  const isLt10M = file.size / 1024 / 1024 < 10
  
  if (!isJSON) {
    ElMessage.error('只能上传JSON格式的备份文件！')
  }
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB！')
  }
  
  return isJSON && isLt10M
}

const exportData = async () => {
  try {
    await exportData(exportOptions.value)
    ElMessage.success('数据导出成功')
  } catch (error) {
    console.error('导出数据失败:', error)
    ElMessage.error('导出失败')
  }
}

// 系统操作
const clearCache = async () => {
  try {
    await clearCache()
    ElMessage.success('缓存清除成功')
  } catch (error) {
    console.error('清除缓存失败:', error)
    ElMessage.error('清除缓存失败')
  }
}

const checkUpdate = async () => {
  try {
    const updateInfo = await checkUpdate()
    if (updateInfo.hasUpdate) {
      ElMessageBox.confirm(
        `发现新版本 ${updateInfo.version}，是否立即更新？`,
        '系统更新',
        {
          type: 'info',
          confirmButtonText: '更新',
          cancelButtonText: '取消'
        }
      ).then(() => {
        // 执行更新
        ElMessage.success('开始更新系统...')
      })
    } else {
      ElMessage.success('当前已是最新版本')
    }
  } catch (error) {
    console.error('检查更新失败:', error)
    ElMessage.error('检查更新失败')
  }
}

const showResetDialog = () => {
  resetDialogVisible.value = true
  resetPassword.value = ''
}

const resetSystem = async () => {
  try {
    await resetSystem(resetPassword.value)
    ElMessage.success('系统重置成功，正在重新启动...')
    resetDialogVisible.value = false
    
    // 延迟刷新页面
    setTimeout(() => {
      window.location.reload()
    }, 2000)
  } catch (error) {
    console.error('重置系统失败:', error)
    ElMessage.error('重置失败，请检查密码')
  }
}

onMounted(() => {
  loadSettings()
  loadBackupList()
  loadSystemInfo()
  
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
.settings-container {
  padding: 20px;
}

.settings-title {
  margin-bottom: 20px;
  color: #303133;
}

.settings-card {
  margin-bottom: 20px;
}

.settings-form {
  padding: 20px;
}

.form-tips {
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

/* Logo上传 */
.logo-upload,
.favicon-upload {
  display: flex;
  align-items: flex-start;
}

.logo-uploader,
.favicon-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  margin-right: 20px;
}

.logo-uploader {
  width: 200px;
  height: 60px;
}

.favicon-uploader {
  width: 60px;
  height: 60px;
}

.logo-image,
.favicon-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.logo-placeholder,
.favicon-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8c939d;
  font-size: 12px;
}

.logo-tips,
.favicon-tips {
  font-size: 12px;
  color: #909399;
  max-width: 200px;
}

/* 颜色预览 */
.color-preview {
  display: flex;
  align-items: center;
  margin-left: 20px;
}

.color-block {
  width: 30px;
  height: 30px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  margin-right: 10px;
}

/* 备份与恢复 */
.backup-container {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.backup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.backup-tips,
.restore-tips,
.export-tips {
  margin-top: 20px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 13px;
  color: #606266;
}

.backup-tips h4,
.export-tips h4 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #303133;
}

.backup-tips ul,
.export-tips ul {
  margin: 0;
  padding-left: 20px;
}

.restore-content,
.export-content {
  padding: 20px;
}

.restore-upload {
  margin-bottom: 20px;
}

.restore-text {
  margin-top: 10px;
}

.restore-text em {
  color: #409eff;
  font-style: normal;
}

.restore-options,
.export-options {
  margin-bottom: 20px;
}

.export-options {
  margin-bottom: 20px;
}

.export-options :deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 系统信息 */
.system-info-card {
  margin-top: 20px;
}

.system-actions {
  margin-top: 20px;
  text-align: right;
}

/* 重置对话框 */
.reset-dialog {
  padding: 10px;
}

.reset-confirm {
  margin-top: 20px;
}

.reset-confirm p {
  margin-bottom: 10px;
  color: #606266;
}
</style>