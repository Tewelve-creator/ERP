import { ref } from 'vue'
import { defineStore } from 'pinia'

export interface TabItem {
  path: string
  title: string
}

/** 工作台为固定首页签，不可关闭（计划任务 2 钉死规则） */
const WORKBENCH_TAB: TabItem = { path: '/workbench', title: '工作台' }

export const useTabsStore = defineStore('tabs', () => {
  const tabs = ref<TabItem[]>([{ ...WORKBENCH_TAB }])
  const activePath = ref<string>(WORKBENCH_TAB.path)

  /** 按 path 去重；打开即激活 */
  function openTab(path: string, title: string) {
    if (!tabs.value.some((t) => t.path === path)) {
      tabs.value.push({ path, title })
    }
    activePath.value = path
  }

  /**
   * 关闭页签。返回应跳转的路径：
   * 关闭的是当前激活页签 → 返回邻居页签路径；否则返回 null（无需跳转）。
   */
  function closeTab(path: string): string | null {
    if (path === WORKBENCH_TAB.path) return null
    const idx = tabs.value.findIndex((t) => t.path === path)
    if (idx === -1) return null
    tabs.value.splice(idx, 1)
    if (activePath.value !== path) return null
    const next = tabs.value[Math.min(idx, tabs.value.length - 1)] ?? WORKBENCH_TAB
    activePath.value = next.path
    return next.path
  }

  /** 退出登录/切换角色时重置页签 */
  function resetTabs() {
    tabs.value = [{ ...WORKBENCH_TAB }]
    activePath.value = WORKBENCH_TAB.path
  }

  return { tabs, activePath, openTab, closeTab, resetTabs }
})
