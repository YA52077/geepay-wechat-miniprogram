Page({
  goPay() {
    wx.navigateTo({
      url: '/pages/pay/pay'
    })
  },

  goOrders() {
    wx.reLaunch({
      url: '/pages/profile/profile'
    })
  }
})
