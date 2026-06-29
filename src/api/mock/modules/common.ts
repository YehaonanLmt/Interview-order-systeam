/*
 * @Author: weisheng
 * @Date: 2023-05-20 10:00:00
 * @LastEditTime: 2025-06-27 10:00:00
 * @LastEditors: weisheng
 * @Description: 通用mock处理 - 只处理非特定路径的请求
 * @FilePath: /wot-starter/src/api/mock/modules/common.ts
 */
import { defineMock } from '@alova/mock'
import { generateMockData } from '../utils/generators'

export default defineMock({
  // 用户相关接口
  '[GET]/user/info': () => {
    return generateMockData.baseResponse({
      id: '1',
      name: '测试用户',
      avatar: '',
    })
  },

  // 登录接口
  '[POST]/user/login': ({ body }) => {
    const { username, password } = body || {}
    return generateMockData.baseResponse({
      token: 'mock-token-' + Date.now(),
      username: username || 'user',
    })
  },
})
