import axiosInstance from './axios';
import { AuthAPI } from './AuthAPI';
import { ArticleAPI } from './ArticleAPI';
import { CommentAPI } from './CommentAPI';
import { CategoryAPI } from './CategoryAPI';
import { UserAPI } from './UserAPI';
import { TagAPI } from './TagAPI';
import { UploadAPI } from './UploadAPI';
import { StatsAPI } from './StatsAPI';
import { SettingsAPI } from './SettingsAPI';

// 创建API实例
const createApiInstance = (API) => new API(axiosInstance);

// 导出所有API实例
export const authAPI = createApiInstance(AuthAPI);
export const articleAPI = createApiInstance(ArticleAPI);
export const commentAPI = createApiInstance(CommentAPI);
export const categoryAPI = createApiInstance(CategoryAPI);
export const userAPI = createApiInstance(UserAPI);
export const tagAPI = createApiInstance(TagAPI);
export const uploadAPI = createApiInstance(UploadAPI);
export const statsAPI = createApiInstance(StatsAPI);
export const settingsAPI = createApiInstance(SettingsAPI);

// 导出axios实例
export { default as axios } from './axios';

// 导出基础API类
export { BaseAPI } from './BaseAPI';

// 默认导出所有API
export default {
  auth: authAPI,
  article: articleAPI,
  comment: commentAPI,
  category: categoryAPI,
  user: userAPI,
  tag: tagAPI,
  upload: uploadAPI,
  stats: statsAPI,
  settings: settingsAPI,
  axios: axiosInstance
};