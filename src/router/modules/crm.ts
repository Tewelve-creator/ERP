import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** CRM 模块（任务 16 换真实页面，P1 深度；NG3 不做营销自动化） */
export const crmRoutes: RouteRecordRaw[] = [
  {
    path: '/crm/opportunity',
    name: 'crm-opportunity-board',
    component: Placeholder,
    meta: { title: '商机看板', menuKey: 'crm' },
  },
  {
    path: '/crm/lead',
    name: 'crm-lead-list',
    component: Placeholder,
    meta: { title: '线索管理', menuKey: 'crm' },
  },
  {
    path: '/crm/quote/:id',
    name: 'crm-quote-detail',
    component: Placeholder,
    meta: { title: '报价单', menuKey: 'crm', hidden: true },
  },
]
