import { BaseAPI } from './BaseAPI';

/**
 * 用户相关API
 */
export class UserAPI extends BaseAPI {
  /**
   * 获取用户列表（管理员）
   * @param {object} params - 查询参数
   * @returns {Promise} 用户列表
   */
  async getUsers(params = {}) {
    return this.get('/users', params);
  }

  /**
   * 获取用户详情
   * @param {string|number} userId - 用户ID
   * @returns {Promise} 用户详情
   */
  async getUser(userId) {
    return this.get(`/users/${userId}`);
  }

  /**
   * 更新用户信息
   * @param {string|number} userId - 用户ID
   * @param {object} userData - 用户数据
   * @returns {Promise} 更新结果
   */
  async updateUser(userId, userData) {
    return this.put(`/users/${userId}`, userData);
  }

  /**
   * 删除用户
   * @param {string|number} userId - 用户ID
   * @returns {Promise} 删除结果
   */
  async deleteUser(userId) {
    return this.delete(`/users/${userId}`);
  }

  /**
   * 更新用户角色
   * @param {string|number} userId - 用户ID
   * @param {string} role - 新角色
   * @returns {Promise} 更新结果
   */
  async updateUserRole(userId, role) {
    return this.put(`/users/${userId}/role`, { role });
  }

  /**
   * 获取用户活动日志
   * @param {string|number} userId - 用户ID
   * @param {object} params - 查询参数
   * @returns {Promise} 活动日志
   */
  async getUserActivity(userId, params = {}) {
    return this.get(`/users/${userId}/activity`, params);
  }

  /**
   * 重置用户密码
   * @param {string|number} userId - 用户ID
   * @param {object} passwordData - 密码数据
   * @returns {Promise} 重置结果
   */
  async resetUserPassword(userId, passwordData) {
    return this.put(`/users/${userId}/password`, passwordData);
  }

  /**
   * 获取用户统计
   * @returns {Promise} 统计数据
   */
  async getUserStats() {
    return this.get('/users/stats');
  }
}