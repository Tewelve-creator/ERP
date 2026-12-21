import type { RouteRecordRaw } from 'vue-router'

/** CRM 模块（P1 深度，任务 16 已换真实页面；NG3 不做营销自动化） */
export const crmRoutes: RouteRecordRaw[] = [
  {
    path: '/crm/opportunity',
    name: 'crm-opportunity-board',
    component: () => import('@/views/crm/opportunity-board.vue'),
    meta: { title: '商机看板', menuKey: 'crm' },
  },
  {
    path: '/crm/lead',
    name: 'crm-lead-list',
    component: () => import('@/views/crm/lead-list.vue'),
    meta: { title: '线索管理', menuKey: 'crm' },
  },
  {
    path: '/crm/quote/:id',
    name: 'crm-quote-detail',
    component: () => import('@/views/crm/quote-detail.vue'),
    meta: { title: '报价单', menuKey: 'crm', hidden: true },
  },
]
