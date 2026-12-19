import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 开放平台（任务 15 换真实页面，列表级示例即可，TEN-201~203） */
export const portalRoutes: RouteRecordRaw[] = [
  {
    path: '/portal/apps',
    name: 'portal-app-secret',
    component: Placeholder,
    meta: { title: '应用与密钥', menuKey: 'portal' },
  },
  {
    path: '/portal/events',
    name: 'portal-event-catalog',
    component: Placeholder,
    meta: { title: '事件目录', menuKey: 'portal' },
  },
  {
    path: '/portal/webhooks',
    name: 'portal-webhook-list',
    component: Placeholder,
    meta: { title: 'Webhook 管理', menuKey: 'portal' },
  },
]
