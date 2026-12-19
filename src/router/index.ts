import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useTabsStore } from '@/stores/tabs'
import { workbenchRoutes } from './modules/workbench'
import { financeRoutes } from './modules/finance'
import { scmRoutes } from './modules/scm'
import { mfgRoutes } from './modules/mfg'
import { crmRoutes } from './modules/crm'
import { pmRoutes } from './modules/pm'
import { hrmRoutes } from './modules/hrm'
import { biRoutes } from './modules/bi'
import { aiRoutes } from './modules/ai'
import { mdmRoutes } from './modules/mdm'
import { systemRoutes } from './modules/system'
import { portalRoutes } from './modules/portal'
import { lowcodeRoutes } from './modules/lowcode'
import { patternsRoutes } from './modules/patterns'

// RouteMeta 类型扩展（vue-router 官方 meta 扩展写法）
declare module 'vue-router' {
  interface RouteMeta {
    /** 页签 / 面包屑 / 菜单标题 */
    title: string
    /** 一级导航 key；守卫按此校验角色可达性 */
    menuKey?: string
    /** EP 图标组件名（一级导航实际取自 MENU_GROUPS，此处仅备用） */
    icon?: string
    /** true = 不进菜单（详情页 / 模式演示页） */
    hidden?: boolean
  }
}

const Placeholder = () => import('@/views/PlaceholderView.vue')

/** 全部业务路由（'/' 布局的 children；SidebarMenu 也由此生成菜单） */
export const businessRoutes: RouteRecordRaw[] = [
  ...workbenchRoutes,
  ...financeRoutes,
  ...scmRoutes,
  ...mfgRoutes,
  ...crmRoutes,
  ...pmRoutes,
  ...hrmRoutes,
  ...biRoutes,
  ...aiRoutes,
  ...mdmRoutes,
  ...systemRoutes,
  ...portalRoutes,
  ...lowcodeRoutes,
  ...patternsRoutes,
]

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/index.vue'),
      meta: { title: '登录' },
    },
    {
      path: '/',
      component: () => import('@/layouts/MainLayout.vue'),
      redirect: '/workbench',
      children: businessRoutes,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/error/404.vue'),
      meta: { title: '页面不存在' },
    },
  ],
})

// 守卫（计划任务 3 钉死逻辑）
router.beforeEach((to) => {
  const user = useUserStore()
  if (to.path === '/login') return user.role ? '/workbench' : true
  if (!user.role) return { path: '/login', query: { redirect: to.fullPath } }
  const key = to.meta.menuKey
  if (key && !user.role.menus.includes(key)) {
    ElMessage.warning('当前角色无权访问该页面')
    return '/workbench'
  }
  return true
})

// 页签接线：非登录页且非 404 的已登录导航都开页签（按 path 去重，工作台固定）
router.afterEach((to) => {
  if (to.path === '/login' || to.name === 'not-found') return
  const user = useUserStore()
  if (!user.role) return
  useTabsStore().openTab(to.path, to.meta.title ?? '未命名')
})

export default router
