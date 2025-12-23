<template>
  <div class="comment-list-container">
    <div class="list-header">
      <h2>评论管理</h2>
    </div>
    
    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="评论内容">
          <el-input
            v-model="filterForm.content"
            placeholder="请输入评论内容"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="文章标题">
          <el-input
            v-model="filterForm.articleTitle"
            placeholder="请输入文章标题"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="评论状态">
          <el-select
            v-model="filterForm.status"
            placeholder="请选择状态"
            clearable
          >
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="loadComments">
            搜索
          </el-button>
          <el-button @click="resetFilter">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 评论列表 -->
    <el-card>
      <el-table
        :data="comments"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="author" label="评论者" width="120">
          <template #default="{ row }">
            <div class="comment-author">
              <el-avatar :size="30" :src="row.avatar" />
              <span class="author-name">{{ row.author }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="content" label="评论内容" min-width="300">
          <template #default="{ row }">
            <div class="comment-content">
              {{ row.content }}
              <div v-if="row.parentComment" class="reply-to">
                回复：{{ row.parentComment.author }}
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="articleTitle" label="所属文章" width="200">
          <template #default="{ row }">
            <router-link
              :to="{ name: 'ArticleDetail', params: { id: row.articleId } }"
              target="_blank"
              class="article-link"
            >
              {{ row.articleTitle }}
            </router-link>
          </template>
        </el-table-column>
        
        <el-table-column prop="createdAt" label="评论时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="getStatusType(row.status)"
              size="small"
            >
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="approveComment(row.id)"
              v-if="row.status === 'pending'"
            >
              通过
            </el-button>
            <el-button
              type="warning"
              size="small"
              @click="rejectComment(row.id)"
              v-if="row.status === 'pending'"
            >
              拒绝
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="replyComment(row)"
            >
              回复
            </el-button>
            <el-popconfirm
              title="确定要删除这条评论吗？"
              @confirm="deleteComment(row.id)"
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
      
      <!-- 回复对话框 -->
      <el-dialog
        v-model="replyDialogVisible"
        title="回复评论"
        width="500px"
      >
        <el-form :model="replyForm" label-width="80px">
          <el-form-item label="回复内容">
            <el-input
              v-model="replyForm.content"
              type="textarea"
              :rows="4"
              placeholder="请输入回复内容"
            />
          </el-form-item>
        </el-form>
        
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="replyDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitReply">确定</el-button>
          </span>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 评论数据和方法
// 实现评论的加载、筛选、操作等功能
</script>