/**
 * 认证相关工具函数
 */

// 保存token到localStorage
export function setToken(token) {
  localStorage.setItem('access_token', token)
}

// 从localStorage获取token
export function getToken() {
  return localStorage.getItem('access_token')
}

// 移除token
export function removeToken() {
  localStorage.removeItem('access_token')
}

// 检查是否有token
export function hasToken() {
  return !!getToken()
}

// 检查token是否过期
export function isTokenExpired(token) {
  if (!token) return true
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp < Date.now() / 1000
  } catch (error) {
    return true
  }
}

// 解析token获取用户信息
export function parseToken(token) {
  if (!token) return null
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return {
      id: payload.sub,
      username: payload.username,
      role: payload.role,
      exp: payload.exp
    }
  } catch (error) {
    console.error('解析token失败:', error)
    return null
  }
}

// 检查用户权限
export function checkPermission(user, requiredRole) {
  if (!user || !user.role) return false
  
  const roleHierarchy = {
    visitor: 0,
    author: 1,
    editor: 2,
    admin: 3,
    super_admin: 4
  }
  
  const userRoleLevel = roleHierarchy[user.role] || 0
  const requiredRoleLevel = roleHierarchy[requiredRole] || 0
  
  return userRoleLevel >= requiredRoleLevel
}

// 获取用户信息
export function getUserInfo() {
  try {
    const userInfo = localStorage.getItem('user_info')
    return userInfo ? JSON.parse(userInfo) : null
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return null
  }
}

// 保存用户信息
export function saveUserInfo(userInfo) {
  try {
    localStorage.setItem('user_info', JSON.stringify(userInfo))
  } catch (error) {
    console.error('保存用户信息失败:', error)
  }
}

// 清除用户信息
export function clearUserInfo() {
  localStorage.removeItem('user_info')
}

// 登出
export function logout() {
  removeToken()
  clearUserInfo()
  window.location.href = '/login'
}