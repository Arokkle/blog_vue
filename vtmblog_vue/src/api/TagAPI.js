import { BaseAPI } from './BaseAPI';

/**
 * 标签相关API
 */
export class TagAPI extends BaseAPI {
  /**
   * 获取标签列表
   * @param {object} params - 查询参数
   * @returns {Promise} 标签列表
   */
  async getTags(params = {}) {
    const defaultParams = {
      page: 1,
      limit: 50,
      sortBy: 'count',
      order: 'desc'
    };
    
    return this.get('/tags', { ...defaultParams, ...params });
  }

  /**
   * 获取标签详情
   * @param {string} tagName - 标签名称
   * @returns {Promise} 标签详情
   */
  async getTag(tagName) {
    return this.get(`/tags/${encodeURIComponent(tagName)}`);
  }

  /**
   * 获取标签下的文章
   * @param {string} tagName - 标签名称
   * @param {object} params - 查询参数
   * @returns {Promise} 文章列表
   */
  async getTagArticles(tagName, params = {}) {
    return this.get(`/tags/${encodeURIComponent(tagName)}/articles`, params);
  }

  /**
   * 获取热门标签
   * @param {number} limit - 限制数量
   * @returns {Promise} 热门标签列表
   */
  async getPopularTags(limit = 10) {
    return this.get('/tags/popular', { limit });
  }

  /**
   * 批量更新文章标签
   * @param {object} data - 标签数据
   * @returns {Promise} 更新结果
   */
  async batchUpdateTags(data) {
    return this.post('/tags/batch', data);
  }

  /**
   * 获取标签统计
   * @returns {Promise} 统计数据
   */
  async getTagStats() {
    return this.get('/tags/stats');
  }
}