import type { RouteRecordRaw } from 'vue-router'

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** AI 智能体中心（任务 14 换真实页面，P0 全深度） */
export const aiRoutes: RouteRecordRaw[] = [
  {
    path: '/ai/agents',
    name: 'ai-agent-list',
    component: Placeholder,
    meta: { title: '智能体管理', menuKey: 'ai' },
  },
  {
    path: '/ai/suggestions',
    name: 'ai-suggestion-workbench',
    component: Placeholder,
    meta: { title: '建议工作台', menuKey: 'ai' },
  },
  {
    path: '/ai/audit',
    name: 'ai-audit-replay',
    component: Placeholder,
    meta: { title: '运行审计', menuKey: 'ai' },
  },
]
