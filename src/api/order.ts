/**
 * 订单 API 接口模块
 * 包含订单统计、订单列表、订单详情、订单报表等接口
 * 当前使用 Mock 数据模拟后端接口，便于开发和测试
 */
import type { Order, OrderFilter, OrderReportData, OrderStatistics, PaginationResult } from './types/order'

/**
 * Mock订单数据缓存
 * 初始化后存储30条模拟订单数据，避免重复生成
 */
const mockOrders: Order[] = []

/**
 * 初始化 Mock 数据
 * 生成30条模拟订单数据，包含订单主信息和订单明细
 * 订单状态分布：待排产(15%)、已排产(15%)、生产中(20%)、已完成(15%)、已发货(20%)、已完结(15%)
 */
function initMockData() {
  // 如果已初始化则跳过
  if (mockOrders.length > 0)
    return

  // 状态映射：状态标识 -> 中文名称
  const statusMap: Record<string, string> = {
    pending: '待排产',
    planned: '已排产',
    producing: '生产中',
    completed: '已完成',
    delivered: '已发货',
    finished: '已完结',
  }

  // 物料类型列表（用于随机生成）
  const materials = ['SPHC', 'SPCC', 'Q235', 'SS400', 'DC01', 'DC03']
  // 产品名称列表（用于随机生成）
  const productNames = ['分条加工件', '开平加工件', '剪切加工件']
  // 客户名称列表（用于随机生成）
  const customerNames = ['上海某金属材料有限公司', '苏州某精密机械有限公司', '杭州某汽车零部件有限公司', '无锡某电器有限公司', '南京某钢铁贸易有限公司']

  // 生成30条订单数据
  for (let i = 0; i < 30; i++) {
    // 根据随机权重分配订单状态
    const statusWeight = Math.random()
    let status: string
    if (statusWeight < 0.15)
      status = 'pending'
    else if (statusWeight < 0.3)
      status = 'planned'
    else if (statusWeight < 0.5)
      status = 'producing'
    else if (statusWeight < 0.65)
      status = 'completed'
    else if (statusWeight < 0.85)
      status = 'delivered'
    else status = 'finished'

    // 每个订单包含1-3个明细项
    const detailCount = Math.floor(Math.random() * 3) + 1
    const details = []

    // 生成订单明细
    for (let j = 0; j < detailCount; j++) {
      details.push({
        id: `detail_${i}_${j}_${Date.now()}`,
        orderId: `order_${i}_${Date.now()}`,
        productName: productNames[Math.floor(Math.random() * productNames.length)],
        spec: {
          material: materials[Math.floor(Math.random() * materials.length)],
          width: Math.floor(Math.random() * 1000) + 100,
          thickness: Number.parseFloat((Math.random() * 5 + 0.5).toFixed(2)),
          weight: Number.parseFloat((Math.random() * 5000 + 100).toFixed(2)),
          quantity: Math.floor(Math.random() * 100) + 1,
          unit: '吨',
        },
        status: status as any,
        // 根据订单状态生成生产进度：待排产=0，生产中=25-65，其他=100
        productionProgress: status === 'pending' ? 0 : status === 'producing' ? Math.floor(Math.random() * 40) + 25 : 100,
        // 根据订单状态生成物流进度：已发货=50-100，已完结=100，其他=0
        logisticsProgress: status === 'delivered' ? Math.floor(Math.random() * 50) + 50 : status === 'finished' ? 100 : 0,
        plannedDeliveryDate: new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000).toISOString().split('T')[0],
        productionNodes: [],
        logisticsNodes: [],
      })
    }

    // 添加订单到缓存
    mockOrders.push({
      id: `order_${i}_${Date.now()}`,
      orderNo: `PO2026${String(Math.floor(Math.random() * 9000) + 1000)}`,
      customerName: customerNames[Math.floor(Math.random() * customerNames.length)],
      customerCode: `CUST${String(Math.floor(Math.random() * 900) + 100)}`,
      status: status as any,
      statusName: statusMap[status],
      totalAmount: Number.parseFloat((Math.random() * 500000 + 10000).toFixed(2)),
      totalWeight: details.reduce((sum, d) => sum + d.spec.weight, 0),
      itemCount: detailCount,
      createTime: new Date(Date.now() - Math.floor(Math.random() * 60) * 86400000).toISOString().split('T')[0],
      updateTime: new Date().toISOString().split('T')[0],
      plannedDeliveryDate: new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000).toISOString().split('T')[0],
      details,
    })
  }

  // 更新订单明细中的orderId为所属订单的实际ID
  mockOrders.forEach((order) => {
    order.details.forEach((detail) => {
      detail.orderId = order.id
    })
  })
}

/**
 * 模拟网络延迟
 * @param ms 延迟毫秒数
 * @returns Promise，延迟后resolve
 */
function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 获取订单统计数据
 * 统计各状态订单数量、总金额、总重量、准时交付率等信息
 * @returns 统计数据响应
 */
export async function getOrderStatistics(): Promise<{ code: number, data: OrderStatistics }> {
  initMockData()
  await delay(Math.random() * 300 + 100)

  // 统计各状态订单数量
  const pendingOrders = mockOrders.filter(o => o.status === 'pending').length
  const producingOrders = mockOrders.filter(o => o.status === 'producing').length
  const deliveredOrders = mockOrders.filter(o => o.status === 'delivered').length
  const finishedOrders = mockOrders.filter(o => o.status === 'finished').length

  return {
    code: 200,
    data: {
      totalOrders: mockOrders.length,
      pendingOrders,
      producingOrders,
      deliveredOrders,
      finishedOrders,
      totalAmount: mockOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      totalWeight: mockOrders.reduce((sum, o) => sum + o.totalWeight, 0),
      onTimeRate: 87.5,
      avgProductionDays: 4.2,
    },
  }
}

/**
 * 获取订单列表
 * 支持多条件筛选、分页、排序
 * @param filter 筛选条件（状态、订单号、客户名称、日期范围）
 * @param page 页码，默认为1
 * @param pageSize 每页条数，默认为10
 * @returns 分页后的订单列表
 */
export async function getOrderList(filter: OrderFilter = {}, page = 1, pageSize = 10): Promise<{ code: number, data: PaginationResult<Order> }> {
  initMockData()
  await delay(Math.random() * 300 + 100)

  // 复制数据避免修改原数组
  let filtered = [...mockOrders]

  // 按状态筛选
  if (filter.status) {
    filtered = filtered.filter(o => o.status === filter.status)
  }

  // 按订单号或客户名称搜索（支持大小写不敏感的模糊匹配）
  if (filter.orderNo || filter.customerName) {
    const orderNoKeyword = filter.orderNo ? filter.orderNo.toLowerCase() : ''
    const customerNameKeyword = filter.customerName ? filter.customerName.toLowerCase() : ''

    filtered = filtered.filter((o) => {
      const matchOrderNo = orderNoKeyword && o.orderNo.toLowerCase().includes(orderNoKeyword)
      const matchCustomerName = customerNameKeyword && o.customerName.toLowerCase().includes(customerNameKeyword)
      return matchOrderNo || matchCustomerName
    })
  }

  // 按开始日期筛选（创建时间 >= 开始日期）
  if (filter.startDate) {
    filtered = filtered.filter(o => o.createTime >= filter.startDate)
  }

  // 按结束日期筛选（创建时间 <= 结束日期）
  if (filter.endDate) {
    filtered = filtered.filter(o => o.createTime <= filter.endDate)
  }

  // 按创建时间降序排序（最新的订单排在前面）
  filtered.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())

  // 计算分页参数
  const total = filtered.length
  const start = (page - 1) * pageSize
  const end = start + pageSize

  return {
    code: 200,
    data: {
      list: filtered.slice(start, end),
      total,
      page,
      pageSize,
    },
  }
}

/**
 * 获取订单详情
 * 根据订单ID查询完整的订单信息，包含所有明细和节点信息
 * @param id 订单ID
 * @returns 订单详情数据，未找到时返回code=404
 */
export async function getOrderDetail(id: string): Promise<{ code: number, data: Order }> {
  initMockData()
  await delay(Math.random() * 300 + 100)

  // 根据ID查找订单
  const order = mockOrders.find(o => o.id === id)

  // 未找到订单返回404
  if (!order) {
    return {
      code: 404,
      data: null as any,
    }
  }

  return {
    code: 200,
    data: order,
  }
}

/**
 * 获取订单报表数据
 * 包含汇总信息、趋势数据、状态分布、交付状态、关键指标等
 * @returns 报表数据响应
 */
export async function getOrderReport(): Promise<{ code: number, data: OrderReportData }> {
  initMockData()
  await delay(Math.random() * 300 + 100)

  // 统计各状态订单数量
  const pendingCount = mockOrders.filter(o => o.status === 'pending').length
  const producingCount = mockOrders.filter(o => o.status === 'producing').length
  const completedCount = mockOrders.filter(o => o.status === 'completed').length
  const deliveredCount = mockOrders.filter(o => o.status === 'delivered').length
  const finishedCount = mockOrders.filter(o => o.status === 'finished').length

  // 生成最近7天的趋势数据
  const today = new Date()
  const trendData = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    trendData.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      orderCount: Math.floor(Math.random() * 50) + 20,
      amount: Number.parseFloat((Math.random() * 200000 + 100000).toFixed(2)),
    })
  }

  return {
    code: 200,
    data: {
      // 汇总信息
      summary: {
        totalOrders: mockOrders.length,
        totalAmount: mockOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        totalWeight: mockOrders.reduce((sum, o) => sum + o.totalWeight, 0),
      },
      // 趋势数据（最近7天）
      trend: trendData,
      // 状态分布
      statusDistribution: [
        { status: 'pending', statusName: '待排产', count: pendingCount },
        { status: 'planned', statusName: '已排产', count: mockOrders.filter(o => o.status === 'planned').length },
        { status: 'producing', statusName: '生产中', count: producingCount },
        { status: 'completed', statusName: '已完成', count: completedCount },
        { status: 'delivered', statusName: '已发货', count: deliveredCount },
        { status: 'finished', statusName: '已完结', count: finishedCount },
      ],
      // 交付状态分布
      deliveryStatus: [
        { status: '准时交付', count: Math.floor(mockOrders.length * 0.85) },
        { status: '延期交付', count: Math.floor(mockOrders.length * 0.1) },
        { status: '未交付', count: Math.floor(mockOrders.length * 0.05) },
      ],
      // 关键指标
      metrics: {
        onTimeRate: 87.5,
        avgProductionDays: 4.2,
        completionRate: 78.3,
        deliveryRate: 85.6,
      },
      // 详细数据
      detail: {
        pendingCount,
        producingCount,
        completedCount,
        deliveredCount,
        finishedCount,
        delayedCount: Math.floor(mockOrders.length * 0.1),
      },
    },
  }
}
