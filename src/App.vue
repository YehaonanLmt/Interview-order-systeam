<script setup lang="ts">
import { useRouter } from '@wot-ui/router'

const router = useRouter()

onLaunch(() => {
  console.log('[App] onLaunch')
  const token = uni.getStorageSync('token')
  console.log('[App] token:', token)

  // 直接检查是否需要登录
  if (!token) {
    console.log('[App] no token, redirect to login')
    router.replaceAll({ name: 'login' })
  }
  else {
    console.log('[App] has token, redirect to dashboard')
    router.replaceAll({ name: 'index' })
  }
})
</script>

<style lang="scss">
@use '@wot-ui/ui/styles/theme/index.scss' as *;
.page-wraper {
  min-height: calc(100vh - var(--window-top));
  box-sizing: border-box;
  background: var(--wot-filled-content);
}
// .wot-theme-dark.page-wraper {
//   background: #222;
// }
</style>
