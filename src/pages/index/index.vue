<script setup lang="ts">
/**
 * 订单仪表盘页面
 * 展示订单统计数据概览、各状态订单数量、交付指标等信息
 * 提供快捷跳转到订单列表的功能
 */
import { useRouter } from '@wot-ui/router'
import { computed, onMounted, ref } from 'vue'
import { useGlobalDialog } from '@/composables/useGlobalDialog'
import { useOrderStore } from '@/store/orderStore'

// 页面配置
definePage({
  name: 'index',
  style: {
    navigationBarTitleText: '订单仪表盘',
  },
})

// 路由和状态管理
const router = useRouter()
const orderStore = useOrderStore()
const { confirm: showConfirm } = useGlobalDialog()

// 页面状态
const currentCustomer = ref('XXX有限公司') // 当前登录客户名称
const currentDate = ref('') // 当前日期显示文本

// 从store获取统计数据和加载状态
const statistics = computed(() => orderStore.statistics)
const isLoading = computed(() => orderStore.loading)

// 状态卡片配置：图标、标签、数据键名、跳转状态、背景色
const statusCards = [
  { icon: '📋', label: '待排产', valueKey: 'pendingOrders', status: 'pending', bgColor: '#fef3c7' },
  { icon: '🔧', label: '生产中', valueKey: 'producingOrders', status: 'producing', bgColor: '#dbeafe' },
  { icon: '🚚', label: '已发货', valueKey: 'deliveredOrders', status: 'delivered', bgColor: '#d1fae5' },
  { icon: '✅', label: '已完结', valueKey: 'finishedOrders', status: 'finished', bgColor: '#f3e8ff' },
]

/**
 * 格式化数字显示（大数字转换为万、亿单位）
 * @param num 数值
 * @returns 格式化后的字符串（如：1.23万、2.5亿）
 */
function formatNumber(num: number): string {
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(2)}亿`
  }
  if (num >= 10000) {
    return `${(num / 10000).toFixed(2)}万`
  }
  return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

/**
 * 格式化重量显示（大重量转换为万吨单位）
 * @param weight 重量数值（吨）
 * @returns 格式化后的字符串（如：1.23万吨）
 */
function formatWeight(weight: number): string {
  if (weight >= 10000) {
    return `${(weight / 10000).toFixed(2)}万吨`
  }
  return `${weight.toFixed(2)}吨`
}

/**
 * 跳转到订单列表页
 * @param status 可选的状态参数，用于筛选特定状态的订单
 */
function navigateToOrderList(status?: string) {
  console.log('[Dashboard] navigateToOrderList status:', status)
  if (status) {
    // 带状态参数跳转，订单列表页会自动选中对应状态tab
    router.push(`/subOrder/order-list/index?status=${status}`)
  }
  else {
    // 不带参数跳转，显示全部订单
    router.push('/subOrder/order-list/index')
  }
}

/**
 * 处理退出登录
 * 弹出确认对话框，确认后清除本地存储并跳转到登录页
 */
function handleLogout() {
  showConfirm({
    title: '确认退出',
    msg: '确定要退出登录吗？',
    confirmButtonText: '确认退出',
    cancelButtonText: '取消',
    success() {
      // 清除本地存储的登录信息
      uni.removeStorageSync('token')
      uni.removeStorageSync('username')
      // 跳转到登录页并清空页面栈
      router.replaceAll({ name: 'login' })
    },
  })
}

/**
 * 初始化当前日期显示
 * 格式：2024年1月1日 星期一
 */
function initDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const day = now.getDate()
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  const weekDay = weekDays[now.getDay()]
  currentDate.value = `${year}年${month}月${day}日 星期${weekDay}`
}

// 页面加载时初始化日期并获取统计数据
onMounted(() => {
  console.log('[Dashboard] onMounted called')
  initDate()
  orderStore.fetchStatistics()
})
</script>

<template>
  <view class="page-wraper">
    <!-- 页面头部：欢迎信息、客户名称、退出按钮、当前日期 -->
    <view class="dashboard-header">
      <view class="header-info">
        <text class="welcome-text">
          欢迎回来
        </text>
        <text class="customer-name">
          {{ currentCustomer }}
        </text>
      </view>
      <view class="header-right">
        <!-- 退出登录按钮 -->
        <wd-button size="small" type="info" round custom-class="logout-btn" @click="handleLogout">
          退出登录
        </wd-button>
        <!-- 当前日期显示 -->
        <text class="header-date">
          {{ currentDate }}
        </text>
      </view>
    </view>

    <!-- 状态卡片网格：展示各状态订单数量，点击可跳转到对应状态的订单列表 -->
    <view class="stats-grid">
      <view
        v-for="card in statusCards"
        :key="card.status"
        class="stat-card"
        :style="{ backgroundColor: card.bgColor }"
        @click="navigateToOrderList(card.status)"
      >
        <!-- 状态图标 -->
        <view class="stat-icon">
          <text>{{ card.icon }}</text>
        </view>
        <!-- 状态数据：数量和标签 -->
        <view class="stat-content">
          <!-- 加载骨架屏 -->
          <wd-skeleton v-if="isLoading" :row="2" :row-width="['60px', '40px']" animate />
          <template v-else>
            <text class="stat-value">
              {{ statistics?.[card.valueKey as keyof typeof statistics] || 0 }}
            </text>
            <text class="stat-label">
              {{ card.label }}
            </text>
          </template>
        </view>
      </view>
    </view>

    <!-- 订单概览：使用wd-cell-group展示订单总数、总额、总重量 -->
    <wd-cell-group title="订单概览" border>
      <!-- 订单总数：点击跳转到全部订单列表 -->
      <wd-cell title="订单总数" :value="statistics?.totalOrders || 0" is-link @click="navigateToOrderList()" />
      <!-- 订单总额：大数字格式化显示 -->
      <wd-cell title="订单总额" :value="`¥${formatNumber(statistics?.totalAmount || 0)}`" />
      <!-- 总重量：大重量格式化显示 -->
      <wd-cell title="总重量" :value="formatWeight(statistics?.totalWeight || 0)" />
    </wd-cell-group>

    <!-- 交付指标：使用wd-cell-group配合wd-progress环形进度条展示 -->
    <wd-cell-group title="交付指标" border>
      <!-- 准时交付率：环形进度条显示百分比 -->
      <wd-cell title="准时交付率">
        <template #value>
          <wd-progress :percentage="statistics?.onTimeRate || 0" type="circle" color="#4f46e5" :size="50" />
        </template>
      </wd-cell>
      <!-- 平均生产周期：基于7天基准计算进度 -->
      <wd-cell title="平均生产周期">
        <template #value>
          <wd-progress :percentage="((statistics?.avgProductionDays || 0) / 7) * 100" type="circle" color="#10b981" :size="50" />
        </template>
      </wd-cell>
    </wd-cell-group>

    <!-- 快捷操作：使用wd-cell-group提供快速入口 -->
    <wd-cell-group title="快捷操作" border>
      <!-- 订单列表入口：点击跳转到订单列表页 -->
      <wd-cell title="订单列表" is-link @click="navigateToOrderList()">
        <template #icon>
          <text class="action-icon">
            📋
          </text>
        </template>
      </wd-cell>
    </wd-cell-group>

    <!-- 页面加载骨架屏：数据加载时显示占位效果 -->
    <wd-skeleton v-if="isLoading" :row="5" :row-width="['100%', '60%', '80%', '40%', '100%']" animate custom-class="page-skeleton" />
  </view>
</template>

<style lang="scss" scoped>
.page-wraper {
  min-height: 100vh;
  background: #fff;
  padding-bottom: 20px;
}

.dashboard-header {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  padding: 60px 30px 40px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.welcome-text {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.85);
}

.customer-name {
  font-size: 28px;
  font-weight: 600;
  color: #fff;
}

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.header-date {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  padding: 0 15px;
  margin-top: 30rpx;
  margin-bottom: 30rpx;
  background-color: #fff;
}

.stat-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
}

.action-icon {
  font-size: 20px;
  margin-right: 8px;
}

.logout-btn {
  color: rgba(255, 255, 255, 1);
  background: rgba(212, 209, 209, 0.15);
}

.page-skeleton {
  padding: 20px;
  background: #fff;
  margin: 15px;
  border-radius: 16px;
}
</style>
