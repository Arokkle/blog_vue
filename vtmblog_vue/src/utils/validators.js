/**
 * 表单验证工具
 */

// 验证规则
export const validators = {
  // 必填字段
  required: (value) => {
    if (value === null || value === undefined || value === '') {
      return '此字段不能为空'
    }
    return ''
  },
  
  // 最小长度
  minLength: (value, min) => {
    if (value && value.length < min) {
      return `至少需要${min}个字符`
    }
    return ''
  },
  
  // 最大长度
  maxLength: (value, max) => {
    if (value && value.length > max) {
      return `不能超过${max}个字符`
    }
    return ''
  },
  
  // 邮箱格式
  email: (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (value && !emailRegex.test(value)) {
      return '请输入有效的邮箱地址'
    }
    return ''
  },
  
  // URL格式
  url: (value) => {
    if (!value) return ''
    try {
      new URL(value)
      return ''
    } catch {
      return '请输入有效的URL地址'
    }
  },
  
  // 数字范围
  numberRange: (value, min, max) => {
    const num = Number(value)
    if (isNaN(num)) {
      return '请输入有效的数字'
    }
    if (num < min) {
      return `不能小于${min}`
    }
    if (num > max) {
      return `不能大于${max}`
    }
    return ''
  },
  
  // 密码强度
  passwordStrength: (value) => {
    if (!value) return ''
    
    const hasLower = /[a-z]/.test(value)
    const hasUpper = /[A-Z]/.test(value)
    const hasNumber = /\d/.test(value)
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)
    
    const strength = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length
    
    if (strength < 3) {
      return '密码强度不够，请包含大小写字母、数字和特殊字符'
    }
    return ''
  },
  
  // 确认密码
  confirmPassword: (value, confirmValue) => {
    if (value !== confirmValue) {
      return '两次输入的密码不一致'
    }
    return ''
  },
  
  // 用户名格式
  username: (value) => {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/
    if (value && !usernameRegex.test(value)) {
      return '用户名必须是3-20位的字母、数字或下划线'
    }
    return ''
  },
  
  // 手机号格式
  phone: (value) => {
    const phoneRegex = /^1[3-9]\d{9}$/
    if (value && !phoneRegex.test(value)) {
      return '请输入有效的手机号码'
    }
    return ''
  }
}

// 验证函数
export function validateForm(formData, rules) {
  const errors = {}
  let isValid = true
  
  for (const field in rules) {
    if (rules.hasOwnProperty(field)) {
      const fieldRules = rules[field]
      const value = formData[field]
      
      for (const rule of fieldRules) {
        let error = ''
        
        if (typeof rule === 'function') {
          error = rule(value)
        } else if (typeof rule === 'object') {
          if (rule.validator) {
            error = rule.validator(value, rule.params)
          }
        }
        
        if (error) {
          errors[field] = error
          isValid = false
          break
        }
      }
    }
  }
  
  return { isValid, errors }
}

// 表单字段规则定义
export const formRules = {
  // 登录表单
  login: {
    username: [
      validators.required,
      validators.username
    ],
    password: [
      validators.required,
      validators.minLength.bind(null, 6)
    ]
  },
  
  // 注册表单
  register: {
    username: [
      validators.required,
      validators.username
    ],
    email: [
      validators.required,
      validators.email
    ],
    password: [
      validators.required,
      validators.minLength.bind(null, 6),
      validators.passwordStrength
    ],
    confirmPassword: [
      validators.required,
      (value, formData) => validators.confirmPassword(value, formData.password)
    ]
  },
  
  // 文章表单
  article: {
    title: [
      validators.required,
      validators.minLength.bind(null, 2),
      validators.maxLength.bind(null, 100)
    ],
    content: [
      validators.required,
      validators.minLength.bind(null, 100)
    ],
    categoryId: [
      validators.required
    ],
    tags: [
      (value) => {
        if (value && value.length > 5) {
          return '标签数量不能超过5个'
        }
        return ''
      }
    ]
  },
  
  // 评论表单
  comment: {
    nickname: [
      validators.required,
      validators.minLength.bind(null, 2),
      validators.maxLength.bind(null, 20)
    ],
    email: [
      validators.required,
      validators.email
    ],
    content: [
      validators.required,
      validators.minLength.bind(null, 10),
      validators.maxLength.bind(null, 500)
    ]
  },
  
  // 分类表单
  category: {
    name: [
      validators.required,
      validators.minLength.bind(null, 2),
      validators.maxLength.bind(null, 20)
    ],
    description: [
      validators.maxLength.bind(null, 200)
    ]
  },
  
  // 个人资料表单
  profile: {
    nickname: [
      validators.required,
      validators.minLength.bind(null, 2),
      validators.maxLength.bind(null, 20)
    ],
    email: [
      validators.required,
      validators.email
    ],
    website: [
      validators.url
    ],
    bio: [
      validators.maxLength.bind(null, 200)
    ]
  }
}

// 防重复提交
export function preventDuplicateSubmit(formId, delay = 2000) {
  const key = `form_submit_${formId}`
  const lastSubmit = localStorage.getItem(key)
  
  if (lastSubmit && Date.now() - lastSubmit < delay) {
    return false
  }
  
  localStorage.setItem(key, Date.now())
  return true
}

// 清理防重复提交记录
export function clearDuplicateSubmit(formId) {
  localStorage.removeItem(`form_submit_${formId}`)
}