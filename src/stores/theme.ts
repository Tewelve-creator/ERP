import { ref } from 'vue'
import { defineStore } from 'pinia'

export type ThemeMode = 'light' | 'dark'

/** 主题偏好持久化（审查重点 2：F5/深链刷新后保持深浅色，不跳回浅色） */
const THEME_KEY = 'erp-theme'

function loadTheme(): ThemeMode {
  return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
}

/**
 * 主题：html.dark 类切换 → Element Plus 深色 css-vars 生效；
 * tokens.css 的 --erp-* 色板映射 EP 变量，因此自动继承深色模式。
 */
export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>(loadTheme())

  // store 创建即应用持久化的深色态（先于首屏渲染，刷新不闪浅色）
  if (mode.value === 'dark') {
    document.documentElement.classList.add('dark')
  }

  function toggle() {
    mode.value = mode.value === 'light' ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', mode.value === 'dark')
    localStorage.setItem(THEME_KEY, mode.value)
  }

  return { mode, toggle }
})
