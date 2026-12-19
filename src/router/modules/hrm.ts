import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 人力资源（P2 二期；任务 17 换占位说明页） */
export const hrmRoutes: RouteRecordRaw[] = [
  {
    path: '/hrm/placeholder',
    name: 'hrm-placeholder',
    component: Placeholder,
    meta: { title: '人力资源 · 二期', menuKey: 'hrm' },
  },
]
