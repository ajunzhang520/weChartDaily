// pages/index/index.js
const { formatDate, getTodayString, generateId } = require('../../utils/util.js')
const { getPlansByDate, addPlan, updatePlan, deletePlan } = require('../../utils/storage.js')

Page({
  data: {
    currentDate: '',
    displayDate: '',
    plans: [],
    showModal: false,
    showRemarkModal: false,
    editingPlan: null,
    form: {
      startTime: '',
      endTime: '',
      content: ''
    },
    remarkContent: '',
    remarkPlanId: null,
    isToday: false,
    isTomorrow: false
  },

  onLoad() {
    const today = getTodayString()
    this.setData({
      currentDate: today,
      displayDate: this.formatDisplayDate(new Date())
    })
    this.updateQuickDateStatus()
    this.loadPlans()
  },

  // 格式化显示日期
  formatDisplayDate(date) {
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekday = weekdays[date.getDay()]
    return `${year}年${month}月${day}日 ${weekday}`
  },

  // 加载计划
  loadPlans() {
    const plans = getPlansByDate(this.data.currentDate)
    // 按开始时间排序
    plans.sort((a, b) => a.startTime.localeCompare(b.startTime))
    this.setData({ plans })
  },

  // 更新快捷日期状态
  updateQuickDateStatus() {
    const today = getTodayString()
    const todayDate = new Date(today)
    const currentDate = new Date(this.data.currentDate)
    const tomorrowDate = new Date(todayDate)
    tomorrowDate.setDate(tomorrowDate.getDate() + 1)

    const isToday = this.data.currentDate === today
    const isTomorrow = formatDate(tomorrowDate) === this.data.currentDate

    this.setData({ isToday, isTomorrow })
  },

  // 日期选择改变
  onDateChange(e) {
    const date = new Date(e.detail.value)
    this.setData({
      currentDate: e.detail.value,
      displayDate: this.formatDisplayDate(date)
    })
    this.updateQuickDateStatus()
    this.loadPlans()
  },

  // 选择今天
  selectToday() {
    const today = getTodayString()
    this.setData({
      currentDate: today,
      displayDate: this.formatDisplayDate(new Date())
    })
    this.updateQuickDateStatus()
    this.loadPlans()
  },

  // 选择明天
  selectTomorrow() {
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowStr = formatDate(tomorrow)

    this.setData({
      currentDate: tomorrowStr,
      displayDate: this.formatDisplayDate(tomorrow)
    })
    this.updateQuickDateStatus()
    this.loadPlans()
  },

  // 显示添加弹窗
  showAddModal() {
    this.setData({
      showModal: true,
      editingPlan: null,
      form: {
        startTime: '',
        endTime: '',
        content: ''
      }
    })
  },

  // 隐藏弹窗
  hideModal() {
    this.setData({
      showModal: false,
      editingPlan: null
    })
  },

  // 编辑计划
  editPlan(e) {
    const planId = e.currentTarget.dataset.id
    const plan = this.data.plans.find(p => p.id === planId)
    if (plan) {
      this.setData({
        showModal: true,
        editingPlan: plan,
        form: {
          startTime: plan.startTime,
          endTime: plan.endTime,
          content: plan.content
        }
      })
    }
  },

  // 开始时间改变
  onStartTimeChange(e) {
    this.setData({
      'form.startTime': e.detail.value
    })
  },

  // 结束时间改变
  onEndTimeChange(e) {
    this.setData({
      'form.endTime': e.detail.value
    })
  },

  // 内容输入
  onContentInput(e) {
    this.setData({
      'form.content': e.detail.value
    })
  },

  // 保存计划
  savePlan() {
    const { startTime, endTime, content } = this.data.form

    if (!startTime || !endTime) {
      wx.showToast({
        title: '请选择时间段',
        icon: 'none'
      })
      return
    }

    if (!content.trim()) {
      wx.showToast({
        title: '请输入计划内容',
        icon: 'none'
      })
      return
    }

    if (startTime >= endTime) {
      wx.showToast({
        title: '结束时间需大于开始时间',
        icon: 'none'
      })
      return
    }

    if (this.data.editingPlan) {
      // 更新计划
      updatePlan(this.data.editingPlan.id, {
        startTime,
        endTime,
        content: content.trim()
      })
      wx.showToast({ title: '更新成功', icon: 'success' })
    } else {
      // 添加新计划
      const newPlan = {
        id: generateId(),
        date: this.data.currentDate,
        startTime,
        endTime,
        content: content.trim(),
        completed: false,
        remark: '',
        createTime: Date.now()
      }
      addPlan(newPlan)
      wx.showToast({ title: '添加成功', icon: 'success' })
    }

    this.hideModal()
    this.loadPlans()
  },

  // 删除计划
  deletePlan(e) {
    const planId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个计划吗？',
      success: (res) => {
        if (res.confirm) {
          deletePlan(planId)
          wx.showToast({ title: '删除成功', icon: 'success' })
          this.loadPlans()
        }
      }
    })
  },

  // 切换完成状态
  toggleComplete(e) {
    const planId = e.currentTarget.dataset.id
    const plan = this.data.plans.find(p => p.id === planId)
    if (plan) {
      updatePlan(planId, { completed: !plan.completed })
      this.loadPlans()
    }
  },

  // 显示备注弹窗
  showRemarkModal(e) {
    const planId = e.currentTarget.dataset.id
    const plan = this.data.plans.find(p => p.id === planId)
    if (plan) {
      this.setData({
        showRemarkModal: true,
        remarkPlanId: planId,
        remarkContent: plan.remark || ''
      })
    }
  },

  // 隐藏备注弹窗
  hideRemarkModal() {
    this.setData({
      showRemarkModal: false,
      remarkPlanId: null,
      remarkContent: ''
    })
  },

  // 备注输入
  onRemarkInput(e) {
    this.setData({
      remarkContent: e.detail.value
    })
  },

  // 保存备注
  saveRemark() {
    if (this.data.remarkPlanId) {
      updatePlan(this.data.remarkPlanId, {
        remark: this.data.remarkContent.trim()
      })
      wx.showToast({ title: '备注已保存', icon: 'success' })
      this.hideRemarkModal()
      this.loadPlans()
    }
  }
})
