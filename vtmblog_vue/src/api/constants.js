/**
 * API常量定义
 */
export const API_CONSTANTS = {
  // HTTP状态码
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    ACCEPTED: 202,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
  },

  // 文章状态
  ARTICLE_STATUS: {
    DRAFT: 'draft',
    PUBLISHED: 'published',
    SCHEDULED: 'scheduled',
    ARCHIVED: 'archived'
  },

  // 评论状态
  COMMENT_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    SPAM: 'spam'
  },

  // 用户角色
  USER_ROLES: {
    VISITOR: 'visitor',
    AUTHOR: 'author',
    EDITOR: 'editor',
    ADMIN: 'admin',
    SUPER_ADMIN: 'super_admin'
  },

  // 排序方式
  SORT_ORDER: {
    ASC: 'asc',
    DESC: 'desc'
  },

  // 分页默认值
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100
  },

  // 缓存时间（毫秒）
  CACHE_TIME: {
    SHORT: 5 * 60 * 1000, // 5分钟
    MEDIUM: 30 * 60 * 1000, // 30分钟
    LONG: 2 * 60 * 60 * 1000, // 2小时
    DAY: 24 * 60 * 60 * 1000 // 24小时
  },

  // 上传限制
  UPLOAD_LIMITS: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    ALLOWED_FILE_TYPES: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
  },

  // 验证规则
  VALIDATION_RULES: {
    USERNAME: {
      MIN_LENGTH: 3,
      MAX_LENGTH: 20,
      PATTERN: /^[a-zA-Z0-9_]+$/
    },
    PASSWORD: {
      MIN_LENGTH: 6,
      MAX_LENGTH: 20
    },
    EMAIL: {
      PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    ARTICLE_TITLE: {
      MIN_LENGTH: 2,
      MAX_LENGTH: 100
    },
    COMMENT_CONTENT: {
      MIN_LENGTH: 10,
      MAX_LENGTH: 500
    },
    CATEGORY_NAME: {
      MIN_LENGTH: 2,
      MAX_LENGTH: 20
    }
  }
};

// 导出环境变量
export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  APP_NAME: import.meta.env.VITE_APP_NAME || '个人博客系统',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  DEBUG_MODE: import.meta.env.VITE_DEBUG_MODE === 'true'
};