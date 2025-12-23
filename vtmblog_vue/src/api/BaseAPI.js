/**
 * API 基类
 * 提供统一的请求方法和错误处理
 */
export class BaseAPI {
  constructor(axiosInstance) {
    this.axios = axiosInstance;
  }

  /**
   * 统一请求方法
   * @param {string} method - HTTP方法
   * @param {string} url - 请求URL
   * @param {object} data - 请求数据
   * @param {object} params - 查询参数
   * @param {object} config - 额外配置
   * @returns {Promise} 请求结果
   */
  async request(method, url, data = null, params = null, config = {}) {
    try {
      const response = await this.axios({
        method,
        url,
        data,
        params,
        ...config
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  /**
   * GET 请求
   */
  async get(url, params = null, config = {}) {
    return this.request('GET', url, null, params, config);
  }

  /**
   * POST 请求
   */
  async post(url, data = null, config = {}) {
    return this.request('POST', url, data, null, config);
  }

  /**
   * PUT 请求
   */
  async put(url, data = null, config = {}) {
    return this.request('PUT', url, data, null, config);
  }

  /**
   * PATCH 请求
   */
  async patch(url, data = null, config = {}) {
    return this.request('PATCH', url, data, null, config);
  }

  /**
   * DELETE 请求
   */
  async delete(url, config = {}) {
    return this.request('DELETE', url, null, null, config);
  }

  /**
   * 错误处理
   */
  handleError(error) {
    console.error('API请求错误:', {
      status: error.response?.status,
      message: error.message,
      data: error.response?.data
    });

    // 根据状态码处理特定错误
    if (error.response) {
      switch (error.response.status) {
        case 401:
          console.warn('未授权，需要重新登录');
          // 清除登录状态
          localStorage.removeItem('access_token');
          break;
        case 403:
          console.warn('权限不足');
          break;
        case 404:
          console.warn('资源不存在');
          break;
        case 500:
          console.error('服务器内部错误');
          break;
        default:
          console.error('请求失败:', error.response.status);
      }
    }
  }
}