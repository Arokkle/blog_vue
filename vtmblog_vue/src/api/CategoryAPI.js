import { BaseAPI } from './BaseAPI';

/**
 * 分类相关API
 */
export class CategoryAPI extends BaseAPI {
  /**
   * 获取分类列表
   * @param {object} params - 查询参数
   * @returns {Promise} 分类列表
   */
  async getCategories(params = {}) {
    const defaultParams = {
      page: 1,
      limit: 50,
      sortBy: 'order',
      order: 'asc'
    };
    
    return this.get('/categories', { ...defaultParams, ...params });
  }

  /**
   * 获取分类详情
   * @param {string|number} id - 分类ID
   * @returns {Promise} 分类详情
   */
  async getCategory(id) {
    return this.get(`/categories/${id}`);
  }

  /**
   * 创建分类
   * @param {object} categoryData - 分类数据
   * @returns {Promise} 创建的分类
   */
  async createCategory(categoryData) {
    return this.post('/categories', categoryData);
  }

  /**
   * 更新分类
   * @param {string|number} id - 分类ID
   * @param {object} categoryData - 分类数据
   * @returns {Promise} 更新结果
   */
  async updateCategory(id, categoryData) {
    return this.put(`/categories/${id}`, categoryData);
  }

  /**
   * 删除分类
   * @param {string|number} id - 分类ID
   * @returns {Promise} 删除结果
   */
  async deleteCategory(id) {
    return this.delete(`/categories/${id}`);
  }

  /**
   * 获取分类下的文章
   * @param {string|number} categoryId - 分类ID
   * @param {object} params - 查询参数
   * @returns {Promise} 文章列表
   */
  async getCategoryArticles(categoryId, params = {}) {
    return this.get(`/categories/${categoryId}/articles`, params);
  }

  /**
   * 更新分类排序
   * @param {array} sortData - 排序数据
   * @returns {Promise} 排序结果
   */
  async updateCategoryOrder(sortData) {
    return this.put('/categories/order', sortData);
  }

  /**
   * 获取分类统计
   * @returns {Promise} 统计数据
   */
  async getCategoryStats() {
    return this.get('/categories/stats');
  }
}