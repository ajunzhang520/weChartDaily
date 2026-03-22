// 格式化日期为 YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 格式化时间为 HH:mm
function formatTime(date) {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

// 生成唯一ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 获取今日日期字符串
function getTodayString() {
  return formatDate(new Date())
}

// 获取本周的开始日期（周一）
function getWeekStart(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.setDate(diff))
}

// 获取本月的第一天
function getMonthStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

// 获取本年的第一天
function getYearStart(date) {
  return new Date(date.getFullYear(), 0, 1)
}

module.exports = {
  formatDate,
  formatTime,
  generateId,
  getTodayString,
  getWeekStart,
  getMonthStart,
  getYearStart
}
