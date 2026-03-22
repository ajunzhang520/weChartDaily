// pages/stats/stats.js
const { formatDate, getTodayString, getWeekStart, getMonthStart, getYearStart } = require('../../utils/util.js')
const { getPlansInRange } = require('../../utils/storage.js')

Page({
  data: {
    activeTab: 'day',
    currentDate: new Date(),
    dateDisplay: '',
    stats: {
      total: 0,
      completed: 0,
      rate: 0
    },
    timeSlotStats: [],
    dayStats: [],
    monthStats: [],
    isCurrentPeriod: true
  },

  onLoad() {
    this.updateDateDisplay()
    this.loadStats()
  },

  // 切换时间类型
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({
      activeTab: tab,
      currentDate: new Date()
    })
    this.updateDateDisplay()
    this.loadStats()
  },

  // 更新日期显示
  updateDateDisplay() {
    const date = this.data.currentDate
    const tab = this.data.activeTab
    let display = ''

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const current = new Date(date)
    current.setHours(0, 0, 0, 0)

    switch (tab) {
      case 'day':
        display = formatDate(date)
        this.setData({ isCurrentPeriod: current.getTime() === today.getTime() })
        break
      case 'week':
        const weekStart = getWeekStart(date)
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekEnd.getDate() + 6)
        display = `${formatDate(weekStart)} - ${formatDate(weekEnd)}`
        this.setData({ isCurrentPeriod: weekStart <= getWeekStart(today) })
        break
      case 'month':
        display = `${date.getFullYear()}年${date.getMonth() + 1}月`
        this.setData({ isCurrentPeriod: date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear() })
        break
      case 'year':
        display = `${date.getFullYear()}年`
        this.setData({ isCurrentPeriod: date.getFullYear() === today.getFullYear() })
        break
    }

    this.setData({ dateDisplay: display })
  },

  // 上一个周期
  prevPeriod() {
    const date = new Date(this.data.currentDate)
    const tab = this.data.activeTab

    switch (tab) {
      case 'day':
        date.setDate(date.getDate() - 1)
        break
      case 'week':
        date.setDate(date.getDate() - 7)
        break
      case 'month':
        date.setMonth(date.getMonth() - 1)
        break
      case 'year':
        date.setFullYear(date.getFullYear() - 1)
        break
    }

    this.setData({ currentDate: date })
    this.updateDateDisplay()
    this.loadStats()
  },

  // 下一个周期
  nextPeriod() {
    if (this.data.isCurrentPeriod) return

    const date = new Date(this.data.currentDate)
    const tab = this.data.activeTab

    switch (tab) {
      case 'day':
        date.setDate(date.getDate() + 1)
        break
      case 'week':
        date.setDate(date.getDate() + 7)
        break
      case 'month':
        date.setMonth(date.getMonth() + 1)
        break
      case 'year':
        date.setFullYear(date.getFullYear() + 1)
        break
    }

    this.setData({ currentDate: date })
    this.updateDateDisplay()
    this.loadStats()
  },

  // 加载统计数据
  loadStats() {
    const tab = this.data.activeTab
    const date = this.data.currentDate

    let startDate, endDate
    let plans = []

    switch (tab) {
      case 'day':
        startDate = new Date(date)
        endDate = new Date(date)
        break
      case 'week':
        startDate = getWeekStart(date)
        endDate = new Date(startDate)
        endDate.setDate(endDate.getDate() + 6)
        break
      case 'month':
        startDate = getMonthStart(date)
        endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0)
        break
      case 'year':
        startDate = getYearStart(date)
        endDate = new Date(date.getFullYear(), 11, 31)
        break
    }

    plans = getPlansInRange(startDate, endDate)

    // 计算总体统计
    const total = plans.length
    const completed = plans.filter(p => p.completed).length
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0

    this.setData({
      stats: { total, completed, rate }
    })

    // 根据不同类型加载详细统计
    if (tab === 'day') {
      this.loadTimeSlotStats(plans)
    } else if (tab === 'week' || tab === 'month') {
      this.loadDayStats(startDate, endDate, tab)
    } else if (tab === 'year') {
      this.loadMonthStats(date)
    }
  },

  // 加载时间段统计
  loadTimeSlotStats(plans) {
    const timeSlots = [
      { label: '早晨 (6:00-12:00)', start: '06:00', end: '12:00', total: 0, completed: 0 },
      { label: '下午 (12:00-18:00)', start: '12:00', end: '18:00', total: 0, completed: 0 },
      { label: '晚上 (18:00-24:00)', start: '18:00', end: '24:00', total: 0, completed: 0 },
      { label: '深夜 (0:00-6:00)', start: '00:00', end: '06:00', total: 0, completed: 0 }
    ]

    plans.forEach(plan => {
      const start = plan.startTime
      for (let slot of timeSlots) {
        if (start >= slot.start && start < slot.end) {
          slot.total++
          if (plan.completed) slot.completed++
          break
        }
      }
    })

    timeSlots.forEach(slot => {
      slot.rate = slot.total > 0 ? Math.round((slot.completed / slot.total) * 100) : 0
    })

    this.setData({ timeSlotStats: timeSlots })
  },

  // 加载每日统计
  loadDayStats(startDate, endDate, tab) {
    const days = []
    const current = new Date(startDate)

    while (current <= endDate) {
      const dateStr = formatDate(current)
      const dayPlans = getPlansInRange(new Date(current), new Date(current))
      const total = dayPlans.length
      const completed = dayPlans.filter(p => p.completed).length
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0

      let label
      if (tab === 'week') {
        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
        label = `${current.getMonth() + 1}/${current.getDate()} ${weekdays[current.getDay()]}`
      } else {
        label = `${current.getMonth() + 1}/${current.getDate()}`
      }

      days.push({ date: dateStr, label, total, completed, rate })
      current.setDate(current.getDate() + 1)
    }

    this.setData({ dayStats: days })
  },

  // 加载月度统计
  loadMonthStats(date) {
    const months = []
    for (let i = 1; i <= 12; i++) {
      const monthStart = new Date(date.getFullYear(), i - 1, 1)
      const monthEnd = new Date(date.getFullYear(), i, 0)
      const monthPlans = getPlansInRange(monthStart, monthEnd)

      const total = monthPlans.length
      const completed = monthPlans.filter(p => p.completed).length
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0

      months.push({
        month: i,
        label: `${i}月`,
        total,
        completed,
        rate
      })
    }

    this.setData({ monthStats: months })
  }
})
