import type { RouteRecordRaw } from 'vue-router'

/** 工作台（经营驾驶舱 FIN-504 + 待办 + AI 建议流 REQ-101） */
export const workbenchRoutes: RouteRecordRaw[] = [
  {
    path: '/workbench',
    name: 'workbench',
    component: () => import('@/views/workbench/index.vue'),
    meta: { title: '工作台', menuKey: 'workbench' },
  },
]
