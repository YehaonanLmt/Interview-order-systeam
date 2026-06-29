/**
 * 订单状态枚举类型
 * pending: 待排产 - 订单已创建，等待排产安排
 * planned: 已排产 - 订单已安排生产计划
 * producing: 生产中 - 订单正在生产中
 * completed: 已完成 - 订单生产完成
 * delivered: 已发货 - 订单已发货，正在运输中
 * finished: 已完结 - 订单已完成交付，流程结束
 */
export type OrderStatus = 'pending' | 'planned' | 'producing' | 'completed' | 'delivered' | 'finished'

/**
 * 生产节点状态枚举类型
 * pending: 待生产 - 等待生产开始
 * planned: 已排产 - 已安排生产计划
 * material_prepared: 物料准备完成 - 生产所需物料已准备就绪
 * on_machine: 上机加工 - 正在机床上加工
 * returned: 返修 - 需要返修
 * completed: 已完成 - 生产完成
 */
export type ProductionStage = 'pending' | 'planned' | 'material_prepared' | 'on_machine' | 'returned' | 'completed'

/**
 * 物流节点状态枚举类型
 * pending: 待发货 - 等待发货
 * picked: 已拣货 - 仓库已完成拣货
 * shipped: 已发货 - 货物已发出
 * in_transit: 运输中 - 货物正在运输途中
 * delivered: 已送达 - 货物已送达目的地
 */
export type LogisticsStage = 'pending' | 'picked' | 'shipped' | 'in_transit' | 'delivered'

/**
 * 物料规格接口
 */
export interface MaterialSpec {
  material: string // 材质（如：SPHC、SPCC、Q235等）
  width: number // 宽度（mm）
  thickness: number // 厚度（mm）
  weight: number // 重量（吨）
  quantity: number // 数量（件）
  unit: string // 单位
}

/**
 * 生产节点接口
 * 记录订单明细的生产过程中的每个节点信息
 */
export interface ProductionNode {
  id: string // 节点ID
  stage: ProductionStage // 节点状态
  stageName: string // 节点名称（如：下料、折弯、焊接等）
  time?: string // 完成时间（已完成的节点才有）
  operator?: string // 操作人（已完成的节点才有）
  machine?: string // 使用设备（已完成的节点才有）
}

/**
 * 物流节点接口
 * 记录订单明细的物流过程中的每个节点信息
 */
export interface LogisticsNode {
  id: string // 节点ID
  stage: LogisticsStage // 节点状态
  stageName: string // 节点名称（如：拣货、装车、运输、签收等）
  time?: string // 完成时间（已完成的节点才有）
  carrier?: string // 承运商（已发货的节点才有）
  trackingNo?: string // 运单号（已发货的节点才有）
  location?: string // 当前位置（运输中的节点才有）
}

/**
 * 订单明细接口
 * 每个订单可能包含多个明细项（加工件）
 */
export interface OrderDetail {
  id: string // 明细ID
  orderId: string // 所属订单ID
  productName: string // 产品名称（如：分条加工件、开平加工件等）
  spec: MaterialSpec // 物料规格信息
  status: OrderStatus // 当前状态
  productionProgress: number // 生产进度百分比（0-100）
  logisticsProgress: number // 物流进度百分比（0-100）
  plannedDeliveryDate: string // 预计交付日期
  actualDeliveryDate?: string // 实际交付日期（已交付的订单才有）
  productionNodes: ProductionNode[] // 生产节点时间线
  logisticsNodes: LogisticsNode[] // 物流节点时间线
  remarks?: string // 备注信息
}

/**
 * 订单主数据接口
 */
export interface Order {
  id: string // 订单ID
  orderNo: string // 订单编号（如：PO20260001）
  customerName: string // 客户名称
  customerCode: string // 客户编码
  status: OrderStatus // 订单状态
  statusName: string // 订单状态中文名称
  totalAmount: number // 订单总金额（元）
  totalWeight: number // 订单总重量（吨）
  itemCount: number // 明细数量（项）
  createTime: string // 创建时间
  updateTime: string // 更新时间
  plannedDeliveryDate: string // 预计交付日期
  actualDeliveryDate?: string // 实际交付日期（已交付的订单才有）
  details: OrderDetail[] // 订单明细列表
  remarks?: string // 订单备注
}

/**
 * 订单统计数据接口
 * 用于仪表盘展示的汇总统计信息
 */
export interface OrderStatistics {
  totalOrders: number // 订单总数
  pendingOrders: number // 待排产订单数
  producingOrders: number // 生产中订单数
  deliveredOrders: number // 已发货订单数
  finishedOrders: number // 已完结订单数
  totalAmount: number // 订单总金额
  totalWeight: number // 订单总重量
  onTimeRate: number // 准时交付率（百分比）
  avgProductionDays: number // 平均生产周期（天）
}

/**
 * 订单筛选条件接口
 * 用于订单列表的多条件筛选
 */
export interface OrderFilter {
  status?: OrderStatus // 按状态筛选
  customerName?: string // 按客户名称搜索（模糊匹配）
  orderNo?: string // 按订单号搜索（模糊匹配）
  startDate?: string // 开始日期（筛选创建时间 >= 该日期的订单）
  endDate?: string // 结束日期（筛选创建时间 <= 该日期的订单）
}

/**
 * 订单报表汇总信息接口
 */
export interface OrderReportSummary {
  totalOrders: number // 订单总数
  totalAmount: number // 订单总金额
  totalWeight: number // 订单总重量
}

/**
 * 订单报表趋势数据项接口
 * 用于展示每日订单数量和金额趋势
 */
export interface OrderReportTrendItem {
  date: string // 日期（如：1/15）
  orderCount: number // 订单数量
  amount: number // 订单金额
}

/**
 * 订单报表状态分布项接口
 * 用于展示各状态订单的数量分布
 */
export interface OrderReportStatusItem {
  status: string // 状态标识
  statusName: string // 状态中文名称
  count: number // 数量
}

/**
 * 订单报表交付状态项接口
 * 用于展示交付情况统计
 */
export interface OrderReportDeliveryItem {
  status: string // 交付状态（如：准时交付、延期交付、未交付）
  count: number // 数量
}

/**
 * 订单报表关键指标接口
 */
export interface OrderReportMetrics {
  onTimeRate: number // 准时交付率
  avgProductionDays: number // 平均生产周期
  completionRate: number // 完成率
  deliveryRate: number // 交付率
}

/**
 * 订单报表详细数据接口
 */
export interface OrderReportDetail {
  pendingCount: number // 待排产数量
  producingCount: number // 生产中数量
  completedCount: number // 已完成数量
  deliveredCount: number // 已发货数量
  finishedCount: number // 已完结数量
  delayedCount: number // 延期数量
}

/**
 * 订单报表数据接口
 * 包含趋势、分布、指标等完整报表信息
 */
export interface OrderReportData {
  summary: OrderReportSummary // 汇总信息
  trend: OrderReportTrendItem[] // 趋势数据
  statusDistribution: OrderReportStatusItem[] // 状态分布
  deliveryStatus: OrderReportDeliveryItem[] // 交付状态
  metrics: OrderReportMetrics // 关键指标
  detail: OrderReportDetail // 详细数据
}

/**
 * 分页结果通用接口
 * @template T 数据列表的类型
 */
export interface PaginationResult<T> {
  list: T[] // 数据列表
  total: number // 总条数
  page: number // 当前页码
  pageSize: number // 每页条数
}
