Component({
  properties: {
    current: {
      type: String,
      value: 'home'
    }
  },

  data: {
    items: [
      {
        key: 'home',
        text: '首页',
        url: '/pages/index/index',
        icon: '/static/tabBar/index.png',
        activeIcon: '/static/tabBar/index-s.png'
      },
      {
        key: 'official',
        text: '官网',
        url: '/pages/orders/orders',
        icon: '/static/tabBar/o.png',
        activeIcon: '/static/tabBar/o-s.png'
      },
      {
        key: 'mine',
        text: '订单',
        url: '/pages/profile/profile',
        icon: '/static/tabBar/me.png',
        activeIcon: '/static/tabBar/me-s.png'
      }
    ]
  },

  methods: {
    onTap(e) {
      const { key, url } = e.currentTarget.dataset
      if (key === this.data.current) {
        return
      }
      wx.reLaunch({
        url
      })
    }
  }
})
