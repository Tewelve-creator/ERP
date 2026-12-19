import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** BI 报表中心（任务 16 换真实页面，P1 深度） */
export const biRoutes: RouteRecordRaw[] = [
  {
    path: '/bi/dashboard',
    name: 'bi-dashboard',
    component: Placeholder,
    meta: { title: '仪表盘示例', menuKey: 'bi' },
  },
  {
    path: '/bi/self-analysis',
    name: 'bi-self-analysis',
    component: Placeholder,
    meta: { title: '自助分析 · 占位', menuKey: 'bi' },
  },
]
