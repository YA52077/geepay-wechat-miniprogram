Page({
  data: {
    url: ''
  },

  goHome() {
    wx.reLaunch({
      url: '/pages/index/index'
    })
  }
})
