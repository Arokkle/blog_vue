/**
 * 通用工具函数
 */

// 深度复制对象
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj
  if (obj instanceof Date) return new Date(obj.getTime())
  if (obj instanceof Array) return obj.map(item => deepClone(item))
  if (typeof obj === 'object') {
    const clonedObj = {}
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key])
      }
    }
    return clonedObj
  }
  return obj
}

// 对象合并
export function mergeObjects(target, source) {
  for (const key in source) {
    if (source.hasOwnProperty(key)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        target[key] = mergeObjects(target[key] || {}, source[key])
      } else {
        target[key] = source[key]
      }
    }
  }
  return target
}

// 防抖函数
export function debounce(func, wait = 300) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// 节流函数
export function throttle(func, limit = 1000) {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

// 生成唯一ID
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 生成随机字符串
export function randomString(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// 复制文本到剪贴板
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error('复制失败:', err)
    
    // 降级方案
    const textArea = document.createElement('textarea')
    textArea.value = text
    textArea.style.position = 'fixed'
    textArea.style.opacity = '0'
    document.body.appendChild(textArea)
    textArea.select()
    
    try {
      const successful = document.execCommand('copy')
      document.body.removeChild(textArea)
      return successful
    } catch (err) {
      document.body.removeChild(textArea)
      return false
    }
  }
}

// 获取URL参数
export function getUrlParams() {
  const params = {}
  const queryString = window.location.search.substring(1)
  const pairs = queryString.split('&')
  
  for (const pair of pairs) {
    const [key, value] = pair.split('=')
    if (key) {
      params[decodeURIComponent(key)] = decodeURIComponent(value || '')
    }
  }
  
  return params
}

// 构建URL参数
export function buildUrlParams(params) {
  const searchParams = new URLSearchParams()
  
  for (const key in params) {
    if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
      searchParams.append(key, params[key])
    }
  }
  
  return searchParams.toString()
}

// 检查设备类型
export function getDeviceType() {
  const ua = navigator.userAgent
  
  if (/Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return 'mobile'
  }
  
  if (/Tablet|iPad/i.test(ua)) {
    return 'tablet'
  }
  
  return 'desktop'
}

// 检查浏览器类型
export function getBrowserInfo() {
  const ua = navigator.userAgent
  let browser = 'Unknown'
  let version = ''
  
  // Chrome
  if (ua.indexOf('Chrome') > -1) {
    browser = 'Chrome'
    const match = ua.match(/Chrome\/(\d+)/)
    version = match ? match[1] : ''
  }
  // Firefox
  else if (ua.indexOf('Firefox') > -1) {
    browser = 'Firefox'
    const match = ua.match(/Firefox\/(\d+)/)
    version = match ? match[1] : ''
  }
  // Safari
  else if (ua.indexOf('Safari') > -1) {
    browser = 'Safari'
    const match = ua.match(/Version\/(\d+)/)
    version = match ? match[1] : ''
  }
  // Edge
  else if (ua.indexOf('Edge') > -1) {
    browser = 'Edge'
    const match = ua.match(/Edge\/(\d+)/)
    version = match ? match[1] : ''
  }
  // IE
  else if (ua.indexOf('MSIE') > -1 || ua.indexOf('Trident/') > -1) {
    browser = 'IE'
    const match = ua.match(/(MSIE |rv:)(\d+)/)
    version = match ? match[2] : ''
  }
  
  return { browser, version }
}

// 检查操作系统
export function getOS() {
  const ua = navigator.userAgent
  let os = 'Unknown'
  
  if (/Windows/i.test(ua)) os = 'Windows'
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS'
  else if (/Linux/i.test(ua)) os = 'Linux'
  else if (/Android/i.test(ua)) os = 'Android'
  else if (/iOS|iPhone|iPad|iPod/i.test(ua)) os = 'iOS'
  
  return os
}

// 下载文件
export function downloadFile(filename, content, type = 'text/plain') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// 延迟执行
export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// 重试函数
export async function retry(fn, retries = 3, delayMs = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === retries - 1) throw error
      await delay(delayMs * (i + 1))
    }
  }
}

// 检查是否是函数
export function isFunction(obj) {
  return typeof obj === 'function'
}

// 检查是否是对象
export function isObject(obj) {
  return obj !== null && typeof obj === 'object' && !Array.isArray(obj)
}

// 检查是否是数组
export function isArray(obj) {
  return Array.isArray(obj)
}

// 检查是否是字符串
export function isString(obj) {
  return typeof obj === 'string'
}

// 检查是否是数字
export function isNumber(obj) {
  return typeof obj === 'number' && !isNaN(obj)
}

// 检查是否是布尔值
export function isBoolean(obj) {
  return typeof obj === 'boolean'
}

// 安全获取嵌套属性
export function getSafe(obj, path, defaultValue = null) {
  const keys = path.split('.')
  let result = obj
  
  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key]
    } else {
      return defaultValue
    }
  }
  
  return result
}