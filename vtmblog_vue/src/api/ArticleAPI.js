import { BaseAPI } from './BaseAPI';

/**
 * 文章相关API
 */
export class ArticleAPI extends BaseAPI {
  /**
   * 获取文章列表（访客）
   * @param {object} params - 查询参数
   * @returns {Promise} 文章列表
   */
  async getArticles(params = {}) {
    const defaultParams = {
      page: 1,
      limit: 10,
      categoryId: null,
      tag: null,
      status: 'published', // 只获取已发布的文章
      sortBy: 'createdAt',
      order: 'desc'
    };
    
    return this.get('/articles', { ...defaultParams, ...params });
  }

  /**
   * 获取文章详情
   * @param {string|number} id - 文章ID
   * @returns {Promise} 文章详情
   */
  async getArticle(id) {
    return this.get(`/articles/${id}`);
  }

  /**
   * 创建新文章
   * @param {object} articleData - 文章数据
   * @returns {Promise} 创建的文章
   */
  async createArticle(articleData) {
    return this.post('/articles', articleData);
  }

  /**
   * 更新文章
   * @param {string|number} id - 文章ID
   * @param {object} articleData - 更新的文章数据
   * @returns {Promise} 更新结果
   */
  async updateArticle(id, articleData) {
    return this.put(`/articles/${id}`, articleData);
  }

  /**
   * 删除文章
   * @param {string|number} id - 文章ID
   * @returns {Promise} 删除结果
   */
  async deleteArticle(id) {
    return this.delete(`/articles/${id}`);
  }

  /**
   * 获取我的文章列表（博主）
   * @param {object} params - 查询参数
   * @returns {Promise} 文章列表
   */
  async getMyArticles(params = {}) {
    return this.get('/articles/my', params);
  }

  /**
   * 搜索文章
   * @param {string} keyword - 搜索关键词
   * @param {object} params - 其他参数
   * @returns {Promise} 搜索结果
   */
  async searchArticles(keyword, params = {}) {
    return this.get('/articles/search', { keyword, ...params });
  }

  /**
   * 获取文章归档
   * @param {object} params - 查询参数
   * @returns {Promise} 归档数据
   */
  async getArchives(params = {}) {
    return this.get('/articles/archives', params);
  }

  /**
   * 增加文章阅读量
   * @param {string|number} id - 文章ID
   * @returns {Promise} 更新结果
   */
  async incrementViews(id) {
    return this.post(`/articles/${id}/views`);
  }

  /**
   * 点赞/取消点赞文章
   * @param {string|number} id - 文章ID
   * @returns {Promise} 点赞结果
   */
  async toggleLike(id) {
    return this.post(`/articles/${id}/like`);
  }

  /**
   * 获取文章统计
   * @returns {Promise} 统计数据
   */
  async getStats() {
    return this.get('/articles/stats');
  }

  /**
   * 批量操作文章
   * @param {object} data - 批量操作数据
   * @returns {Promise} 操作结果
   */
  async batchArticles(data) {
    return this.post('/articles/batch', data);
  }

  /**
   * 导出文章
   * @param {array} articleIds - 文章ID数组
   * @returns {Promise} 导出数据
   */
  async exportArticles(articleIds) {
    return this.post('/articles/export', { articleIds });
  }

  /**
   * 获取推荐文章
   * @param {string|number} articleId - 当前文章ID
   * @param {number} limit - 推荐数量
   * @returns {Promise} 推荐文章列表
   */
  async getRecommendations(articleId, limit = 3) {
    return this.get(`/articles/${articleId}/recommendations`, { limit });
  }
}