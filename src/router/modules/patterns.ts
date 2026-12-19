import type { RouteRecordRaw } from 'vue-router'

/**
 * 七种页面模式的演示页（全部 hidden，不进菜单；任务 6~9 已全部接入真实演示页）。
 * menuKey='patterns' 已加入所有角色白名单，登录即可访问 —— 这是 README 模式索引的活页面。
 */
export const patternsRoutes: RouteRecordRaw[] = [
  {
    path: '/patterns/list',
    name: 'patterns-list',
    component: () => import('@/views/patterns/list.vue'),
    meta: { title: '模式演示 · 列表页', menuKey: 'patterns', hidden: true },
  },
  {
    path: '/patterns/doc',
    name: 'patterns-doc',
    component: () => import('@/views/patterns/doc.vue'),
    meta: { title: '模式演示 · 单据页', menuKey: 'patterns', hidden: true },
  },
  {
    path: '/patterns/ai',
    name: 'patterns-ai',
    component: () => import('@/views/patterns/ai.vue'),
    meta: { title: '模式演示 · AI 建议卡', menuKey: 'patterns', hidden: true },
  },
  {
    path: '/patterns/dashboard',
    name: 'patterns-dashboard',
    component: () => import('@/views/patterns/dashboard.vue'),
    meta: { title: '模式演示 · 仪表盘', menuKey: 'patterns', hidden: true },
  },
  {
    path: '/patterns/report',
    name: 'patterns-report',
    component: () => import('@/views/patterns/report.vue'),
    meta: { title: '模式演示 · 报表页', menuKey: 'patterns', hidden: true },
  },
  {
    path: '/patterns/form',
    name: 'patterns-form',
    component: () => import('@/views/patterns/form.vue'),
    meta: { title: '模式演示 · 表单页', menuKey: 'patterns', hidden: true },
  },
  {
    path: '/patterns/config',
    name: 'patterns-config',
    component: () => import('@/views/patterns/config.vue'),
    meta: { title: '模式演示 · 配置页', menuKey: 'patterns', hidden: true },
  },
]
