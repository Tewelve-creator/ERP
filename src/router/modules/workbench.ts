import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 工作台（任务 10 换真实页面：经营驾驶舱 FIN-504 + 待办 + AI 建议流） */
export const workbenchRoutes: RouteRecordRaw[] = [
  {
    path: '/workbench',
    name: 'workbench',
    component: Placeholder,
    meta: { title: '工作台', menuKey: 'workbench' },
  },
]
