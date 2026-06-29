/*
 * @Author: weisheng
 * @Date: 2025-04-17 15:58:11
 * @LastEditTime: 2025-06-15 21:47:22
 * @LastEditors: weisheng
 * @Description: Alova response and error handlers
 * @FilePath: /wot-starter/src/api/core/handlers.ts
 */

// Custom error class for API errors
export class ApiError extends Error {
  code: number
  data?: any

  constructor(message: string, code: number, data?: any) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.data = data
  }
}

// Define a type for the expected API response structure
interface ApiResponse {
  code: number
  msg?: string
  data?: any
  success?: boolean
  total?: number
  more?: boolean
}

export async function handleAlovaResponse(
  response: any,
) {
  console.log('[handleAlovaResponse] response:', response)

  if (!response) {
    console.log('[handleAlovaResponse] response is null/undefined, returning empty object')
    return { code: 200, data: {} }
  }

  // 如果已经是标准格式，直接返回
  if (response.code !== undefined) {
    return response
  }

  // 如果是带statusCode的格式
  if (response.statusCode !== undefined) {
    if (response.statusCode >= 400) {
      throw new ApiError(`Request failed with status: ${response.statusCode}`, response.statusCode, response.data)
    }
    return response.data || response
  }

  // 其他格式直接返回
  return response
}

export function handleAlovaError(error: any, method: Method) {
  console.error('[Alova Error]', error)
  console.error('[Alova Error Method]', method?.url || 'unknown')

  let errorMessage = '请求失败'

  if (error instanceof ApiError) {
    errorMessage = error.message || '请求失败'
  }
  else if (error?.name === 'NetworkError') {
    errorMessage = '网络错误，请检查您的网络连接'
  }
  else if (error?.name === 'TimeoutError') {
    errorMessage = '请求超时，请重试'
  }
  else if (error?.message) {
    errorMessage = error.message
  }

  console.error('[Alova Error Message]', errorMessage)

  throw error
}
