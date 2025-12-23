import { BaseAPI } from './BaseAPI';

/**
 * 文件上传相关API
 */
export class UploadAPI extends BaseAPI {
  /**
   * 上传图片
   * @param {File} file - 图片文件
   * @param {object} options - 上传选项
   * @returns {Promise} 上传结果
   */
  async uploadImage(file, options = {}) {
    const formData = new FormData();
    formData.append('file', file);
    
    if (options.uploadType) {
      formData.append('type', options.uploadType);
    }
    
    return this.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: options.onUploadProgress
    });
  }

  /**
   * 上传文件
   * @param {File} file - 文件
   * @param {object} options - 上传选项
   * @returns {Promise} 上传结果
   */
  async uploadFile(file, options = {}) {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.post('/upload/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: options.onUploadProgress
    });
  }

  /**
   * 批量上传文件
   * @param {File[]} files - 文件数组
   * @param {object} options - 上传选项
   * @returns {Promise} 上传结果
   */
  async uploadBatch(files, options = {}) {
    const formData = new FormData();
    
    files.forEach((file, index) => {
      formData.append(`files[${index}]`, file);
    });
    
    return this.post('/upload/batch', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: options.onUploadProgress
    });
  }

  /**
   * 删除上传的文件
   * @param {string} filePath - 文件路径
   * @returns {Promise} 删除结果
   */
  async deleteFile(filePath) {
    return this.delete('/upload/file', { filePath });
  }

  /**
   * 获取上传文件列表
   * @param {object} params - 查询参数
   * @returns {Promise} 文件列表
   */
  async getFiles(params = {}) {
    return this.get('/upload/files', params);
  }

  /**
   * 获取媒体库统计
   * @returns {Promise} 统计数据
   */
  async getUploadStats() {
    return this.get('/upload/stats');
  }
}