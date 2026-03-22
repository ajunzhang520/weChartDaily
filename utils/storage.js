const { getTodayString, formatDate } = require('./util.js')

// 获取所有计划
function getPlans() {
  try {
    return wx.getStorageSync('plans') || []
  } catch (e) {
    console.error('获取计划失败', e)
    return []
  }
}

// 保存所有计划
function savePlans(plans) {
  try {
    wx.setStorageSync('plans', plans)
    return true
  } catch (e) {
    console.error('保存计划失败', e)
    return false
  }
}

// 添加计划
function addPlan(plan) {
  const plans = getPlans()
  plans.push(plan)
  return savePlans(plans)
}

// 更新计划
function updatePlan(planId, updates) {
  const plans = getPlans()
  const index = plans.findIndex(p => p.id === planId)
  if (index !== -1) {
    plans[index] = { ...plans[index], ...updates }
    return savePlans(plans) ? plans[index] : null
  }
  return null
}

// 删除计划
function deletePlan(planId) {
  const plans = getPlans()
  const filtered = plans.filter(p => p.id !== planId)
  return savePlans(filtered)
}

// 获取指定日期的计划
function getPlansByDate(dateStr) {
  const plans = getPlans()
  return plans.filter(p => p.date === dateStr)
}

// 获取范围内的计划
function getPlansInRange(startDate, endDate) {
  const plans = getPlans()
  const startStr = formatDate(startDate)
  const endStr = formatDate(endDate)
  return plans.filter(p => p.date >= startStr && p.date <= endStr)
}

module.exports = {
  getPlans,
  savePlans,
  addPlan,
  updatePlan,
  deletePlan,
  getPlansByDate,
  getPlansInRange
}
