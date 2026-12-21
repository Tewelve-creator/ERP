import type { RouteRecordRaw } from 'vue-router'

/** 财务模块（P0 全深度；详情页以 id 作为路由参数，'new' = 手工新增空白草稿） */
export const financeRoutes: RouteRecordRaw[] = [
  {
    path: '/finance/voucher',
    name: 'finance-voucher-list',
    component: () => import('@/views/finance/voucher-list.vue'),
    meta: { title: '凭证管理', menuKey: 'finance' },
  },
  {
    path: '/finance/voucher/:id',
    name: 'finance-voucher-detail',
    component: () => import('@/views/finance/voucher-detail.vue'),
    meta: { title: '凭证详情', menuKey: 'finance', hidden: true },
  },
  {
    path: '/finance/ar-ap',
    name: 'finance-ar-ap',
    component: () => import('@/views/finance/ar-ap-list.vue'),
    meta: { title: '应收应付', menuKey: 'finance' },
  },
  {
    path: '/finance/receipt/new',
    name: 'finance-receipt-new',
    component: () => import('@/views/finance/receipt-form.vue'),
    meta: { title: '收款登记', menuKey: 'finance' },
  },
  {
    path: '/finance/aging',
    name: 'finance-aging',
    component: () => import('@/views/finance/aging.vue'),
    meta: { title: '账龄分析', menuKey: 'finance' },
  },
  {
    path: '/finance/closing',
    name: 'finance-closing',
    component: () => import('@/views/finance/closing-checklist.vue'),
    meta: { title: '期末结账', menuKey: 'finance' },
  },
  {
    path: '/finance/statements',
    name: 'finance-statements',
    component: () => import('@/views/finance/statements.vue'),
    meta: { title: '财务报表', menuKey: 'finance' },
  },
]
