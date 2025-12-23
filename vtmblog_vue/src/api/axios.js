import axios from 'axios';

// 创建axios实例
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    // 添加token到请求头
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 添加请求时间戳
    config.headers['X-Request-Timestamp'] = Date.now();

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => {
    // 统一处理响应数据格式
    return {
      success: true,
      data: response.data,
      status: response.status,
      message: response.data?.message || '请求成功'
    };
  },
  (error) => {
    // 统一错误处理
    const errorResponse = {
      success: false,
      status: error.response?.status || 0,
      message: error.response?.data?.message || error.message || '请求失败',
      data: error.response?.data
    };

    // 401错误处理（token过期或无效）
    if (error.response?.status === 401) {
      console.log('认证失败，清除登录状态');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_info');
      
      // 如果不是登录页面，跳转到登录页
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(errorResponse);
  }
);

// 导出axios实例
export default axiosInstance;