<template>
  <div class="category-list-container">
    <div class="list-header">
      <h2>分类管理</h2>
      <el-button type="primary" icon="Plus" @click="showAddDialog">
        添加分类
      </el-button>
    </div>
    
    <el-card>
      <!-- 分类表格 -->
      <el-table
        :data="categories"
        v-loading="loading"
        row-key="id"
        default-expand-all
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <el-table-column prop="name" label="分类名称">
          <template #default="{ row }">
            <span>{{ row.name }}</span>
            <el-tag
              v-if="row.isDefault"
              size="small"
              type="info"
              style="margin-left: 8px"
            >
              默认
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="slug" label="别名" width="150" />
        
        <el-table-column prop="description" label="描述" width="200" />
        
        <el-table-column prop="articleCount" label="文章数" width="100" align="center">
          <template #default="{ row }">
            <span class="article-count">{{ row.articleCount }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="order" label="排序" width="80" align="center">
          <template #default="{ row }">
            <el-input-number
              v-model="row.order"
              size="small"
              :min="0"
              @change="updateOrder(row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="editCategory(row)"
            >
              编辑
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="addSubCategory(row)"
            >
              添加子类
            </el-button>
            <el-popconfirm
              title="确定要删除这个分类吗？"
              @confirm="deleteCategory(row.id)"
            >
              <template #reference>
                <el-button
                  type="danger"
                  size="small"
                  :disabled="row.articleCount > 0"
                >
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="categoryDialogVisible"
      :title="dialogTitle"
      width="500px"
    >
      <el-form
        ref="categoryFormRef"
        :model="categoryForm"
        :rules="categoryRules"
        label-width="80px"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input
            v-model="categoryForm.name"
            placeholder="请输入分类名称"
          />
        </el-form-item>
        
        <el-form-item label="上级分类" prop="parentId">
          <el-tree-select
            v-model="categoryForm.parentId"
            :data="categoryTree"
            placeholder="请选择上级分类"
            check-strictly
            :props="{
              label: 'name',
              value: 'id',
              children: 'children'
            }"
          />
        </el-form-item>
        
        <el-form-item label="分类别名" prop="slug">
          <el-input
            v-model="categoryForm.slug"
            placeholder="请输入分类别名（用于URL）"
          />
        </el-form-item>
        
        <el-form-item label="分类描述">
          <el-input
            v-model="categoryForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述"
          />
        </el-form-item>
        
        <el-form-item label="排序">
          <el-input-number
            v-model="categoryForm.order"
            :min="0"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="categoryDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitCategory">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'

// 分类管理逻辑
</script>