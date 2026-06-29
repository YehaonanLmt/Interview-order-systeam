<script setup lang="ts">
/**
 * 订单详情页面
 * 展示订单基本信息、订单明细、生产进度、物流进度等内容
 * 支持展开/收起明细详情查看生产节点和物流节点
 */
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { useOrderStore } from '@/store/orderStore'

// 页面配置
definePage({
  name: 'order-detail',
  style: {
    navigationBarTitleText: '订单详情',
  },
})

// 状态管理
const orderStore = useOrderStore()
// 已展开的明细ID列表，用于控制明细详情的展开/收起状态
const expandedDetails = ref<string[]>([])

/**
 * 格式化金额显示
 * @param amount 金额数值
 * @returns 格式化后的金额字符串（如：12,345.67）
 */
function formatAmount(amount: number): string {
  return amount.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

/**
 * 切换明细展开/收起状态
 * @param detailId 明细项ID
 */
function toggleDetailExpand(detailId: string) {
  const index = expandedDetails.value.indexOf(detailId)
  if (index > -1) {
    // 已展开，则收起
    expandedDetails.value.splice(index, 1)
  }
  else {
    // 未展开，则展开
    expandedDetails.value.push(detailId)
  }
}

// 页面加载时获取订单详情数据
onLoad((options: any) => {
  const id = options?.id
  if (id) {
    orderStore.fetchOrderDetail(id)
  }
})
</script>

<template>
  <view class="page-wraper">
    <!-- 订单头部卡片：显示订单号、客户信息、订单状态 -->
    <view v-if="orderStore.currentOrder" class="detail-header pos-relative">
      <view class="header-top">
        <text class="order-no">
          {{ orderStore.currentOrder.orderNo }}
        </text>
      </view>

      <view class="header-info">
        <text class="customer-name">
          {{ orderStore.currentOrder.customerName }}
        </text>
        <text class="customer-code">
          {{ orderStore.currentOrder.customerCode }}
        </text>
      </view>

      <!-- 订单状态标签，根据不同状态显示不同颜色 -->
      <view class="order-status pos-absolute bottom-2 right-1" :class="orderStore.currentOrder.status">
        {{ orderStore.currentOrder.statusName }}
      </view>
    </view>

    <!-- 订单基本信息区块：下单时间、交期、金额、重量等 -->
    <view v-if="orderStore.currentOrder" class="info-section">
      <view class="section-header">
        <text class="section-title">
          订单信息
        </text>
      </view>
      <view class="info-card">
        <view class="info-row">
          <text class="info-label">
            下单时间
          </text>
          <text class="info-value">
            {{ orderStore.currentOrder.createTime }}
          </text>
        </view>
        <view class="info-row">
          <text class="info-label">
            预计交期
          </text>
          <text class="info-value">
            {{ orderStore.currentOrder.plannedDeliveryDate }}
          </text>
        </view>
        <view v-if="orderStore.currentOrder.actualDeliveryDate" class="info-row">
          <text class="info-label">
            实际交付
          </text>
          <text class="info-value">
            {{ orderStore.currentOrder.actualDeliveryDate }}
          </text>
        </view>
        <view class="info-row">
          <text class="info-label">
            订单总额
          </text>
          <text class="info-value amount">
            ¥{{ formatAmount(orderStore.currentOrder.totalAmount) }}
          </text>
        </view>
        <view class="info-row">
          <text class="info-label">
            总重量
          </text>
          <text class="info-value">
            {{ orderStore.currentOrder.totalWeight }} 吨
          </text>
        </view>
        <view class="info-row">
          <text class="info-label">
            明细数量
          </text>
          <text class="info-value">
            {{ orderStore.currentOrder.itemCount }} 项
          </text>
        </view>
      </view>
    </view>

    <!-- 订单明细列表区块：展示每个加工件的详细信息 -->
    <view v-if="orderStore.currentOrder" class="details-section">
      <view class="section-header">
        <text class="section-title">
          订单明细
        </text>
        <text class="section-count">
          共 {{ orderStore.currentOrder.itemCount }} 项
        </text>
      </view>
      <view class="details-list">
        <!-- 每个明细卡片，点击可展开/收起详细进度 -->
        <view
          v-for="detail in orderStore.currentOrder.details" :key="detail.id" class="detail-card"
          @click="toggleDetailExpand(detail.id)"
        >
          <!-- 产品名称和规格信息 -->
          <view class="detail-header">
            <view class="detail-info">
              <text class="product-name">
                {{ detail.productName }}
              </text>
              <text class="spec-info">
                {{ detail.spec.material }} × {{ detail.spec.width }} × {{ detail.spec.thickness }}
              </text>
            </view>
          </view>

          <!-- 明细基础信息：重量、数量、交期 -->
          <view class="detail-meta">
            <view class="meta-row">
              <text class="meta-label">
                重量
              </text>
              <text class="meta-value">
                {{ detail.spec.weight }} {{ detail.spec.unit }}
              </text>
            </view>
            <view class="meta-row">
              <text class="meta-label">
                数量
              </text>
              <text class="meta-value">
                {{ detail.spec.quantity }} 件
              </text>
            </view>
            <view class="meta-row">
              <text class="meta-label">
                交期
              </text>
              <text class="meta-value">
                {{ detail.plannedDeliveryDate }}
              </text>
            </view>
          </view>

          <!-- 进度条：生产进度和物流进度 -->
          <view class="detail-progress">
            <view class="progress-row">
              <view class="progress-header">
                <text class="progress-title">
                  生产进度
                </text>
                <text class="progress-percent">
                  {{ detail.productionProgress }}%
                </text>
              </view>
              <view class="progress-bar">
                <view class="progress-fill" :style="{ width: `${detail.productionProgress}%` }" />
              </view>
            </view>
            <view class="progress-row">
              <view class="progress-header">
                <text class="progress-title">
                  物流进度
                </text>
                <text class="progress-percent">
                  {{ detail.logisticsProgress }}%
                </text>
              </view>
              <view class="progress-bar">
                <view class="progress-fill logistics" :style="{ width: `${detail.logisticsProgress}%` }" />
              </view>
            </view>
          </view>

          <!-- 展开后的详细节点信息：生产节点和物流节点时间线 -->
          <view v-if="expandedDetails.includes(detail.id)" class="detail-stages">
            <!-- 生产节点时间线 -->
            <view class="stage-section">
              <view class="stage-title">
                生产节点
              </view>
              <view class="stage-timeline">
                <view
                  v-for="(node, index) in detail.productionNodes" :key="node.id" class="stage-item"
                  :class="{ completed: node.time }"
                >
                  <!-- 节点状态圆点：已完成显示勾选 -->
                  <view class="stage-dot">
                    <text v-if="node.time">
                      ✓
                    </text>
                  </view>
                  <view class="stage-content">
                    <text class="stage-name">
                      {{ node.stageName }}
                    </text>
                    <!-- 已完成节点显示时间、操作人、设备等信息 -->
                    <view v-if="node.time" class="stage-meta">
                      <text class="stage-time">
                        {{ node.time }}
                      </text>
                      <text v-if="node.operator" class="stage-operator">
                        操作：{{ node.operator }}
                      </text>
                      <text v-if="node.machine" class="stage-machine">
                        设备：{{ node.machine }}
                      </text>
                    </view>
                  </view>
                </view>
              </view>
            </view>

            <!-- 物流节点时间线 -->
            <view class="stage-section">
              <view class="stage-title">
                物流节点
              </view>
              <view class="stage-timeline">
                <view
                  v-for="(node, index) in detail.logisticsNodes" :key="node.id" class="stage-item"
                  :class="{ completed: node.time }"
                >
                  <view class="stage-dot">
                    <text v-if="node.time">
                      ✓
                    </text>
                  </view>
                  <view class="stage-content">
                    <text class="stage-name">
                      {{ node.stageName }}
                    </text>
                    <!-- 已完成节点显示时间、承运商、运单号、当前位置等信息 -->
                    <view v-if="node.time" class="stage-meta">
                      <text class="stage-time">
                        {{ node.time }}
                      </text>
                      <text v-if="node.carrier" class="stage-carrier">
                        {{ node.carrier }}
                      </text>
                      <text v-if="node.trackingNo" class="stage-tracking">
                        运单号：{{ node.trackingNo }}
                      </text>
                      <text v-if="node.location" class="stage-location">
                        当前位置：{{ node.location }}
                      </text>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>

          <!-- 明细备注信息 -->
          <view v-if="detail.remarks" class="detail-remarks">
            <text class="remark-icon">
              📝
            </text>
            <text class="remark-text">
              {{ detail.remarks }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <!-- 订单整体备注区块 -->
    <view v-if="orderStore.currentOrder && orderStore.currentOrder.remarks" class="remarks-section">
      <view class="section-header">
        <text class="section-title">
          订单备注
        </text>
      </view>
      <view class="remarks-card">
        <text class="remarks-text">
          {{ orderStore.currentOrder.remarks }}
        </text>
      </view>
    </view>

    <!-- 底部操作栏（暂未启用） -->
    <!-- <view class="action-bar">
      <view class="action-btn secondary">
        <text>联系客服</text>
      </view>
      <view class="action-btn primary">
        <text>重新下单</text>
      </view>
    </view> -->

    <!-- 加载状态指示器 -->
    <wd-loading v-if="orderStore.loading" type="circular" color="#4f46e5" size="32px" />
  </view>
</template>

<style lang="scss" scoped>
.page-wraper {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 100px;
}

.detail-header {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  width: 100%;
  padding: 0 20rpx;
  height: 220rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  box-sizing: border-box;
}

.header-top {
  // margin-bottom: 10px;
}

.order-no {
  font-size: 30rpx;
  font-weight: 700;
  color: #fff;
}

.order-status {
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 4px;
  font-weight: 500;
  backdrop-filter: blur(4px);

  &.pending {
    background: rgba(248, 228, 179, 0.35);
    color: #ecae43;
  }

  &.planned {
    background: rgba(149, 188, 250, 0.35);
    color: #7deef1;
  }

  &.producing {
    background: rgba(151, 153, 241, 0.35);
    color: #e287eb;
  }

  &.completed {
    background: rgba(157, 245, 215, 0.35);
    color: #31ecb1;
  }

  &.delivered {
    background: rgba(243, 191, 240, 0.35);
    color: #fca2e1;
  }

  &.finished {
    background: rgba(190, 250, 230, 0.35);
    color: #16da36;
  }
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.customer-name {
  font-size: 30rpx;
  color: #fff;
}

.customer-code {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.info-section,
.details-section,
.remarks-section {
  padding: 20px 15px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.section-count {
  font-size: 13px;
  color: #9ca3af;
}

.info-card {
  background: #fff;
  border-radius: 12px;
  padding: 15px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;

  &:last-child {
    border-bottom: none;
  }
}

.info-label {
  font-size: 14px;
  color: #6b7280;
}

.info-value {
  font-size: 14px;
  color: #1f2937;

  &.amount {
    font-size: 16px;
    font-weight: 600;
    color: #4f46e5;
  }
}

.details-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.detail-card {
  background: #fff;
  border-radius: 12px;
  padding: 15px;
  border: 1px solid #e5e7eb;
}

.detail-info {
  flex: 1;
}

.product-name {
  font-size: 26rpx;
  font-weight: 700;
  color: #ffffff;
  display: block;
  margin-bottom: 6px;
}

.spec-info {
  font-size: 24rpx;
  color: #ffffff;
}

.detail-expand {
  font-size: 12px;
  color: #9ca3af;
  transform: rotate(0deg);
  transition: transform 0.3s;

  &.expanded {
    transform: rotate(180deg);
  }
}

.detail-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}

.meta-row {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.meta-label {
  font-size: 12px;
  color: #9ca3af;
}

.meta-value {
  font-size: 14px;
  color: #374151;
}

.detail-progress {
  background: #f9fafb;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
}

.progress-row {
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.progress-title {
  font-size: 13px;
  color: #6b7280;
}

.progress-percent {
  font-size: 13px;
  font-weight: 600;
  color: #4f46e5;
}

.progress-bar {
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
}

.detail-stages {
  background: #f9fafb;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
}

.stage-section {
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
}

.stage-title {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 15px;
}

.stage-timeline {
  display: flex;
  flex-direction: column;
}

.stage-item {
  display: flex;
  gap: 12px;
  padding-bottom: 15px;

  &:last-child {
    padding-bottom: 0;
  }

  &.completed {
    .stage-dot {
      background: #4f46e5;
      color: #fff;
    }

    .stage-name {
      color: #1f2937;
    }
  }
}

.stage-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
}

.stage-content {
  flex: 1;
}

.stage-name {
  font-size: 14px;
  color: #9ca3af;
  display: block;
  margin-bottom: 5px;
}

.stage-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.stage-time,
.stage-operator,
.stage-machine,
.stage-carrier,
.stage-tracking,
.stage-location {
  font-size: 12px;
  color: #6b7280;
}

.detail-remarks {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding-top: 15px;
  border-top: 1px dashed #e5e7eb;
}

.remark-icon {
  font-size: 14px;
}

.remark-text {
  font-size: 13px;
  color: #f59e0b;
}

.remarks-card {
  background: #fff;
  border-radius: 12px;
  padding: 15px;
}

.remarks-text {
  font-size: 14px;
  color: #374151;
  line-height: 1.6;
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #fff;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
  padding-bottom: calc(15px + env(safe-area-inset-bottom));
}

.action-btn {
  flex: 1;
  padding: 15px;
  text-align: center;
  border-radius: 10px;
  font-size: 16px;

  &.secondary {
    background: #f3f4f6;
    color: #6b7280;
  }

  &.primary {
    background: #4f46e5;
    color: #fff;
  }
}
</style>
