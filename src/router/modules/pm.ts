import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 项目与费用模块（任务 16 换真实页面，P1 深度） */
export const pmRoutes: RouteRecordRaw[] = [
  {
    path: '/pm/project',
    name: 'pm-project-list',
    component: Placeholder,
    meta: { title: '项目列表', menuKey: 'pm' },
  },
  {
    path: '/pm/project/:id/cost',
    name: 'pm-project-cost',
    component: Placeholder,
    meta: { title: '预算与成本', menuKey: 'pm', hidden: true },
  },
  {
    path: '/pm/expense/new',
    name: 'pm-expense-new',
    component: Placeholder,
    meta: { title: '费用报销', menuKey: 'pm' },
  },
]
