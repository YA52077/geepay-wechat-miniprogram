const app = getApp()
const MAX_AMOUNT_LENGTH = 10

Page({
  data: {
    amount: '',
    note: '',
    isPaying: false,
    keypadRows: [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['0', '.', 'delete']
    ]
  },

  onAmountInput(e) {
    const value = String(e.detail.value || '').replace(/[^\d.]/g, '').slice(0, MAX_AMOUNT_LENGTH)
    if (value === this.data.amount) {
      return
    }
    this.setData({
      amount: value
    })
    this.triggerAmountVibration()
  },

  onNoteInput(e) {
    this.setData({
      note: String(e.detail.value || '').slice(0, 20)
    })
  },

  onBack() {
    wx.navigateBack({
      delta: 1
    })
  },

  onKeyTap(e) {
    const key = e.currentTarget.dataset.key
    let amount = this.data.amount

    if (key === 'delete') {
      amount = amount.slice(0, -1)
    } else if (key === '.') {
      if (amount.includes('.')) {
        return
      }
      const next = amount ? amount + '.' : '0.'
      if (next.length > MAX_AMOUNT_LENGTH) {
        return
      }
      amount = next
    } else {
      const next = amount + key
      if (next.length > MAX_AMOUNT_LENGTH || !/^\d+(\.\d{0,2})?$/.test(next)) {
        return
      }
      amount = next
    }

    if (amount === this.data.amount) {
      return
    }

    this.setData({ amount })
    this.triggerAmountVibration()
  },

  triggerAmountVibration() {
    if (typeof wx.vibrateShort !== 'function') {
      return
    }
    wx.vibrateShort({
      type: 'light',
      fail: () => {}
    })
  },

  async submitPayment() {
    if (this.data.isPaying) {
      return
    }

    const paymentApiUrl = app.globalData.paymentApiUrl
    if (!paymentApiUrl) {
      wx.showToast({
        title: '未配置接口地址',
        icon: 'none'
      })
      return
    }

    const amount = this.normalizeAmount(this.data.amount)
    if (!amount) {
      wx.showToast({
        title: '请输入正确金额',
        icon: 'none'
      })
      return
    }

    this.setData({
      isPaying: true
    })

    try {
      const code = await this.getLoginCode()
      const order = await this.createPaymentOrder(amount, code)
      const paymentOptions = this.normalizePaymentOptions(order)
      await this.requestPayment(paymentOptions)
      wx.showToast({
        title: '支付成功',
        icon: 'success'
      })
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/profile/profile?tab=success'
        })
      }, 500)
    } catch (error) {
      const message = error && error.message ? error.message : '支付失败'
      const cancelled = message.indexOf('cancel') !== -1
      wx.showToast({
        title: cancelled ? '已取消支付' : message,
        icon: 'none'
      })
    } finally {
      this.setData({
        isPaying: false
      })
    }
  },

  normalizeAmount(value) {
    const text = String(value || '').trim()
    if (!/^\d+(\.\d{1,2})?$/.test(text)) {
      return ''
    }
    const amount = Number(text)
    if (!Number.isFinite(amount) || amount <= 0) {
      return ''
    }
    return amount.toFixed(2)
  },

  getLoginCode() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            resolve(res.code)
          } else {
            reject(new Error('获取登录凭证失败'))
          }
        },
        fail: () => {
          reject(new Error('微信登录失败'))
        }
      })
    })
  },

  createPaymentOrder(amount, code) {
    const header = Object.assign({
      'content-type': 'application/x-www-form-urlencoded'
    }, app.globalData.paymentApiHeader || {})
    const payload = Object.assign({}, app.globalData.paymentPayload || {}, {
      amount,
      money: amount,
      code,
      appid: app.globalData.miniProgramAppId || '',
      attach: this.data.note
    })

    return new Promise((resolve, reject) => {
      wx.request({
        url: app.globalData.paymentApiUrl,
        method: 'POST',
        header,
        data: payload,
        success: (res) => {
          const body = res.data || {}
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(body.msg || '支付服务请求失败'))
            return
          }
          if (body.code !== 0) {
            reject(new Error(body.msg || '下单失败'))
            return
          }
          resolve(body)
        },
        fail: () => {
          reject(new Error('请求支付服务失败'))
        }
      })
    })
  },

  normalizePaymentOptions(order) {
    const payInfo = order.pay_info || {}
    const options = {
      timeStamp: String(payInfo.timeStamp || payInfo.timestamp || ''),
      nonceStr: payInfo.nonceStr || payInfo.noncestr || '',
      package: payInfo.package || '',
      signType: payInfo.signType || 'RSA',
      paySign: payInfo.paySign || payInfo.sign || ''
    }

    if (!options.timeStamp || !options.nonceStr || !options.package || !options.paySign) {
      throw new Error('支付参数不完整')
    }

    return options
  },

  requestPayment(options) {
    return new Promise((resolve, reject) => {
      wx.requestPayment({
        ...options,
        success: resolve,
        fail: (error) => {
          reject(new Error(error.errMsg || '拉起支付失败'))
        }
      })
    })
  }
})
