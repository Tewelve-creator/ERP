import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 主数据模块（任务 11 换真实页面，P0 全深度） */
export const mdmRoutes: RouteRecordRaw[] = [
  {
    path: '/mdm/material',
    name: 'mdm-material-list',
    component: Placeholder,
    meta: { title: '物料', menuKey: 'mdm' },
  },
  {
    path: '/mdm/material/:id',
    name: 'mdm-material-detail',
    component: Placeholder,
    meta: { title: '物料详情', menuKey: 'mdm', hidden: true },
  },
  {
    path: '/mdm/customer',
    name: 'mdm-customer-list',
    component: Placeholder,
    meta: { title: '客户', menuKey: 'mdm' },
  },
  {
    path: '/mdm/customer/:id',
    name: 'mdm-customer-detail',
    component: Placeholder,
    meta: { title: '客户详情', menuKey: 'mdm', hidden: true },
  },
  {
    path: '/mdm/supplier',
    name: 'mdm-supplier-list',
    component: Placeholder,
    meta: { title: '供应商', menuKey: 'mdm' },
  },
  {
    path: '/mdm/supplier/:id',
    name: 'mdm-supplier-detail',
    component: Placeholder,
    meta: { title: '供应商详情', menuKey: 'mdm', hidden: true },
  },
]
