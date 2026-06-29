/*
 * @Author: weisheng
 * @Date: 2025-04-17 16:21:36
 * @LastEditTime: 2025-06-15 22:48:04
 * @LastEditors: weisheng
 * @Description: Mock适配器配置 - 集成所有模块的mock数据
 * @FilePath: /wot-starter/src/api/mock/mockAdapter.ts
 * 记得注释
 */
import { uniappMockResponse, uniappRequestAdapter } from '@alova/adapter-uniapp'
import { createAlovaMockAdapter } from '@alova/mock'

import commonMocks from './modules/common'
// 导入所有mock模块
import orderMocks from './modules/order'

const canUseGroupLogger
  = typeof console !== 'undefined'
    && typeof console.groupCollapsed === 'function'
    && typeof console.groupEnd === 'function'

// 合并所有mock定义 - orderMocks放在前面以确保优先级
const allMocks = [
  orderMocks,
  commonMocks,
]

// 创建mock适配器
const mockAdapter = createAlovaMockAdapter(allMocks, {
  httpAdapter: uniappRequestAdapter,
  onMockResponse: uniappMockResponse,
  enable: true,
  delay: Math.random() * 400 + 200,
  mockRequestLogger: import.meta.env.MODE === 'development' && canUseGroupLogger,
  matchMode: 'pathname',
  baseURL: '/api',
})

export default mockAdapter
