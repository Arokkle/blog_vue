import { BaseAPI } from './BaseAPI';

/**
 * 系统设置相关API
 */
export class SettingsAPI extends BaseAPI {
  /**
   * 获取博客设置
   * @returns {Promise} 博客设置
   */
  async getBlogSettings() {
    return this.get('/settings/blog');
  }

  /**
   * 更新博客设置
   * @param {object} settingsData - 设置数据
   * @returns {Promise} 更新结果
   */
  async updateBlogSettings(settingsData) {
    return this.put('/settings/blog', settingsData);
  }

  /**
   * 获取SEO设置
   * @returns {Promise} SEO设置
   */
  async getSEOSettings() {
    return this.get('/settings/seo');
  }

  /**
   * 更新SEO设置
   * @param {object} seoData - SEO数据
   * @returns {Promise} 更新结果
   */
  async updateSEOSettings(seoData) {
    return this.put('/settings/seo', seoData);
  }

  /**
   * 获取社交链接设置
   * @returns {Promise} 社交链接
   */
  async getSocialSettings() {
    return this.get('/settings/social');
  }

  /**
   * 更新社交链接设置
   * @param {object} socialData - 社交链接数据
   * @returns {Promise} 更新结果
   */
  async updateSocialSettings(socialData) {
    return this.put('/settings/social', socialData);
  }

  /**
   * 获取评论设置
   * @returns {Promise} 评论设置
   */
  async getCommentSettings() {
    return this.get('/settings/comments');
  }

  /**
   * 更新评论设置
   * @param {object} commentData - 评论设置数据
   * @returns {Promise} 更新结果
   */
  async updateCommentSettings(commentData) {
    return this.put('/settings/comments', commentData);
  }

  /**
   * 获取邮件设置
   * @returns {Promise} 邮件设置
   */
  async getEmailSettings() {
    return this.get('/settings/email');
  }

  /**
   * 更新邮件设置
   * @param {object} emailData - 邮件设置数据
   * @returns {Promise} 更新结果
   */
  async updateEmailSettings(emailData) {
    return this.put('/settings/email', emailData);
  }

  /**
   * 获取备份设置
   * @returns {Promise} 备份设置
   */
  async getBackupSettings() {
    return this.get('/settings/backup');
  }

  /**
   * 创建备份
   * @returns {Promise} 备份结果
   */
  async createBackup() {
    return this.post('/settings/backup');
  }

  /**
   * 恢复备份
   * @param {string} backupId - 备份ID
   * @returns {Promise} 恢复结果
   */
  async restoreBackup(backupId) {
    return this.post('/settings/backup/restore', { backupId });
  }
}