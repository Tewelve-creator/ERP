import type { RouteRecordRaw } from 'vue-router'

/** 生产制造模块·离散（P1 深度，任务 16 已换真实页面） */
export const mfgRoutes: RouteRecordRaw[] = [
  {
    path: '/mfg/bom',
    name: 'mfg-bom',
    component: () => import('@/views/mfg/bom-maintain.vue'),
    meta: { title: 'BOM 维护', menuKey: 'mfg' },
  },
  {
    path: '/mfg/work-order',
    name: 'mfg-work-order-list',
    component: () => import('@/views/mfg/wo-list.vue'),
    meta: { title: '生产工单', menuKey: 'mfg' },
  },
  {
    path: '/mfg/work-order/:id',
    name: 'mfg-work-order-detail',
    component: () => import('@/views/mfg/wo-detail.vue'),
    meta: { title: '工单详情', menuKey: 'mfg', hidden: true },
  },
  {
    path: '/mfg/schedule',
    name: 'mfg-schedule',
    component: () => import('@/views/mfg/schedule-suggest.vue'),
    meta: { title: '排产建议', menuKey: 'mfg' },
  },
]
