<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from '@wot-ui/router'

definePage({
  name: 'login',
  style: {
    navigationBarTitleText: '登录',
  },
})

const router = useRouter()
const username = ref('')
const password = ref('')
const loading = ref(false)

function handleLogin() {
  if (!username.value.trim()) {
    uni.showToast({ title: '请输入用户名', icon: 'none' })
    return
  }
  if (!password.value.trim()) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return
  }

  loading.value = true

  setTimeout(() => {
    uni.setStorageSync('token', 'mock-token-' + Date.now())
    uni.setStorageSync('username', username.value)
    loading.value = false
    uni.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => {
      router.replaceAll({ name: 'index' })
    }, 1500)
  }, 500)
}
</script>

<template>
  <view class="login-page">
    <view class="login-header">
      <view class="logo">📦</view>
      <text class="title">订单管理系统</text>
      <text class="subtitle">加工行业B端客户订单查询</text>
    </view>

    <view class="login-form">
      <view class="form-item">
        <text class="form-icon">👤</text>
        <input 
          class="form-input" 
          v-model="username"
          placeholder="请输入用户名" 
          type="text"
        />
      </view>

      <view class="form-item">
        <text class="form-icon">🔑</text>
        <input 
          class="form-input" 
          v-model="password"
          placeholder="请输入密码" 
          type="password"
        />
      </view>

      <view class="form-actions">
        <view class="login-btn" :class="{ loading }" @click="handleLogin">
          <text v-if="!loading">登 录</text>
          <view v-else class="loading-dots">
            <text>●</text>
            <text>●</text>
            <text>●</text>
          </view>
        </view>
      </view>

      <view class="tips">
        <text>测试账号：任意用户名和密码均可登录</text>
      </view>
    </view>

    <view class="login-footer">
      <text>© 2024 加工行业订单管理系统</text>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  display: flex;
  flex-direction: column;
  padding: 40px 30px;
}

.login-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 60px;
  margin-bottom: 60px;
}

.logo {
  font-size: 64px;
  margin-bottom: 20px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 10px;
}

.subtitle {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.login-form {
  background: #fff;
  border-radius: 20px;
  padding: 30px;
}

.form-item {
  display: flex;
  align-items: center;
  background: #f9fafb;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 15px;
}

.form-icon {
  font-size: 18px;
  margin-right: 15px;
}

.form-input {
  flex: 1;
  font-size: 15px;
  background: transparent;
}

.form-actions {
  margin-top: 20px;
}

.login-btn {
  background: #4f46e5;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  text-align: center;
  padding: 18px;
  border-radius: 12px;

  &.loading {
    opacity: 0.7;
  }
}

.loading-dots {
  display: flex;
  justify-content: center;
  gap: 8px;

  text {
    animation: dot-bounce 1.4s infinite ease-in-out both;

    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
  }
}

@keyframes dot-bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

.tips {
  text-align: center;
  margin-top: 20px;

  text {
    font-size: 12px;
    color: #9ca3af;
  }
}

.login-footer {
  margin-top: auto;
  text-align: center;
  padding-bottom: 40px;

  text {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
  }
}
</style>