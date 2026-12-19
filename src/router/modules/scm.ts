import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 供应链模块（任务 13 换真实页面）；菜单页 = po / inventory / stocktake / replenish */
export const scmRoutes: RouteRecordRaw[] = [
  {
    path: '/scm/po',
    name: 'scm-po-list',
    component: Placeholder,
    meta: { title: '采购订单', menuKey: 'scm' },
  },
  {
    path: '/scm/po/:id',
    name: 'scm-po-detail',
    component: Placeholder,
    meta: { title: '采购订单详情', menuKey: 'scm', hidden: true },
  },
  {
    path: '/scm/so/:id',
    name: 'scm-so-detail',
    component: Placeholder,
    meta: { title: '销售订单详情', menuKey: 'scm', hidden: true },
  },
  {
    path: '/scm/delivery/:id',
    name: 'scm-delivery-note',
    component: Placeholder,
    meta: { title: '发货单', menuKey: 'scm', hidden: true },
  },
  {
    path: '/scm/inventory',
    name: 'scm-inventory',
    component: Placeholder,
    meta: { title: '库存查询', menuKey: 'scm' },
  },
  {
    path: '/scm/stocktake',
    name: 'scm-stocktake',
    component: Placeholder,
    meta: { title: '盘点单', menuKey: 'scm' },
  },
  {
    path: '/scm/replenish',
    name: 'scm-replenish',
    component: Placeholder,
    meta: { title: '补货建议', menuKey: 'scm' },
  },
]
