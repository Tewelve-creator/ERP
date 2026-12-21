import type { RouteRecordRaw } from 'vue-router'

/** 主数据模块（P0 全深度；详情页以编码 code 作为路由参数） */
export const mdmRoutes: RouteRecordRaw[] = [
  {
    path: '/mdm/material',
    name: 'mdm-material-list',
    component: () => import('@/views/mdm/material-list.vue'),
    meta: { title: '物料', menuKey: 'mdm' },
  },
  {
    path: '/mdm/material/:id',
    name: 'mdm-material-detail',
    component: () => import('@/views/mdm/material-detail.vue'),
    meta: { title: '物料详情', menuKey: 'mdm', hidden: true },
  },
  {
    path: '/mdm/customer',
    name: 'mdm-customer-list',
    component: () => import('@/views/mdm/customer-list.vue'),
    meta: { title: '客户', menuKey: 'mdm' },
  },
  {
    path: '/mdm/customer/:id',
    name: 'mdm-customer-detail',
    component: () => import('@/views/mdm/customer-detail.vue'),
    meta: { title: '客户详情', menuKey: 'mdm', hidden: true },
  },
  {
    path: '/mdm/supplier',
    name: 'mdm-supplier-list',
    component: () => import('@/views/mdm/supplier-list.vue'),
    meta: { title: '供应商', menuKey: 'mdm' },
  },
  {
    path: '/mdm/supplier/:id',
    name: 'mdm-supplier-detail',
    component: () => import('@/views/mdm/supplier-detail.vue'),
    meta: { title: '供应商详情', menuKey: 'mdm', hidden: true },
  },
]
