import type { RouteRecordRaw } from 'vue-router'

/** AI 智能体中心（P0 全深度；任务 14 已换真实页面） */
export const aiRoutes: RouteRecordRaw[] = [
  {
    path: '/ai/agents',
    name: 'ai-agent-list',
    component: () => import('@/views/ai/agent-list.vue'),
    meta: { title: '智能体管理', menuKey: 'ai' },
  },
  {
    path: '/ai/suggestions',
    name: 'ai-suggestion-workbench',
    component: () => import('@/views/ai/suggestion-workbench.vue'),
    meta: { title: '建议工作台', menuKey: 'ai' },
  },
  {
    path: '/ai/audit',
    name: 'ai-audit-replay',
    component: () => import('@/views/ai/audit-replay.vue'),
    meta: { title: '运行审计', menuKey: 'ai' },
  },
]
