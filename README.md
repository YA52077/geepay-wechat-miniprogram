# GeePay 小程序项目说明

## 项目简介

GeePay 是一个微信小程序支付前端项目，面向小程序内快捷收款与订单查询场景。项目包含首页、付款页、官网页、订单页以及独立的 H5 拉起支付页，前端通过微信登录态获取 `code` 后，调用自定义支付接口与订单接口完成下单和查询。

## 技术栈与运行环境

- 平台：微信小程序
- 渲染器：Skyline
- 组件框架：glass-easel
- 语言：原生小程序 JavaScript / WXML / WXSS
- 基础库版本：`3.15.2`
- 代码规范：项目内置 ESLint 配置，使用 ES2018 语法

相关配置可参考：
- [app.json](app.json)
- [project.config.json](project.config.json)
- [.eslintrc.js](.eslintrc.js)

## 项目结构

```text
GeePay/
├─ app.js                         # 全局配置与接口地址
├─ app.json                       # 页面注册与全局窗口配置
├─ app.wxss                       # 全局样式
├─ components/
│  ├─ navigation-bar/             # 自定义导航栏组件
│  └─ tab-bar/                    # 底部 TabBar 组件
├─ pages/
│  ├─ index/                      # 首页
│  ├─ pay/                        # 收银付款页
│  ├─ orders/                     # 官网 WebView 页
│  ├─ profile/                    # 订单列表页
│  └─ h5pay/                      # H5 支付拉起页
└─ static/tabBar/                 # TabBar 与业务图标资源
```

## 界面预览

以下预览图资源存放于 [doc/](doc/) 目录，可直接在仓库中查看。

### 首页预览

![首页预览](doc/d7a0d2fb29acefb919096aecea62cea1.jpg)

> 说明：首页用于进入收银流程，展示品牌信息与“结账买单”主入口，底部提供首页、官网、订单三个导航标签。

### 付款页预览

![付款页预览](doc/505b9e125de5b82203876c63be660432.jpg)

> 说明：付款页用于输入金额与备注，并通过自定义数字键盘完成收款操作。当前已支持金额变更震动反馈、金额总长度 10 位限制、备注最多 20 字。

### 官网页预览

![官网页预览](doc/6159a3710b2c2897d124067e190f6ee1.jpg)

> 说明：官网页通过 `web-view` 展示 GeePay 官网内容，适合放置产品介绍、能力说明与业务入口。

### 订单页预览

![订单页预览](doc/cea0750bebc50ce45576c18713ec33e1.jpg)

> 说明：订单页用于展示交易记录，支持全部订单、交易成功、失败关单、已退款等状态筛选，并支持分页加载与下拉刷新。

## 页面说明

### 1. 首页 `pages/index/index`

功能：
- 展示品牌首页卡片
- 点击“结账买单”进入付款页
- 底部 TabBar 支持切换到官网页与订单页

关键逻辑：
- `goPay()`：跳转到付款页
- `goOrders()`：重定向到订单页

参考文件：
- [pages/index/index.js](pages/index/index.js)
- [pages/index/index.wxml](pages/index/index.wxml)

### 2. 付款页 `pages/pay/pay`

功能：
- 输入付款金额
- 添加备注（最多 20 字）
- 调起支付接口创建订单
- 拉起微信支付
- 支付成功后跳转订单页成功状态

金额输入规则：
- 仅允许数字和小数点
- 最多保留 2 位小数
- 金额总长度最长 10 位
- 输入金额变化时触发轻微震动反馈
- 金额必须大于 0，提交时会标准化为 2 位小数

支付流程：
1. 用户输入金额与备注
2. 点击“确认付款”
3. 前端调用 `wx.login()` 获取登录凭证 `code`
4. 调用支付接口创建订单
5. 解析返回的支付参数
6. 调用 `wx.requestPayment()` 拉起支付
7. 成功后跳转到订单页并默认切换到“交易成功”标签

提交支付时的主要请求字段：
- `amount`
- `money`
- `code`
- `appid`
- `attach`
- 以及 `app.globalData.paymentPayload` 中的扩展字段

参考文件：
- [pages/pay/pay.js](pages/pay/pay.js)
- [pages/pay/pay.wxml](pages/pay/pay.wxml)
- [pages/pay/pay.wxss](pages/pay/pay.wxss)

### 3. 官网页 `pages/orders/orders`

功能：
- 通过 `web-view` 打开外部官网页面
- 默认地址留空，上传后请按需填写官网地址

说明：
- 该页面在底部 TabBar 中显示为“官网”
- 页面本身不负责订单列表展示

参考文件：
- [pages/orders/orders.js](pages/orders/orders.js)
- [pages/orders/orders.wxml](pages/orders/orders.wxml)

### 4. 订单页 `pages/profile/profile`

功能：
- 展示订单列表
- 支持按状态筛选
- 支持下拉刷新
- 支持分页加载更多
- 展示订单金额、状态、支付方式、备注、退款金额等信息

筛选标签：
- `all`：全部订单
- `success`：交易成功
- `fail`：失败关单
- `refund`：已退款

订单查询流程：
1. 页面加载时根据 `tab` 参数确定默认筛选项
2. 调用 `wx.login()` 获取 `code`
3. 请求订单接口获取分页数据
4. 前端格式化金额、状态样式和附加字段后渲染列表

订单接口主要请求字段：
- `code`
- `appid`
- `tab`
- `limit`
- `offset`

参考文件：
- [pages/profile/profile.js](pages/profile/profile.js)
- [pages/profile/profile.wxml](pages/profile/profile.wxml)
- [pages/profile/profile.wxss](pages/profile/profile.wxss)

### 5. H5 支付页 `pages/h5pay/h5pay`

功能：
- 接收外部页面传入的支付参数
- 自动请求支付数据并拉起微信支付
- 支付完成后显示成功提示并支持关闭小程序

适用场景：
- H5 页面跳转到小程序后完成支付
- 依赖页面参数中的 `url` 与 `money`

参考文件：
- [pages/h5pay/h5pay.js](pages/h5pay/h5pay.js)
- [pages/h5pay/h5pay.wxml](pages/h5pay/h5pay.wxml)

## 全局配置说明

项目主要全局配置位于 [app.js](app.js)：

```js
App({
  globalData: {
    miniProgramAppId: '',
    paymentApiUrl: '',
    orderApiUrl: '',
    paymentApiHeader: {},
    paymentPayload: {
      name: 'GeePay支付',
      attach: ''
    }
  }
})
```

字段说明：
- `miniProgramAppId`：小程序 AppID，上传前请自行填写
- `paymentApiUrl`：付款下单接口地址，上传前请自行填写
- `orderApiUrl`：订单查询接口地址，上传前请自行填写
- `paymentApiHeader`：支付/订单请求附加请求头
- `paymentPayload`：创建支付订单时追加的业务字段

> 注意：仓库已移除小程序 ID、接口地址等敏感配置，请在本地或私有环境补充后再运行。

## 公共组件说明

### 自定义导航栏 `components/navigation-bar`

功能：
- 统一页面顶部导航样式
- 支持返回按钮、标题、背景色、显示隐藏控制
- 适配不同平台与安全区域

参考文件：
- [components/navigation-bar/navigation-bar.js](components/navigation-bar/navigation-bar.js)

### 底部 TabBar `components/tab-bar`

当前包含 3 个入口：
- 首页：`/pages/index/index`
- 官网：`/pages/orders/orders`
- 订单：`/pages/profile/profile`

参考文件：
- [components/tab-bar/tab-bar.js](components/tab-bar/tab-bar.js)

## 接口与数据交互说明

### 1. 支付接口

请求方式：`POST`

默认请求头：
- `content-type: application/x-www-form-urlencoded`

成功判定：
- HTTP 状态码为 2xx
- 返回体中的 `code === 0`
- 返回支付参数中包含：
  - `timeStamp`
  - `nonceStr`
  - `package`
  - `paySign`

### 2. 订单接口

请求方式：`POST`

默认请求头：
- `content-type: application/x-www-form-urlencoded`

成功判定：
- HTTP 状态码为 2xx
- 返回体中的 `code === 0`

前端会对返回订单做二次格式化，包括：
- `moneyText`
- `refundMoneyText`
- `statusClass`
- `showRefund`
- `showAttach`

## 开发与调试

### 本地运行

1. 使用微信开发者工具打开项目根目录 `GeePay`
2. 确认小程序 AppID 与项目配置正确
3. 检查 [app.js](app.js) 中的接口地址是否可用
4. 在开发者工具中编译并预览页面

### 调试建议

- 若支付失败，优先检查支付接口返回结构是否包含完整支付参数
- 若订单页为空，检查订单接口地址、登录态与返回字段格式
- 若 WebView 页面无法打开，确认业务域名已在小程序后台配置
- 若震动无效，需确认运行环境支持 `wx.vibrateShort`

## 已实现的交互细节

- 付款页金额变化时轻震动提示
- 金额输入总长度限制为 10 位
- 备注输入限制为 20 字
- 订单页支持标签切换、下拉刷新与滚动分页
- 支付成功后自动跳转到成功订单列表

## 后续可优化项

- 将接口地址与业务配置抽离到环境配置文件
- 为支付接口与订单接口增加更完整的异常码说明
- 增加 README 中的接口示例返回结构
- 为关键页面补充测试用例与联调说明
- 统一页面命名，减少 `orders` 与 `profile` 的语义混淆
