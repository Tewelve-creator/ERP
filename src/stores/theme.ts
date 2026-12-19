import { ref } from 'vue'
import { defineStore } from 'pinia'

export type ThemeMode = 'light' | 'dark'

/**
 * 主题：html.dark 类切换 → Element Plus 深色 css-vars 生效；
 * tokens.css 的 --erp-* 色板映射 EP 变量，因此自动继承深色模式。
 */
export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>('light')

  function toggle() {
    mode.value = mode.value === 'light' ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', mode.value === 'dark')
  }

  return { mode, toggle }
})
