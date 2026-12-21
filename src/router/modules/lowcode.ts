import type { RouteRecordRaw } from 'vue-router'

/** 低代码（P2 二期，TEN-204；任务 17 已换占位说明页） */
export const lowcodeRoutes: RouteRecordRaw[] = [
  {
    path: '/lowcode/placeholder',
    name: 'lowcode-placeholder',
    component: () => import('@/views/lowcode/placeholder.vue'),
    meta: { title: '低代码 · 二期', menuKey: 'lowcode' },
  },
]
