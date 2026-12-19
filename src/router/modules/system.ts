import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 系统设置·平台底座（任务 15 换真实页面，P0） */
export const systemRoutes: RouteRecordRaw[] = [
  {
    path: '/system/tenant',
    name: 'system-tenant-list',
    component: Placeholder,
    meta: { title: '租户管理', menuKey: 'system' },
  },
  {
    path: '/system/org',
    name: 'system-org',
    component: Placeholder,
    meta: { title: '组织架构', menuKey: 'system' },
  },
  {
    path: '/system/role-perm',
    name: 'system-role-perm',
    component: Placeholder,
    meta: { title: '角色与权限', menuKey: 'system' },
  },
  {
    path: '/system/audit-log',
    name: 'system-audit-log',
    component: Placeholder,
    meta: { title: '审计日志', menuKey: 'system' },
  },
]
