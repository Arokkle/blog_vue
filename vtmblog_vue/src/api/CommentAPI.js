import { BaseAPI } from './BaseAPI';

/**
 * 评论相关API
 */
export class CommentAPI extends BaseAPI {
  /**
   * 获取文章评论列表
   * @param {string|number} articleId - 文章ID
   * @param {object} params - 查询参数
   * @returns {Promise} 评论列表
   */
  async getComments(articleId, params = {}) {
    const defaultParams = {
      page: 1,
      limit: 20,
      sortBy: 'createdAt',
      order: 'asc'
    };
    
    return this.get(`/articles/${articleId}/comments`, { ...defaultParams, ...params });
  }

  /**
   * 发表评论
   * @param {string|number} articleId - 文章ID
   * @param {object} commentData - 评论数据
   * @returns {Promise} 创建的评论
   */
  async createComment(articleId, commentData) {
    return this.post(`/articles/${articleId}/comments`, commentData);
  }

  /**
   * 更新评论
   * @param {string|number} commentId - 评论ID
   * @param {object} commentData - 评论数据
   * @returns {Promise} 更新结果
   */
  async updateComment(commentId, commentData) {
    return this.put(`/comments/${commentId}`, commentData);
  }

  /**
   * 删除评论
   * @param {string|number} commentId - 评论ID
   * @returns {Promise} 删除结果
   */
  async deleteComment(commentId) {
    return this.delete(`/comments/${commentId}`);
  }

  /**
   * 回复评论
   * @param {string|number} commentId - 父评论ID
   * @param {object} commentData - 回复数据
   * @returns {Promise} 回复结果
   */
  async replyComment(commentId, commentData) {
    return this.post(`/comments/${commentId}/reply`, commentData);
  }

  /**
   * 获取待审核评论列表（博主）
   * @param {object} params - 查询参数
   * @returns {Promise} 评论列表
   */
  async getPendingComments(params = {}) {
    return this.get('/comments/pending', params);
  }

  /**
   * 审核评论
   * @param {string|number} commentId - 评论ID
   * @param {string} action - 审核操作 (approve/reject)
   * @returns {Promise} 审核结果
   */
  async moderateComment(commentId, action) {
    return this.put(`/comments/${commentId}/moderate`, { action });
  }

  /**
   * 批量审核评论
   * @param {object} data - 批量操作数据
   * @returns {Promise} 操作结果
   */
  async batchModerateComments(data) {
    return this.post('/comments/batch-moderate', data);
  }

  /**
   * 标记垃圾评论
   * @param {string|number} commentId - 评论ID
   * @returns {Promise} 标记结果
   */
  async markAsSpam(commentId) {
    return this.post(`/comments/${commentId}/spam`);
  }

  /**
   * 点赞评论
   * @param {string|number} commentId - 评论ID
   * @returns {Promise} 点赞结果
   */
  async likeComment(commentId) {
    return this.post(`/comments/${commentId}/like`);
  }

  /**
   * 获取评论统计
   * @returns {Promise} 统计数据
   */
  async getCommentStats() {
    return this.get('/comments/stats');
  }
}