import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 低代码（P2 二期，TEN-204；任务 17 换占位说明页） */
export const lowcodeRoutes: RouteRecordRaw[] = [
  {
    path: '/lowcode/placeholder',
    name: 'lowcode-placeholder',
    component: Placeholder,
    meta: { title: '低代码 · 二期', menuKey: 'lowcode' },
  },
]
