import { ref } from 'vue'
import { defineStore } from 'pinia'

export interface TabItem {
  path: string
  title: string
}

/** 工作台为固定首页签，不可关闭（计划任务 2 钉死规则） */
const WORKBENCH_TAB: TabItem = { path: '/workbench', title: '工作台' }

/** 页签持久化（审查重点 2：F5/深链刷新后保留已开页签并高亮当前页） */
const TABS_KEY = 'erp-tabs'

function loadTabs(): TabItem[] {
  try {
    const raw = localStorage.getItem(TABS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed) && parsed.length > 0) {
        const items = (parsed as Partial<TabItem>[]).filter(
          (t) => t && typeof t.path === 'string' && typeof t.title === 'string',
        ) as TabItem[]
        if (!items.some((t) => t.path === WORKBENCH_TAB.path)) items.unshift({ ...WORKBENCH_TAB })
        return items
      }
    }
  } catch {
    // 损坏的持久化数据 → 回退默认（仅工作台）
  }
  return [{ ...WORKBENCH_TAB }]
}

function saveTabs(list: TabItem[]) {
  localStorage.setItem(TABS_KEY, JSON.stringify(list))
}

export const useTabsStore = defineStore('tabs', () => {
  const tabs = ref<TabItem[]>(loadTabs())
  // 深链刷新：激活页直接取当前 URL（页签指向正在看的页，高亮正确）
  const initialActive = tabs.value.some((t) => t.path === window.location.pathname)
    ? window.location.pathname
    : WORKBENCH_TAB.path
  const activePath = ref<string>(initialActive)

  /** 按 path 去重；打开即激活；持久化供刷新恢复 */
  function openTab(path: string, title: string) {
    if (!tabs.value.some((t) => t.path === path)) {
      tabs.value.push({ path, title })
    }
    activePath.value = path
    saveTabs(tabs.value)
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
    saveTabs(tabs.value)
    return next.path
  }

  /** 退出登录/切换角色时重置页签 */
  function resetTabs() {
    tabs.value = [{ ...WORKBENCH_TAB }]
    activePath.value = WORKBENCH_TAB.path
    saveTabs(tabs.value)
  }

  return { tabs, activePath, openTab, closeTab, resetTabs }
})
