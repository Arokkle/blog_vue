import { BaseAPI } from './BaseAPI';

/**
 * 认证相关API
 */
export class AuthAPI extends BaseAPI {
  /**
   * 用户登录
   * @param {string} username - 用户名
   * @param {string} password - 密码
   * @returns {Promise} 登录结果
   */
  async login(username, password) {
    return this.post('/auth/login', { username, password });
  }

  /**
   * 用户注册
   * @param {object} userData - 用户注册数据
   * @returns {Promise} 注册结果
   */
  async register(userData) {
    return this.post('/auth/register', userData);
  }

  /**
   * 退出登录
   * @returns {Promise} 退出结果
   */
  async logout() {
    return this.post('/auth/logout');
  }

  /**
   * 获取当前用户信息
   * @returns {Promise} 用户信息
   */
  async getCurrentUser() {
    return this.get('/auth/me');
  }

  /**
   * 刷新访问令牌
   * @param {string} refreshToken - 刷新令牌
   * @returns {Promise} 新的令牌
   */
  async refreshToken(refreshToken) {
    return this.post('/auth/refresh', { refreshToken });
  }

  /**
   * 重置密码
   * @param {string} email - 邮箱地址
   * @returns {Promise} 重置结果
   */
  async resetPassword(email) {
    return this.post('/auth/reset-password', { email });
  }

  /**
   * 更新用户资料
   * @param {object} profileData - 用户资料数据
   * @returns {Promise} 更新结果
   */
  async updateProfile(profileData) {
    return this.put('/auth/profile', profileData);
  }

  /**
   * 验证邮箱
   * @param {string} token - 验证令牌
   * @returns {Promise} 验证结果
   */
  async verifyEmail(token) {
    return this.get(`/auth/verify-email?token=${token}`);
  }
}