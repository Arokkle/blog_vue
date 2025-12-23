/**
 * 格式化工具函数
 */

// 格式化日期
export function formatDate(date, format = 'YYYY-MM-DD HH:mm') {
  if (!date) return ''
  
  const d = date instanceof Date ? date : new Date(date)
  
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  
  const formats = {
    'YYYY-MM-DD': `${year}-${month}-${day}`,
    'MM-DD': `${month}-${day}`,
    'HH:mm': `${hours}:${minutes}`,
    'HH:mm:ss': `${hours}:${minutes}:${seconds}`,
    'YYYY-MM-DD HH:mm': `${year}-${month}-${day} ${hours}:${minutes}`,
    'YYYY-MM-DD HH:mm:ss': `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
    'relative': formatRelativeTime(d)
  }
  
  return formats[format] || `${year}-${month}-${day} ${hours}:${minutes}`
}

// 格式化相对时间
export function formatRelativeTime(date) {
  const now = new Date()
  const diffMs = now - (date instanceof Date ? date : new Date(date))
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffMonth = Math.floor(diffDay / 30)
  const diffYear = Math.floor(diffMonth / 12)
  
  if (diffYear > 0) return `${diffYear}年前`
  if (diffMonth > 0) return `${diffMonth}个月前`
  if (diffDay > 0) return `${diffDay}天前`
  if (diffHour > 0) return `${diffHour}小时前`
  if (diffMin > 0) return `${diffMin}分钟前`
  return '刚刚'
}

// 格式化文件大小
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 格式化数字（添加千位分隔符）
export function formatNumber(num) {
  if (typeof num !== 'number') return num
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 格式化阅读时间
export function formatReadTime(content) {
  if (!content) return '1分钟'
  
  const words = content.trim().split(/\s+/).length
  const minutes = Math.ceil(words / 200)
  return `${minutes}分钟`
}

// 截断文本
export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text
  
  return text.substring(0, maxLength) + '...'
}

// 格式化HTML内容（去除标签）
export function stripHtml(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// 格式化分类标签
export function formatTags(tags) {
  if (!tags) return []
  if (Array.isArray(tags)) return tags
  if (typeof tags === 'string') {
    return tags.split(',').map(tag => tag.trim()).filter(tag => tag)
  }
  return []
}

// 格式化URL
export function formatUrl(url) {
  if (!url) return ''
  
  // 确保URL以http://或https://开头
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return 'https://' + url
  }
  
  return url
}

// 格式化SEO描述
export function formatSeoDescription(text, maxLength = 160) {
  const plainText = stripHtml(text)
  return truncateText(plainText, maxLength)
} 