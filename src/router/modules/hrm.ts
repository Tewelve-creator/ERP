import type { RouteRecordRaw } from 'vue-router'

/** 人力资源（P2 二期；任务 17 已换占位说明页） */
export const hrmRoutes: RouteRecordRaw[] = [
  {
    path: '/hrm/placeholder',
    name: 'hrm-placeholder',
    component: () => import('@/views/hrm/placeholder.vue'),
    meta: { title: '人力资源 · 二期', menuKey: 'hrm' },
  },
]
