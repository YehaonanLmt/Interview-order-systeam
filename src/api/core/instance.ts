import { createAlova } from 'alova'
import vueHook from 'alova/vue'
import mockAdapter from '../mock/mockAdapter'
import { handleAlovaError, handleAlovaResponse } from './handlers'

export const alovaInstance = createAlova({
  baseURL: '/api',
  requestAdapter: mockAdapter,
  statesHook: vueHook,
  beforeRequest: (method) => {
    if (['POST', 'PUT', 'PATCH'].includes(method.type)) {
      method.config.headers['Content-Type'] = 'application/json'
    }

    if (method.type === 'GET' && method.config.params) {
      method.config.params._t = Date.now()
    }

    console.log(`[Alova Request] ${method.type} ${method.url}`, method.config.params)
  },

  responded: {
    onSuccess: handleAlovaResponse,
    onError: handleAlovaError,
  },

  timeout: 30000,
  cacheFor: null,
})

export default alovaInstance
