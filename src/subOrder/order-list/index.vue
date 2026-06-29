<script setup lang="ts">
/**
 * 订单列表页面
 * 展示订单列表，支持按状态筛选、搜索、日期筛选和高级筛选
 * 点击订单卡片可跳转到订单详情页
 */
import type { Order, OrderFilter, OrderStatus } from '@/api/types/order'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useRoute, useRouter } from '@wot-ui/router'
import { computed, ref } from 'vue'
import { useOrderStore } from '@/store/orderStore'

// 页面配置
definePage({
  name: 'order-list',
  style: {
    navigationBarTitleText: '订单列表',
  },
})

// 路由和状态管理
const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()

// 搜索和筛选状态
const searchText = ref('') // 搜索关键词（订单号或客户名称）
const currentStatus = ref<OrderStatus | ''>(route.query.status as OrderStatus || '') // 当前选中的状态
const showDatePicker = ref(false) // 日期选择弹窗显示状态
const showAdvancedFilter = ref(false) // 高级筛选弹窗显示状态
const startDate = ref('') // 筛选开始日期
const endDate = ref('') // 筛选结束日期
const filterCustomerName = ref('') // 高级筛选-客户名称
const filterOrderNo = ref('') // 高级筛选-订单号

// 状态标签页配置
const statusTabs = [
  { name: '全部', value: '' },
  { name: '待排产', value: 'pending' },
  { name: '已排产', value: 'planned' },
  { name: '生产中', value: 'producing' },
  { name: '已完成', value: 'completed' },
  { name: '已发货', value: 'delivered' },
  { name: '已完结', value: 'finished' },
]

// 当前选中的tab名称（用于wd-tabs绑定）
const currentTabName = computed(() => {
  const tab = statusTabs.find(tab => tab.value === currentStatus.value)
  return tab ? tab.name : '全部'
})

// 页面加载时初始化状态并加载数据
onLoad((options: any) => {
  console.log('[OrderList] onLoad options:', options)
  console.log('[OrderList] onLoad options?.status:', options?.status)
  console.log('[OrderList] route.query:', route.query)
  console.log('[OrderList] route.query.status:', route.query.status)

  // 从URL参数或路由查询中获取初始状态
  const statusFromOptions = options?.status
  const statusFromRoute = route.query.status as OrderStatus

  if (statusFromOptions) {
    currentStatus.value = statusFromOptions as OrderStatus
    console.log('[OrderList] currentStatus set from options:', currentStatus.value)
  }
  else if (statusFromRoute) {
    currentStatus.value = statusFromRoute
    console.log('[OrderList] currentStatus set from route:', currentStatus.value)
  }

  console.log('[OrderList] final currentStatus:', currentStatus.value)
  loadOrders()
})

// 页面显示时的调试日志
onShow(() => {
  console.log('[OrderList] onShow called')
  console.log('[OrderList] currentStatus:', currentStatus.value)
})

// 日期范围显示文本
const dateRangeText = computed(() => {
  if (startDate.value && endDate.value) {
    return `${startDate.value} - ${endDate.value}`
  }
  return '选择日期'
})

/**
 * 格式化金额显示
 * @param amount 金额数值
 * @returns 格式化后的金额字符串
 */
function formatAmount(amount: number): string {
  return amount.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

/**
 * 计算订单的平均生产进度
 * @param order 订单对象
 * @returns 平均生产进度百分比
 */
function getAvgProductionProgress(order: Order): number {
  if (order.details.length === 0)
    return 0
  const sum = order.details.reduce((acc, detail) => acc + detail.productionProgress, 0)
  return Math.round(sum / order.details.length)
}

/**
 * 计算订单的平均物流进度
 * @param order 订单对象
 * @returns 平均物流进度百分比
 */
function getAvgLogisticsProgress(order: Order): number {
  if (order.details.length === 0)
    return 0
  const sum = order.details.reduce((acc, detail) => acc + detail.logisticsProgress, 0)
  return Math.round(sum / order.details.length)
}

/**
 * 根据进度值返回对应的样式类名
 * @param progress 进度百分比
 * @returns 样式类名（complete/half/start）
 */
function getProgressClass(progress: number): string {
  if (progress === 100)
    return 'complete'
  if (progress >= 50)
    return 'half'
  return 'start'
}

/**
 * 处理状态标签切换
 * @param name 新选中的标签名称
 */
function handleTabChange({ name }: { name: string }) {
  const tab = statusTabs.find(t => t.name === name)
  if (tab) {
    currentStatus.value = tab.value as OrderStatus | ''
    loadOrders()
  }
}

/**
 * 处理搜索事件
 */
function handleSearch() {
  loadOrders()
}

/**
 * 清空搜索关键词并刷新列表
 */
function clearSearch() {
  searchText.value = ''
  loadOrders()
}

/**
 * 开始日期变更事件处理
 */
function onStartDateChange(e: any) {
  startDate.value = e.detail.value
}

/**
 * 结束日期变更事件处理
 */
function onEndDateChange(e: any) {
  endDate.value = e.detail.value
}

/**
 * 应用日期筛选
 */
function applyDateFilter() {
  showDatePicker.value = false
  loadOrders()
}

/**
 * 重置高级筛选条件
 */
function resetAdvancedFilter() {
  filterCustomerName.value = ''
  filterOrderNo.value = ''
}

/**
 * 应用高级筛选条件
 */
function applyAdvancedFilter() {
  showAdvancedFilter.value = false
  loadOrders()
}

/**
 * 加载订单列表数据
 * 根据当前筛选条件组合查询参数
 */
function loadOrders() {
  const filters: OrderFilter = {}

  // 添加状态筛选
  if (currentStatus.value) {
    filters.status = currentStatus.value
  }

  // 添加搜索关键词（匹配订单号或客户名称）
  if (searchText.value) {
    filters.orderNo = searchText.value
    filters.customerName = searchText.value
  }

  // 添加高级筛选条件
  if (filterOrderNo.value) {
    filters.orderNo = filterOrderNo.value
  }

  if (filterCustomerName.value) {
    filters.customerName = filterCustomerName.value
  }

  // 添加日期范围筛选
  if (startDate.value) {
    filters.startDate = startDate.value
  }

  if (endDate.value) {
    filters.endDate = endDate.value
  }

  orderStore.fetchOrderList(filters, 1, 10)
}

/**
 * 跳转到订单详情页
 * @param id 订单ID
 */
function navigateToDetail(id: string) {
  console.log('[OrderList] navigateToDetail id:', id)
  router.push(`/subOrder/order-detail/index?id=${id}`)
}
</script>

<template>
  <view class="page-wraper">
    <!-- 搜索栏：使用wd-search组件实现搜索功能 -->
    <wd-search
      v-model="searchText" placeholder="搜索订单号或客户名称" cancel-txt="搜索" :show-cancel="true" variant="filled"
      @search="handleSearch" @cancel="handleSearch" @clear="clearSearch"
    />

    <!-- 状态标签页：使用wd-tabs组件实现状态筛选 -->
    <wd-tabs v-model="currentTabName" @change="handleTabChange">
      <wd-tab v-for="tab in statusTabs" :key="tab.value" :name="tab.name" :title="tab.name" />
    </wd-tabs>

    <!-- 筛选操作按钮区域 -->
    <view class="filter-actions">
      <!-- 日期筛选按钮 -->
      <view class="filter-btn" @click="showDatePicker = true">
        <text class="btn-icon">
          📅
        </text>
        <text class="btn-text">
          {{ dateRangeText }}
        </text>
      </view>
      <!-- 高级筛选按钮 -->
      <view class="filter-btn" @click="showAdvancedFilter = true">
        <text class="btn-icon">
          ⚙️
        </text>
        <text class="btn-text">
          高级筛选
        </text>
      </view>
    </view>

    <!-- 订单列表 -->
    <view class="order-list">
      <!-- 订单卡片，点击跳转详情 -->
      <view
        v-for="order in orderStore.orderList" :key="order.id" class="order-card"
        @click="navigateToDetail(order.id)"
      >
        <!-- 订单头部：订单号和状态标签 -->
        <view class="order-header">
          <view class="order-no">
            {{ order.orderNo }}
          </view>
          <view class="order-status" :class="order.status">
            {{ order.statusName }}
          </view>
        </view>

        <!-- 客户信息和下单时间 -->
        <view class="order-info">
          <text class="customer-name">
            {{ order.customerName }}
          </text>
          <text class="order-date">
            下单时间：{{ order.createTime }}
          </text>
        </view>

        <!-- 订单元数据：明细数、总重量、金额 -->
        <view class="order-meta">
          <view class="meta-item">
            <text class="meta-label">
              明细数
            </text>
            <text class="meta-value">
              {{ order.itemCount }} 项
            </text>
          </view>
          <view class="meta-item">
            <text class="meta-label">
              总重量
            </text>
            <text class="meta-value">
              {{ formatAmount(order.totalWeight) }} 吨
            </text>
          </view>
          <view class="meta-item">
            <text class="meta-label">
              金额
            </text>
            <text class="meta-value amount">
              ¥{{ formatAmount(order.totalAmount) }}
            </text>
          </view>
        </view>

        <!-- 预计交期信息 -->
        <view class="delivery-info">
          <text class="delivery-label">
            预计交期：{{ order.plannedDeliveryDate }}
          </text>
        </view>

        <!-- 进度条：生产进度和物流进度 -->
        <view class="progress-section">
          <view class="progress-item">
            <text class="progress-label">
              生产进度
            </text>
            <view class="progress-bar">
              <view
                class="progress-fill" :style="{ width: `${getAvgProductionProgress(order)}%` }"
                :class="getProgressClass(getAvgProductionProgress(order))"
              />
            </view>
            <text class="progress-value">
              {{ getAvgProductionProgress(order) }}%
            </text>
          </view>
          <view class="progress-item">
            <text class="progress-label">
              物流进度
            </text>
            <view class="progress-bar">
              <view
                class="progress-fill logistics" :style="{ width: `${getAvgLogisticsProgress(order)}%` }"
                :class="getProgressClass(getAvgLogisticsProgress(order))"
              />
            </view>
            <text class="progress-value">
              {{ getAvgLogisticsProgress(order) }}%
            </text>
          </view>
        </view>
      </view>

      <!-- 加载中提示 -->
      <view v-if="orderStore.loading" class="loading-more">
        <text>加载中...</text>
      </view>

      <!-- 没有更多数据提示 -->
      <view v-if="!orderStore.loading && !orderStore.hasMore && orderStore.orderList.length > 0" class="no-more">
        <text>没有更多订单了</text>
      </view>

      <!-- 空状态提示 -->
      <view v-if="!orderStore.loading && orderStore.orderList.length === 0" class="empty-state">
        <text class="empty-icon">
          📦
        </text>
        <text class="empty-text">
          暂无订单数据
        </text>
        <text class="empty-hint">
          尝试调整筛选条件
        </text>
      </view>
    </view>

    <!-- 日期选择弹窗 -->
    <view v-if="showDatePicker" class="date-picker-mask" @click="showDatePicker = false">
      <view class="date-picker-content" @click.stop>
        <view class="picker-header">
          <text class="picker-title">
            选择日期范围
          </text>
          <text class="picker-close" @click="showDatePicker = false">
            ✕
          </text>
        </view>
        <view class="picker-body">
          <!-- 开始日期选择器 -->
          <view class="date-item">
            <text class="date-label">
              开始日期
            </text>
            <picker mode="date" :value="startDate" @change="onStartDateChange">
              <view class="date-value">
                {{ startDate || '请选择' }}
              </view>
            </picker>
          </view>
          <!-- 结束日期选择器 -->
          <view class="date-item">
            <text class="date-label">
              结束日期
            </text>
            <picker mode="date" :value="endDate" @change="onEndDateChange">
              <view class="date-value">
                {{ endDate || '请选择' }}
              </view>
            </picker>
          </view>
        </view>
        <view class="picker-footer">
          <view class="picker-btn cancel" @click="showDatePicker = false">
            取消
          </view>
          <view class="picker-btn confirm" @click="applyDateFilter">
            确认
          </view>
        </view>
      </view>
    </view>

    <!-- 高级筛选弹窗 -->
    <view v-if="showAdvancedFilter" class="filter-mask" @click="showAdvancedFilter = false">
      <view class="filter-content" @click.stop>
        <view class="filter-header">
          <text class="filter-title">
            高级筛选
          </text>
          <text class="filter-close" @click="showAdvancedFilter = false">
            ✕
          </text>
        </view>
        <view class="filter-body">
          <!-- 客户名称筛选 -->
          <view class="filter-item">
            <text class="filter-label">
              客户名称
            </text>
            <input v-model="filterCustomerName" class="filter-input" placeholder="请输入客户名称">
          </view>
          <!-- 订单号筛选 -->
          <view class="filter-item">
            <text class="filter-label">
              订单号
            </text>
            <input v-model="filterOrderNo" class="filter-input" placeholder="请输入订单号">
          </view>
        </view>
        <view class="filter-footer">
          <view class="filter-btn reset" @click="resetAdvancedFilter">
            重置
          </view>
          <view class="filter-btn apply" @click="applyAdvancedFilter">
            应用
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.page-wraper {
  min-height: 100vh;
  background: #f5f7fa;
}

.filter-actions {
  background: #fff;
  display: flex;
  gap: 15px;
  padding: 15px;
  border-bottom: 1px solid #f3f4f6;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 8px 15px;
  background: #f9fafb;
  border-radius: 8px;
}

.btn-icon {
  font-size: 14px;
}

.btn-text {
  font-size: 13px;
  color: #374151;
}

.order-list {
  padding: 15px;
}

.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 15px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.order-no {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.order-status {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 4px;

  &.pending {
    background: #fef3c7;
    color: #d97706;
  }

  &.planned {
    background: #dbeafe;
    color: #2563eb;
  }

  &.producing {
    background: #e0e7ff;
    color: #6366f1;
  }

  &.completed {
    background: #d1fae5;
    color: #059669;
  }

  &.delivered {
    background: #f3e8ff;
    color: #8b5cf6;
  }

  &.finished {
    background: #ecfdf5;
    color: #10b981;
  }
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}

.customer-name {
  font-size: 14px;
  color: #374151;
}

.order-date {
  font-size: 12px;
  color: #9ca3af;
}

.order-meta {
  display: flex;
  justify-content: space-around;
  padding: 12px 0;
  border-top: 1px solid #f3f4f6;
  border-bottom: 1px solid #f3f4f6;
}

.meta-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.meta-label {
  font-size: 12px;
  color: #9ca3af;
}

.meta-value {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;

  &.amount {
    color: #4f46e5;
  }
}

.delivery-info {
  padding: 10px 0;
}

.delivery-label {
  font-size: 12px;
  color: #6b7280;
}

.progress-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.progress-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-label {
  font-size: 12px;
  color: #6b7280;
  width: 60px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 3px;
  background: #4f46e5;

  &.logistics {
    background: #10b981;
  }

  &.complete {
    background: #10b981;
  }

  &.half {
    background: #f59e0b;
  }

  &.start {
    background: #ef4444;
  }
}

.progress-value {
  font-size: 12px;
  color: #374151;
  width: 40px;
  text-align: right;
}

.loading-more,
.no-more {
  text-align: center;
  padding: 20px;
  font-size: 14px;
  color: #9ca3af;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.empty-text {
  font-size: 16px;
  color: #374151;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 13px;
  color: #9ca3af;
}

.date-picker-mask,
.filter-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 100;
}

.date-picker-content,
.filter-content {
  width: 100%;
  background: #fff;
  border-radius: 20px 20px 0 0;
  padding-bottom: env(safe-area-inset-bottom);
}

.picker-header,
.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f3f4f6;
}

.picker-title,
.filter-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.picker-close,
.filter-close {
  font-size: 20px;
  color: #9ca3af;
}

.picker-body,
.filter-body {
  padding: 20px;
}

.date-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #f3f4f6;
}

.date-label {
  font-size: 15px;
  color: #374151;
}

.date-value {
  font-size: 15px;
  color: #4f46e5;
}

.filter-item {
  margin-bottom: 15px;
}

.filter-label {
  font-size: 14px;
  color: #374151;
  margin-bottom: 8px;
  display: block;
}

.filter-input {
  width: 100%;
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
  font-size: 15px;
}

.picker-footer,
.filter-footer {
  display: flex;
  padding: 15px;
  gap: 15px;
}

.picker-btn,
.filter-btn {
  flex: 1;
  padding: 15px;
  text-align: center;
  border-radius: 10px;
  font-size: 16px;

  &.cancel,
  &.reset {
    background: #f3f4f6;
    color: #6b7280;
  }

  &.confirm,
  &.apply {
    background: #4f46e5;
    color: #fff;
  }
}
</style>
