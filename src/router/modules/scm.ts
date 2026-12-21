import type { RouteRecordRaw } from 'vue-router'

/** 供应链模块（P0 全深度；任务 13 已换真实页面）；菜单页 = po / inventory / stocktake / replenish */
export const scmRoutes: RouteRecordRaw[] = [
  {
    path: '/scm/po',
    name: 'scm-po-list',
    component: () => import('@/views/scm/po-list.vue'),
    meta: { title: '采购订单', menuKey: 'scm' },
  },
  {
    path: '/scm/po/:id',
    name: 'scm-po-detail',
    component: () => import('@/views/scm/po-detail.vue'),
    meta: { title: '采购订单详情', menuKey: 'scm', hidden: true },
  },
  {
    path: '/scm/so/:id',
    name: 'scm-so-detail',
    component: () => import('@/views/scm/so-detail.vue'),
    meta: { title: '销售订单详情', menuKey: 'scm', hidden: true },
  },
  {
    path: '/scm/delivery/:id',
    name: 'scm-delivery-note',
    component: () => import('@/views/scm/delivery-note.vue'),
    meta: { title: '发货单', menuKey: 'scm', hidden: true },
  },
  {
    path: '/scm/inventory',
    name: 'scm-inventory',
    component: () => import('@/views/scm/inventory.vue'),
    meta: { title: '库存查询', menuKey: 'scm' },
  },
  {
    path: '/scm/stocktake',
    name: 'scm-stocktake',
    component: () => import('@/views/scm/stocktake-note.vue'),
    meta: { title: '盘点单', menuKey: 'scm' },
  },
  {
    path: '/scm/replenish',
    name: 'scm-replenish',
    component: () => import('@/views/scm/replenish-suggest.vue'),
    meta: { title: '补货建议', menuKey: 'scm' },
  },
]
