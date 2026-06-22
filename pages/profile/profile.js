const app = getApp()

Page({
  data: {
    activeTab: 'all',
    tabs: [
      { key: 'all', text: '全部订单' },
      { key: 'success', text: '交易成功' },
      { key: 'fail', text: '失败关单' },
      { key: 'refund', text: '已退款' }
    ],
    orders: [],
    loading: false,
    loadingMore: false,
    loadingMaskVisible: false,
    refreshing: false,
    errorMessage: '',
    hasMore: false,
    offset: 0,
    limit: 5
  },

  onLoad(query) {
    let activeTab = 'all'
    if (query && query.tab) {
      const tab = this.data.tabs.find((item) => item.key === query.tab)
      if (tab) {
        activeTab = query.tab
      }
    }
    this.setData({ activeTab })
    this.fetchOrders(true)
  },

  onPullDownRefresh() {
    this.fetchOrders(true, { fromPullDown: true }).finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  onReachBottom() {
    this.fetchOrders(false)
  },

  onScrollToLower() {
    this.fetchOrders(false)
  },

  onRefresherRefresh() {
    if (this.data.refreshing || this.data.loadingMore) {
      return
    }
    this.setData({ refreshing: true })
    this.fetchOrders(true, { fromRefresher: true })
  },

  onTabChange(e) {
    const nextTab = e.currentTarget.dataset.key
    if (nextTab === this.data.activeTab) {
      return
    }
    this.setData({ activeTab: nextTab })
    this.fetchOrders(true)
  },

  onRetry() {
    this.fetchOrders(true)
  },

  async fetchOrders(reset, options = {}) {
    if (!reset && (!this.data.hasMore || this.data.loading || this.data.loadingMore)) {
      return
    }

    const orderApiUrl = app.globalData.orderApiUrl
    if (!orderApiUrl) {
      const errorMessage = '请先在 app.js 配置订单接口地址'
      this.setData({
        errorMessage,
        loading: false,
        loadingMore: false,
        loadingMaskVisible: false,
        refreshing: false
      })
      wx.showToast({ title: errorMessage, icon: 'none' })
      return
    }

    const showMask = reset && !options.fromRefresher && !options.fromPullDown
    this.setData(reset ? {
      loading: true,
      loadingMaskVisible: showMask,
      errorMessage: ''
    } : {
      loadingMore: true,
      errorMessage: ''
    })

    try {
      const code = await this.getLoginCode()
      const response = await this.requestOrders({
        code,
        appid: app.globalData.miniProgramAppId || '',
        tab: this.data.activeTab,
        limit: this.data.limit,
        offset: reset ? 0 : this.data.offset
      })
      const orders = this.normalizeOrders(response.data || [])
      const nextOrders = reset ? orders : this.data.orders.concat(orders)
      const nextOffset = nextOrders.length
      this.setData({
        orders: nextOrders,
        offset: nextOffset,
        hasMore: !!response.has_more,
        errorMessage: ''
      })
    } catch (error) {
      const errorMessage = error && error.message ? error.message : '订单加载失败'
      this.setData({
        errorMessage,
        hasMore: false,
        ...(reset ? { orders: [], offset: 0 } : {})
      })
      wx.showToast({
        title: errorMessage,
        icon: 'none'
      })
    } finally {
      this.setData({
        loading: false,
        loadingMore: false,
        loadingMaskVisible: false,
        refreshing: false
      })
    }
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

  requestOrders(data) {
    const header = Object.assign({
      'content-type': 'application/x-www-form-urlencoded'
    }, app.globalData.paymentApiHeader || {})

    return new Promise((resolve, reject) => {
      wx.request({
        url: app.globalData.orderApiUrl,
        method: 'POST',
        header,
        data,
        success: (res) => {
          const body = res.data || {}
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(body.msg || '订单服务请求失败'))
            return
          }
          if (body.code !== 0) {
            reject(new Error(body.msg || '订单查询失败'))
            return
          }
          resolve(body)
        },
        fail: () => {
          reject(new Error('请求订单服务失败'))
        }
      })
    })
  },

  normalizeOrders(orders) {
    return orders.map((order) => ({
      ...order,
      moneyText: this.formatMoney(order.money),
      refundMoneyText: this.formatMoney(order.refundmoney),
      statusClass: `status-${order.status}`,
      showRefund: Number(order.refundmoney || 0) > 0,
      showAttach: !!order.attach
    }))
  },

  formatMoney(value) {
    const amount = Number(value || 0)
    if (!Number.isFinite(amount)) {
      return '0.00'
    }
    return amount.toFixed(2)
  }
})
