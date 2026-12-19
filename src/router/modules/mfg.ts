import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 生产制造模块·离散（任务 16 换真实页面，P1 深度） */
export const mfgRoutes: RouteRecordRaw[] = [
  {
    path: '/mfg/bom',
    name: 'mfg-bom',
    component: Placeholder,
    meta: { title: 'BOM 维护', menuKey: 'mfg' },
  },
  {
    path: '/mfg/work-order',
    name: 'mfg-work-order-list',
    component: Placeholder,
    meta: { title: '生产工单', menuKey: 'mfg' },
  },
  {
    path: '/mfg/work-order/:id',
    name: 'mfg-work-order-detail',
    component: Placeholder,
    meta: { title: '工单详情', menuKey: 'mfg', hidden: true },
  },
  {
    path: '/mfg/schedule',
    name: 'mfg-schedule',
    component: Placeholder,
    meta: { title: '排产建议', menuKey: 'mfg' },
  },
]
