import type { RouteRecordRaw } from 'vue-router'

/** 项目与费用模块（P1 深度，任务 16 已换真实页面） */
export const pmRoutes: RouteRecordRaw[] = [
  {
    path: '/pm/project',
    name: 'pm-project-list',
    component: () => import('@/views/pm/project-list.vue'),
    meta: { title: '项目列表', menuKey: 'pm' },
  },
  {
    path: '/pm/project/:id/cost',
    name: 'pm-project-cost',
    component: () => import('@/views/pm/project-cost.vue'),
    meta: { title: '预算与成本', menuKey: 'pm', hidden: true },
  },
  {
    path: '/pm/expense/new',
    name: 'pm-expense-new',
    component: () => import('@/views/pm/expense-form.vue'),
    meta: { title: '费用报销', menuKey: 'pm' },
  },
]
