---
title: 技术栈指南
---

# 技术栈指南

本文档详细介绍 Wot Starter 的技术栈、架构设计和开发实践，帮助开发者快速理解项目结构和使用方式。

## 一、项目概览

**Wot Starter** 是一个基于 vitesse-uni-app 深度整合 Wot UI V2 组件库的快速启动模板，用于创建类型安全、高性能的跨端应用（H5、小程序、App）。

## 二、核心技术栈

### 2.1 基础框架

| 技术 | 版本 | 说明 |
|------|------|------|
| **Vue** | 3.4.x | 渐进式 JavaScript 框架，使用 Composition API |
| **TypeScript** | 5.5.x | 类型安全的 JavaScript，提升代码质量和开发体验 |
| **Vite** | 5.2.x | 下一代前端构建工具，提供极速热更新 |
| **uni-app** | 3.0.0 | 跨端开发框架，一套代码多端运行 |
| **pnpm** | 9.9.0 | 高效的包管理器，节省磁盘空间 |

### 2.2 UI 组件与样式

| 技术 | 版本 | 说明 |
|------|------|------|
| **Wot UI V2** | 2.1.0 | 轻量、美观、AI 友好的 uni-app 组件库 |
| **UnoCSS** | 66.0.0 | 高性能原子化 CSS 引擎 |
| **@wot-ui/unocss-preset** | 0.0.1-beta.4 | Wot UI 的 UnoCSS 预设 |

### 2.3 状态管理与路由

| 技术 | 版本 | 说明 |
|------|------|------|
| **Pinia** | 2.3.x | Vue 官方状态管理库 |
| **@wot-ui/router** | 1.1.x | 轻量级 uni-app 路由库，支持导航守卫 |

### 2.4 网络请求

| 技术 | 版本 | 说明 |
|------|------|------|
| **Alova** | 3.5.x | 极致高效的请求工具集，支持类型安全 |
| **@alova/adapter-uniapp** | 2.0.x | Alova 的 uni-app 适配器 |

### 2.5 图表库

| 技术 | 版本 | 说明 |
|------|------|------|
| **uni-echarts** | 2.2.x | uni-app 的 ECharts 组件 |
| **ECharts** | 6.0.x | 强大的数据可视化图表库 |

### 2.6 开发工具

| 技术 | 说明 |
|------|------|
| **ESLint** | 代码质量检查，统一代码风格 |
| **husky** | Git 钩子管理，确保提交规范 |
| **commitlint** | Commit 规范检查，强制执行提交格式 |
| **standard-version** | 版本自动管理，自动生成 Changelog |

## 三、项目架构

### 3.1 目录结构

```
src/
├── api/                    # API 请求层
│   ├── core/               # Alova 实例、拦截器、处理器
│   │   ├── instance.ts     # Alova 实例配置
│   │   ├── handlers.ts     # 响应处理和错误处理
│   │   └── middleware.ts   # 请求中间件
│   ├── mock/               # Mock 数据服务
│   │   ├── modules/        # Mock 数据模块
│   │   └── utils/          # Mock 工具函数
│   ├── apiDefinitions.ts   # API 接口定义
│   ├── createApis.ts       # API 自动生成代码
│   └── index.ts            # API 导出入口
├── components/             # 全局组件
│   ├── GlobalToast.vue     # 全局 Toast 组件
│   ├── GlobalDialog.vue    # 全局 Dialog 组件
│   └── GlobalLoading.vue   # 全局 Loading 组件
├── composables/            # 组合式函数
│   ├── types/              # 类型定义
│   ├── useTheme.ts         # 主题切换
│   ├── useTabbar.ts        # Tabbar 管理
│   └── useGlobalToast.ts   # Toast 工具函数
├── layouts/                # 布局组件
│   ├── default.vue         # 默认布局
│   └── tabbar.vue          # Tabbar 布局
├── pages/                  # 主页面（首页、关于页）
├── router/                 # 路由配置
│   └── index.ts            # 路由实例和导航守卫
├── store/                  # Pinia 状态管理
│   ├── themeStore.ts       # 主题状态
│   └── persist.ts          # 持久化插件
├── subPages/               # 子包页面（演示页面）
├── subEcharts/             # ECharts 分包
├── subAsyncEcharts/        # 异步 ECharts 分包
├── utils/                  # 工具函数
├── App.vue                 # 根组件
└── main.ts                 # 应用入口
```

### 3.2 核心模块说明

#### 3.2.1 API 请求层

项目使用 Alova 作为网络请求工具，通过 `apiDefinitions.ts` 定义接口，`createApis.ts` 自动生成类型安全的 API 函数。

**API 定义示例** (`apiDefinitions.ts`)：

API 定义由 Alova 插件自动生成，格式如下：

```typescript
export default {
  'pet.updatePet': ['PUT', '/pet'],
  'pet.addPet': ['POST', '/pet'],
  'pet.getPetById': ['GET', '/pet/{petId}'],
  'user.createUser': ['POST', '/user'],
  'user.getUserByName': ['GET', '/user/{username}'],
  'store.getInventory': ['GET', '/store/inventory'],
};
```

**API 使用示例**：

```typescript
import { Apis } from '@/api'

// 获取宠物列表
const { data: pets, loading } = useRequest(Apis.pet.findPetsByStatus, { params: { status: 'available' } })

// 获取单个宠物（使用 pathParams）
const { data: pet } = useRequest(Apis.pet.getPetById, { pathParams: { petId: 1 } })

// 创建宠物（使用 data）
const { send: addPet } = useRequest(Apis.pet.addPet, { immediate: false })
addPet({ data: { name: 'Fido', status: 'available' } })

// 获取库存
const { data: inventory } = useRequest(Apis.store.getInventory)
```

#### 3.2.2 状态管理

使用 Pinia 进行状态管理，支持持久化存储。

**Store 定义示例** (`store/themeStore.ts`)：

```typescript
import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    theme: 'light',
    themeVars: {
      primaryColor: '#4f46e5',
    },
  }),
  getters: {
    isDark: state => state.theme === 'dark',
  },
  actions: {
    setTheme(theme: 'light' | 'dark') {
      this.theme = theme
    },
  },
})
```

**Store 使用示例**：

```typescript
const themeStore = useThemeStore()

// 获取状态
console.log(themeStore.isDark)

// 修改状态
themeStore.setTheme('dark')
```

#### 3.2.3 路由管理

使用 `@wot-ui/router` 管理路由，支持导航守卫。

**路由配置** (`router/index.ts`)：

```typescript
const router = createRouter({
  routes: generateRoutes(),
})

// 全局前置守卫
router.beforeEach((to, from, next) => {
  // 权限验证逻辑
  if (to.meta.requiresAuth && !isLoggedIn) {
    next('/login')
  } else {
    next()
  }
})

// 全局后置守卫
router.afterEach((to, from) => {
  // 页面切换后的逻辑
})
```

**路由使用示例**：

```typescript
import { useRouter, useRoute } from '@wot-ui/router'

const router = useRouter()
const route = useRoute()

// 字符串路径跳转
router.push('/pages/user/index')

// 对象路径跳转
router.push({ path: '/pages/user/index', query: { id: 1 } })

// 获取路由参数
const userId = route.params.id
const search = route.query.q
```

#### 3.2.4 组件库

使用 Wot UI V2 组件库，支持按需引入和自动导入。

**组件使用示例**：

```vue
<template>
  <wd-button type="primary" @click="handleClick">
    按钮
  </wd-button>
  <wd-input v-model="value" placeholder="请输入内容" />
  <wd-card title="卡片标题">
    卡片内容
  </wd-card>
</template>

<script setup lang="ts">
const value = ref('')
const handleClick = () => {
  useGlobalToast().show('按钮被点击')
}
</script>
```

#### 3.2.5 样式系统

使用 UnoCSS 原子化 CSS，结合 Wot UI 预设。

**样式使用示例**：

```vue
<template>
  <!-- 使用 UnoCSS 原子类 -->
  <view class="flex items-center justify-between p-4">
    <text class="text-lg font-bold text-primary">标题</text>
    <text class="text-sm text-gray-500">副标题</text>
  </view>

  <!-- 使用 Wot UI 预设类 -->
  <view class="wot-bg-primary wot-text-white wot-p-4">
    主色调背景
  </view>
</template>
```

## 四、开发规范

### 4.1 代码风格

- 使用 TypeScript，严格模式
- 使用 ESLint 检查代码质量
- 使用 `git-cz` 规范化提交信息

### 4.2 文件命名

- 组件文件：PascalCase，如 `GlobalToast.vue`
- 工具函数：camelCase，如 `formatDate.ts`
- Store 文件：后缀 `Store.ts`，如 `themeStore.ts`

### 4.3 组件规范

- 优先使用 Wot UI 组件
- 自定义组件放在 `src/components` 目录
- 页面组件使用 `<script setup>` 语法

### 4.4 API 规范

- API 定义放在 `api/apiDefinitions.ts`
- 使用 Alova 的 `useRequest`、`usePagination` 等组合式函数
- 统一的错误处理在 `api/core/handlers.ts`

## 五、常用开发命令

### 5.1 开发模式

```bash
# H5 开发
pnpm dev

# 微信小程序开发
pnpm dev:mp-weixin

# App 开发
pnpm dev:app

# 指定环境变量
pnpm dev:h5:staging
```

### 5.2 构建命令

```bash
# H5 构建
pnpm build

# 微信小程序构建
pnpm build:mp-weixin

# App 构建
pnpm build:app

# 生产环境构建
pnpm build:h5:production
```

### 5.3 代码检查

```bash
# ESLint 检查
pnpm lint

# ESLint 自动修复
pnpm lint:fix

# TypeScript 类型检查
pnpm type-check
```

### 5.4 其他命令

```bash
# 生成 API 代码
pnpm alova-gen

# 规范化提交
pnpm commit

# 更新版本号和 Changelog
pnpm release-major
pnpm release-minor
pnpm release-patch
```

## 六、配置文件说明

| 文件 | 说明 |
|------|------|
| `vite.config.ts` | Vite 配置，集成 uni-app 插件、UnoCSS、AutoImport |
| `uno.config.ts` | UnoCSS 配置，包含 Wot UI 和图标预设 |
| `pages.config.ts` | 页面路由配置（自动生成） |
| `alova.config.ts` | Alova API 配置 |
| `.env.development` | 开发环境变量 |
| `.env.staging` | 测试环境变量 |
| `.env.production` | 生产环境变量 |

## 七、环境变量

项目支持多环境配置，通过 `--mode` 参数切换：

```bash
# 开发环境
pnpm dev:h5:development

# 测试环境
pnpm dev:h5:staging

# 生产环境
pnpm dev:h5:production
```

环境变量在 `api/core/instance.ts` 中使用：

```typescript
baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.example.com',
```

## 八、跨端适配

### 8.1 条件编译

使用 uni-app 的条件编译语法适配不同平台：

```typescript
// #ifdef MP-WEIXIN
// 微信小程序特有代码
// #endif

// #ifdef H5
// H5 特有代码
// #endif

// #ifndef MP-ALIPAY
// 非支付宝小程序代码
// #endif
```

### 8.2 分包加载

项目使用分包加载优化首屏性能：

- `src/subPages` - 演示页面分包
- `src/subEcharts` - ECharts 图表分包
- `src/subAsyncEcharts` - 异步 ECharts 分包

## 九、性能优化

### 9.1 Bundle Optimizer

使用 `@uni-ku/bundle-optimizer` 优化小程序包体积：

```typescript
// vite.config.ts
Optimization({
  enable: isMpWeixin,
  logger: false,
})
```

### 9.2 按需引入

- 组件自动按需引入（`@uni-helper/vite-plugin-uni-components`）
- API 按需引入（`unplugin-auto-import`）

### 9.3 分包策略

通过 `pages.config.ts` 配置分包，减少主包体积。

## 十、最佳实践

### 10.1 页面开发流程

1. 在 `src/pages` 或 `src/subPages` 创建页面目录
2. 创建 `index.vue` 文件，使用 `<script setup>` 语法
3. 在页面中使用 Wot UI 组件和 UnoCSS 样式
4. 通过 `useRequest` 发起 API 请求
5. 通过 Pinia 管理状态

### 10.2 组件开发流程

1. 在 `src/components` 创建组件文件
2. 使用 PascalCase 命名
3. 导出组件供其他页面使用
4. 组件自动注册，无需手动引入

### 10.3 API 开发流程

1. 在 `api/apiDefinitions.ts` 定义接口
2. 运行 `pnpm alova-gen` 生成 API 代码
3. 在页面或组件中使用 `useRequest` 调用 API

---

## 参考链接

- [Wot UI V2 文档](https://wot-ui.cn/)
- [Alova 文档](https://alova.js.org/)
- [Pinia 文档](https://pinia.vuejs.org/)
- [UnoCSS 文档](https://unocss.dev/)
- [uni-app 文档](https://uniapp.dcloud.net.cn/)
