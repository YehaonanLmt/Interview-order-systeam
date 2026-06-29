/**
 * 订单状态管理 Store
 * 基于 Pinia 实现的全局状态管理，用于管理订单相关的所有数据
 *
 * 主要功能：
 * - 订单统计数据的获取和缓存（仪表盘展示）
 * - 订单列表的获取、筛选、分页加载（订单列表页）
 * - 订单详情的获取和缓存（订单详情页）
 * - 订单报表数据的获取（报表分析页）
 * - 最近浏览订单记录的管理
 *
 * 使用方式：
 * ```typescript
 * import { useOrderStore } from '@/store/orderStore'
 * const orderStore = useOrderStore()
 * ```
 */
import type { Order, OrderFilter, OrderReportData, OrderStatistics } from '@/api/types/order'
import { defineStore } from 'pinia'
import { getOrderDetail, getOrderList, getOrderReport, getOrderStatistics } from '@/api/order'

/**
 * OrderStore 状态接口定义
 * 定义 Store 中所有状态字段的类型和含义
 */
interface OrderStoreState {
  statistics: OrderStatistics | null // 订单统计数据，用于仪表盘概览展示
  orderList: Order[] // 订单列表数据，存储当前筛选条件下的订单列表
  currentOrder: Order | null // 当前查看的订单详情，用于订单详情页展示
  reportData: OrderReportData | null // 订单报表数据，用于报表分析页展示
  filters: OrderFilter // 当前筛选条件，记录用户设置的筛选参数
  page: number // 当前页码，用于分页加载控制
  pageSize: number // 每页条数，默认10条
  total: number // 总条数，用于计算是否还有更多数据
  loading: boolean // 加载状态，控制页面加载动画显示
  recentlyViewed: string[] // 最近浏览的订单ID列表（最多10条），用于快速访问历史订单
}

/**
 * 创建订单状态管理 Store
 * 使用 defineStore 定义名为 'order' 的 Pinia Store
 */
export const useOrderStore = defineStore('order', {
  /**
   * 初始化状态
   * 返回 Store 的初始状态对象
   */
  state: (): OrderStoreState => ({
    statistics: null, // 初始化为null，需要调用fetchStatistics获取
    orderList: [], // 初始化为空数组，需要调用fetchOrderList获取
    currentOrder: null, // 初始化为null，需要调用fetchOrderDetail获取
    reportData: null, // 初始化为null，需要调用fetchReportData获取
    filters: {}, // 初始化为空对象，表示无筛选条件
    page: 1, // 默认第一页
    pageSize: 10, // 默认每页10条
    total: 0, // 默认总条数为0
    loading: false, // 默认不加载中
    recentlyViewed: [], // 默认最近浏览列表为空
  }),

  /**
   * 计算属性（getters）
   * 基于状态派生的计算值，类似 Vue 的 computed
   */
  getters: {
    /**
     * 判断是否还有更多数据可加载
     * 通过比较当前已加载条数和总条数来判断
     * @returns true表示还有更多数据，false表示已经加载全部
     */
    hasMore: state => state.page * state.pageSize < state.total,
  },

  /**
   * 动作方法（actions）
   * 用于修改状态的方法，可以是异步的
   */
  actions: {
    /**
     * 获取订单统计数据
     * 调用 API 获取订单总数、各状态订单数、总金额、总重量、准时交付率等统计信息
     * 获取成功后更新 statistics 状态
     */
    async fetchStatistics() {
      this.loading = true
      try {
        console.log('[OrderStore] fetchStatistics called')
        const response = await getOrderStatistics()
        console.log('[OrderStore] fetchStatistics response:', response)

        if (response) {
          // 支持多种响应格式：API返回格式 {code, data} 或直接返回数据
          const data = response.data || response
          const code = response.code || 200

          if (code === 200 && data) {
            this.statistics = data
            console.log('[OrderStore] statistics set:', this.statistics)
          }
        }
      }
      catch (error) {
        console.error('获取订单统计失败:', error)
      }
      finally {
        this.loading = false
      }
    },

    /**
     * 获取订单列表数据
     * 支持多条件筛选和分页加载
     * @param filters 筛选条件（状态、订单号、客户名称、日期范围）
     * @param page 页码，默认为1
     * @param pageSize 每页条数，默认为10
     */
    async fetchOrderList(filters: OrderFilter = {}, page = 1, pageSize = 10) {
      this.loading = true
      try {
        const response = await getOrderList(filters, page, pageSize)
        if (response.code === 200) {
          // 第一页替换数据，后续页追加数据（实现分页加载）
          if (page === 1) {
            this.orderList = response.data.list
          }
          else {
            this.orderList = [...this.orderList, ...response.data.list]
          }
          // 更新分页信息和筛选条件
          this.total = response.data.total
          this.page = response.data.page
          this.pageSize = response.data.pageSize
          this.filters = filters
        }
      }
      catch (error) {
        console.error('获取订单列表失败:', error)
      }
      finally {
        this.loading = false
      }
    },

    /**
     * 获取订单详情数据
     * 根据订单ID查询完整的订单信息
     * 获取成功后更新 currentOrder 状态，并将该订单加入最近浏览列表
     * @param id 订单ID
     */
    async fetchOrderDetail(id: string) {
      this.loading = true
      try {
        const response = await getOrderDetail(id)
        if (response.code === 200) {
          this.currentOrder = response.data
          // 将该订单加入最近浏览列表
          this.addRecentlyViewed(id)
        }
      }
      catch (error) {
        console.error('获取订单详情失败:', error)
      }
      finally {
        this.loading = false
      }
    },

    /**
     * 获取订单报表数据
     * 包括趋势数据、状态分布、交付状态、关键指标等完整报表信息
     * 获取成功后更新 reportData 状态
     */
    async fetchReportData() {
      this.loading = true
      try {
        const response = await getOrderReport()
        if (response.code === 200) {
          this.reportData = response.data
        }
      }
      catch (error) {
        console.error('获取报表数据失败:', error)
      }
      finally {
        this.loading = false
      }
    },

    /**
     * 添加订单到最近浏览列表
     * 保持最多10条记录，最新的排在最前面
     * 如果订单已存在于列表中，会先移除再添加到开头
     * @param orderId 订单ID
     */
    addRecentlyViewed(orderId: string) {
      // 如果已存在，则先移除
      const index = this.recentlyViewed.indexOf(orderId)
      if (index > -1) {
        this.recentlyViewed.splice(index, 1)
      }
      // 添加到列表开头
      this.recentlyViewed.unshift(orderId)
      // 保持最多10条记录
      if (this.recentlyViewed.length > 10) {
        this.recentlyViewed.pop()
      }
    },

    /**
     * 设置筛选条件并重置分页
     * 当用户修改筛选条件时调用，会清空当前列表并重置页码为1
     * @param filters 新的筛选条件
     */
    setFilters(filters: OrderFilter) {
      this.filters = filters
      this.page = 1
      this.orderList = []
    },

    /**
     * 重置筛选条件和分页
     * 清空所有筛选条件、当前列表，页码重置为1
     * 通常在用户点击"重置筛选"按钮时调用
     */
    resetFilters() {
      this.filters = {}
      this.page = 1
      this.orderList = []
    },

    /**
     * 加载更多数据（分页加载）
     * 在当前页面基础上加1页，追加到现有列表中
     * 如果没有更多数据或正在加载，则不执行任何操作
     */
    loadMore() {
      // 如果没有更多数据或正在加载，则不执行
      if (!this.hasMore || this.loading)
        return
      this.fetchOrderList(this.filters, this.page + 1, this.pageSize)
    },

    /**
     * 清空当前订单详情
     * 在离开订单详情页时调用，释放内存并重置状态
     */
    clearCurrentOrder() {
      this.currentOrder = null
    },
  },
})
