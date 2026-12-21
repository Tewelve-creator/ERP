import type { RouteRecordRaw } from 'vue-router'

/** 系统设置·平台底座（P0；任务 15 已换真实页面） */
export const systemRoutes: RouteRecordRaw[] = [
  {
    path: '/system/tenant',
    name: 'system-tenant-list',
    component: () => import('@/views/system/tenant-list.vue'),
    meta: { title: '租户管理', menuKey: 'system' },
  },
  {
    path: '/system/org',
    name: 'system-org',
    component: () => import('@/views/system/org-tree.vue'),
    meta: { title: '组织架构', menuKey: 'system' },
  },
  {
    path: '/system/role-perm',
    name: 'system-role-perm',
    component: () => import('@/views/system/role-perm.vue'),
    meta: { title: '角色与权限', menuKey: 'system' },
  },
  {
    path: '/system/audit-log',
    name: 'system-audit-log',
    component: () => import('@/views/system/audit-log.vue'),
    meta: { title: '审计日志', menuKey: 'system' },
  },
]
