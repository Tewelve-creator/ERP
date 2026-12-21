import type { RouteRecordRaw } from 'vue-router'

/** 开放平台（TEN-201~203；任务 15 已换真实页面） */
export const portalRoutes: RouteRecordRaw[] = [
  {
    path: '/portal/apps',
    name: 'portal-app-secret',
    component: () => import('@/views/portal/app-secret.vue'),
    meta: { title: '应用与密钥', menuKey: 'portal' },
  },
  {
    path: '/portal/events',
    name: 'portal-event-catalog',
    component: () => import('@/views/portal/event-catalog.vue'),
    meta: { title: '事件目录', menuKey: 'portal' },
  },
  {
    path: '/portal/webhooks',
    name: 'portal-webhook-list',
    component: () => import('@/views/portal/webhook-list.vue'),
    meta: { title: 'Webhook 管理', menuKey: 'portal' },
  },
]
