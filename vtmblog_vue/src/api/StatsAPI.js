import { BaseAPI } from './BaseAPI';

/**
 * 统计数据相关API
 */
export class StatsAPI extends BaseAPI {
  /**
   * 获取博客总览统计
   * @param {string} period - 统计周期 (day/week/month/year)
   * @returns {Promise} 统计数据
   */
  async getOverviewStats(period = 'month') {
    return this.get('/stats/overview', { period });
  }

  /**
   * 获取访问统计
   * @param {object} params - 查询参数
   * @returns {Promise} 访问统计
   */
  async getVisitStats(params = {}) {
    return this.get('/stats/visits', params);
  }

  /**
   * 获取文章阅读统计
   * @param {object} params - 查询参数
   * @returns {Promise} 阅读统计
   */
  async getArticleStats(params = {}) {
    return this.get('/stats/articles', params);
  }

  /**
   * 获取评论统计
   * @param {object} params - 查询参数
   * @returns {Promise} 评论统计
   */
  async getCommentStats(params = {}) {
    return this.get('/stats/comments', params);
  }

  /**
   * 获取用户活跃度统计
   * @param {object} params - 查询参数
   * @returns {Promise} 活跃度统计
   */
  async getUserActivityStats(params = {}) {
    return this.get('/stats/user-activity', params);
  }

  /**
   * 获取热门文章
   * @param {number} limit - 限制数量
   * @returns {Promise} 热门文章列表
   */
  async getPopularArticles(limit = 10) {
    return this.get('/stats/popular-articles', { limit });
  }

  /**
   * 获取流量来源统计
   * @param {object} params - 查询参数
   * @returns {Promise} 流量来源
   */
  async getTrafficSources(params = {}) {
    return this.get('/stats/traffic-sources', params);
  }

  /**
   * 获取实时访客数据
   * @returns {Promise} 实时访客
   */
  async getRealtimeVisitors() {
    return this.get('/stats/realtime-visitors');
  }
}