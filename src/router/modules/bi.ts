import type { RouteRecordRaw } from 'vue-router'

/** BI 报表中心（P1 深度，任务 16 已换真实页面） */
export const biRoutes: RouteRecordRaw[] = [
  {
    path: '/bi/dashboard',
    name: 'bi-dashboard',
    component: () => import('@/views/bi/dashboard-sample.vue'),
    meta: { title: '仪表盘示例', menuKey: 'bi' },
  },
  {
    path: '/bi/self-analysis',
    name: 'bi-self-analysis',
    component: () => import('@/views/bi/self-analysis-placeholder.vue'),
    meta: { title: '自助分析 · 占位', menuKey: 'bi' },
  },
]
