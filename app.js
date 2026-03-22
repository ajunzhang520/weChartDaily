// app.js
App({
  onLaunch() {
    // 初始化本地存储
    this.initStorage()
  },

  // 初始化本地存储
  initStorage() {
    try {
      const plans = wx.getStorageSync('plans')
      if (!plans) {
        wx.setStorageSync('plans', [])
      }
    } catch (e) {
      console.error('初始化存储失败', e)
    }
  },

  globalData: {
    userInfo: null
  }
})
