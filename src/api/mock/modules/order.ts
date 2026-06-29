import type { LogisticsNode, MaterialSpec, Order, OrderDetail, OrderFilter, OrderReportData, OrderStatistics, OrderStatus, PaginationResult, ProductionNode } from '@/api/types/order'
import { defineMock } from '@alova/mock'

const statusMap: Record<OrderStatus, string> = {
  pending: '待排产',
  planned: '已排产',
  producing: '生产中',
  completed: '已完成',
  delivered: '已发货',
  finished: '已完结',
}

const productionStageMap: Record<string, string> = {
  pending: '待排产',
  planned: '已排产',
  material_prepared: '已领料',
  on_machine: '上机中',
  returned: '已回料',
  completed: '生产完成',
}

const logisticsStageMap: Record<string, string> = {
  pending: '待发货',
  picked: '已拣货',
  shipped: '已发货',
  in_transit: '运输中',
  delivered: '已签收',
}

const materials = ['SPHC', 'SPCC', 'Q235', 'SS400', 'DC01', 'DC03', 'SECC', 'SGCC']
const productNames = ['分条加工件', '开平加工件', '剪切加工件', '折弯加工件', '冲压加工件']
const customerNames = ['上海某金属材料有限公司', '苏州某精密机械有限公司', '杭州某汽车零部件有限公司', '无锡某电器有限公司', '南京某钢铁贸易有限公司']

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

function generateOrderNo(): string {
  const year = new Date().getFullYear()
  const month = String(new Date().getMonth() + 1).padStart(2, '0')
  const seq = String(Math.floor(Math.random() * 9000) + 1000)
  return `PO${year}${month}${seq}`
}

function generateSpec(): MaterialSpec {
  return {
    material: randomPick(materials),
    width: Math.floor(Math.random() * 1000) + 100,
    thickness: Number.parseFloat((Math.random() * 5 + 0.5).toFixed(2)),
    weight: Number.parseFloat((Math.random() * 5000 + 100).toFixed(2)),
    quantity: Math.floor(Math.random() * 100) + 1,
    unit: '吨',
  }
}

function generateProductionNodes(stage: string): ProductionNode[] {
  const stages = ['pending', 'planned', 'material_prepared', 'on_machine', 'returned', 'completed']
  const currentIndex = stages.indexOf(stage)
  const nodes: ProductionNode[] = []

  stages.forEach((s, index) => {
    nodes.push({
      id: generateId(),
      stage: s as any,
      stageName: productionStageMap[s],
      time: index <= currentIndex ? new Date(Date.now() - (currentIndex - index) * 86400000).toISOString().split('T')[0] : undefined,
      operator: index <= currentIndex ? ['张三', '李四', '王五', '赵六'][index % 4] : undefined,
      machine: index >= 3 && index <= currentIndex ? `CNC-${index * 10 + 1}` : undefined,
    })
  })

  return nodes
}

function generateLogisticsNodes(stage: string): LogisticsNode[] {
  const stages = ['pending', 'picked', 'shipped', 'in_transit', 'delivered']
  const currentIndex = stages.indexOf(stage)
  const nodes: LogisticsNode[] = []

  stages.forEach((s, index) => {
    nodes.push({
      id: generateId(),
      stage: s as any,
      stageName: logisticsStageMap[s],
      time: index <= currentIndex ? new Date(Date.now() - (currentIndex - index) * 43200000).toISOString().split('T')[0] : undefined,
      carrier: index >= 2 && index <= currentIndex ? ['顺丰速运', '德邦物流', '中通快递', '圆通速递'][index % 4] : undefined,
      trackingNo: index >= 2 && index <= currentIndex ? `SF${Date.now().toString().substr(-8)}${index}` : undefined,
      location: index >= 2 && index <= currentIndex ? ['上海', '杭州', '苏州', '无锡', '南京'][index % 5] : undefined,
    })
  })

  return nodes
}

function generateOrderDetail(orderId: string, status: OrderStatus): OrderDetail {
  const spec = generateSpec()
  const productionProgressMap: Record<OrderStatus, number> = {
    pending: 0,
    planned: 15,
    producing: Math.floor(Math.random() * 40) + 25,
    completed: 100,
    delivered: 100,
    finished: 100,
  }
  const logisticsProgressMap: Record<OrderStatus, number> = {
    pending: 0,
    planned: 0,
    producing: 0,
    completed: 0,
    delivered: Math.floor(Math.random() * 50) + 50,
    finished: 100,
  }

  const prodStage = status === 'pending'
    ? 'pending'
    : status === 'planned'
      ? 'planned'
      : status === 'producing'
        ? ['material_prepared', 'on_machine'][Math.floor(Math.random() * 2)]
        : 'completed'
  const logStage = status === 'delivered'
    ? ['shipped', 'in_transit'][Math.floor(Math.random() * 2)]
    : status === 'finished' ? 'delivered' : 'pending'

  return {
    id: generateId(),
    orderId,
    productName: randomPick(productNames),
    spec,
    status,
    productionProgress: productionProgressMap[status],
    logisticsProgress: logisticsProgressMap[status],
    plannedDeliveryDate: new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000).toISOString().split('T')[0],
    actualDeliveryDate: status === 'finished' ? new Date().toISOString().split('T')[0] : undefined,
    productionNodes: generateProductionNodes(prodStage),
    logisticsNodes: generateLogisticsNodes(logStage),
    remarks: Math.random() > 0.7 ? '加急订单，请优先处理' : undefined,
  }
}

function generateOrder(status?: OrderStatus): Order {
  const orderId = generateId()
  const orderStatus = status || randomPick(['pending', 'planned', 'producing', 'completed', 'delivered', 'finished'] as OrderStatus[])
  const detailCount = Math.floor(Math.random() * 3) + 1
  const details = Array.from({ length: detailCount }, () => generateOrderDetail(orderId, orderStatus))

  return {
    id: orderId,
    orderNo: generateOrderNo(),
    customerName: randomPick(customerNames),
    customerCode: `CUST${String(Math.floor(Math.random() * 900) + 100)}`,
    status: orderStatus,
    statusName: statusMap[orderStatus],
    totalAmount: Number.parseFloat((Math.random() * 500000 + 10000).toFixed(2)),
    totalWeight: Number.parseFloat((details.reduce((sum, d) => sum + d.spec.weight, 0))).toFixed(2) as unknown as number,
    itemCount: detailCount,
    createTime: new Date(Date.now() - Math.floor(Math.random() * 60) * 86400000).toISOString().split('T')[0],
    updateTime: new Date().toISOString().split('T')[0],
    plannedDeliveryDate: new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000).toISOString().split('T')[0],
    actualDeliveryDate: orderStatus === 'finished' ? new Date().toISOString().split('T')[0] : undefined,
    details,
    remarks: Math.random() > 0.8 ? '客户要求严格按交期交付' : undefined,
  }
}

const mockOrders: Order[] = []
for (let i = 0; i < 30; i++) {
  const statusWeight = Math.random()
  let status: OrderStatus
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
  mockOrders.push(generateOrder(status))
}

export default defineMock({
  '[GET]/api/order/statistics': () => {
    console.log('[Mock] GET /api/order/statistics')
    const totalOrders = mockOrders.length
    const pendingOrders = mockOrders.filter(o => o.status === 'pending').length
    const producingOrders = mockOrders.filter(o => o.status === 'producing').length
    const deliveredOrders = mockOrders.filter(o => o.status === 'delivered').length
    const finishedOrders = mockOrders.filter(o => o.status === 'finished').length
    const totalAmount = mockOrders.reduce((sum, o) => sum + o.totalAmount, 0)
    const totalWeight = mockOrders.reduce((sum, o) => sum + o.totalWeight, 0)

    return {
      code: 200,
      data: {
        totalOrders,
        pendingOrders,
        producingOrders,
        deliveredOrders,
        finishedOrders,
        totalAmount: Number.parseFloat(totalAmount.toFixed(2)),
        totalWeight: Number.parseFloat(totalWeight.toFixed(2)),
        onTimeRate: 87.5,
        avgProductionDays: 4.2,
      } as OrderStatistics,
    }
  },

  '[GET]/api/order/list': ({ query }) => {
    console.log('[Mock] GET /api/order/list', query)
    const { status, customerName, orderNo, startDate, endDate, page = 1, pageSize = 10 } = query

    let filtered = [...mockOrders]

    if (status) {
      filtered = filtered.filter(o => o.status === status)
    }
    if (customerName) {
      filtered = filtered.filter(o => o.customerName.includes(customerName))
    }
    if (orderNo) {
      filtered = filtered.filter(o => o.orderNo.includes(orderNo))
    }
    if (startDate) {
      filtered = filtered.filter(o => o.createTime >= startDate)
    }
    if (endDate) {
      filtered = filtered.filter(o => o.createTime <= endDate)
    }

    filtered.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())

    const total = filtered.length
    const start = (Number(page) - 1) * Number(pageSize)
    const end = start + Number(pageSize)

    return {
      code: 200,
      data: {
        list: filtered.slice(start, end),
        total,
        page: Number(page),
        pageSize: Number(pageSize),
      } as PaginationResult<Order>,
    }
  },

  '[GET]/api/order/{id}': ({ params }) => {
    console.log(`[Mock] GET /api/order/${params.id}`)
    const order = mockOrders.find(o => o.id === params.id)

    if (!order) {
      return {
        status: 404,
        body: {
          code: 404,
          message: '订单不存在',
        },
      }
    }

    return {
      code: 200,
      data: order,
    }
  },

  '[GET]/api/order/report': () => {
    console.log('[Mock] GET /api/order/report')

    const today = new Date()
    const trendData: { date: string, orderCount: number, amount: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      trendData.push({
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        orderCount: Math.floor(Math.random() * 50) + 20,
        amount: Number.parseFloat((Math.random() * 200000 + 100000).toFixed(2)),
      })
    }

    const pendingCount = mockOrders.filter(o => o.status === 'pending').length
    const plannedCount = mockOrders.filter(o => o.status === 'planned').length
    const producingCount = mockOrders.filter(o => o.status === 'producing').length
    const completedCount = mockOrders.filter(o => o.status === 'completed').length
    const deliveredCount = mockOrders.filter(o => o.status === 'delivered').length
    const finishedCount = mockOrders.filter(o => o.status === 'finished').length

    return {
      code: 200,
      data: {
        summary: {
          totalOrders: mockOrders.length,
          totalAmount: Number.parseFloat(mockOrders.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2)),
          totalWeight: Number.parseFloat(mockOrders.reduce((sum, o) => sum + o.totalWeight, 0).toFixed(2)),
        },
        trend: trendData,
        statusDistribution: [
          { status: 'pending', statusName: '待排产', count: pendingCount },
          { status: 'planned', statusName: '已排产', count: plannedCount },
          { status: 'producing', statusName: '生产中', count: producingCount },
          { status: 'completed', statusName: '已完成', count: completedCount },
          { status: 'delivered', statusName: '已发货', count: deliveredCount },
          { status: 'finished', statusName: '已完结', count: finishedCount },
        ],
        deliveryStatus: [
          { status: '准时交付', count: Math.floor(mockOrders.length * 0.85) },
          { status: '延期交付', count: Math.floor(mockOrders.length * 0.1) },
          { status: '未交付', count: Math.floor(mockOrders.length * 0.05) },
        ],
        metrics: {
          onTimeRate: 87.5,
          avgProductionDays: 4.2,
          completionRate: 78.3,
          deliveryRate: 85.6,
        },
        detail: {
          pendingCount,
          producingCount,
          completedCount,
          deliveredCount,
          finishedCount,
          delayedCount: Math.floor(mockOrders.length * 0.1),
        },
      } as OrderReportData,
    }
  },
}, true)
