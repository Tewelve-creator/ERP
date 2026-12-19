import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 财务模块（任务 12 换真实页面） */
export const financeRoutes: RouteRecordRaw[] = [
  {
    path: '/finance/voucher',
    name: 'finance-voucher-list',
    component: Placeholder,
    meta: { title: '凭证管理', menuKey: 'finance' },
  },
  {
    path: '/finance/voucher/:id',
    name: 'finance-voucher-detail',
    component: Placeholder,
    meta: { title: '凭证详情', menuKey: 'finance', hidden: true },
  },
  {
    path: '/finance/ar-ap',
    name: 'finance-ar-ap',
    component: Placeholder,
    meta: { title: '应收应付', menuKey: 'finance' },
  },
  {
    path: '/finance/receipt/new',
    name: 'finance-receipt-new',
    component: Placeholder,
    meta: { title: '收款登记', menuKey: 'finance' },
  },
  {
    path: '/finance/aging',
    name: 'finance-aging',
    component: Placeholder,
    meta: { title: '账龄分析', menuKey: 'finance' },
  },
  {
    path: '/finance/closing',
    name: 'finance-closing',
    component: Placeholder,
    meta: { title: '期末结账', menuKey: 'finance' },
  },
  {
    path: '/finance/statements',
    name: 'finance-statements',
    component: Placeholder,
    meta: { title: '财务报表', menuKey: 'finance' },
  },
]
