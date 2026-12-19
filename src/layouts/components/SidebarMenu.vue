<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MENU_GROUPS } from '@/router/menu-groups'
import { businessRoutes } from '@/router'
import { useUserStore } from '@/stores/user'

defineProps<{ collapsed: boolean }>()

interface MenuItem {
  path: string
  title: string
}
interface MenuSection {
  key: string
  label: string
  icon: string
  items: MenuItem[]
}

const route = useRoute()
const user = useUserStore()

/**
 * 菜单 = MENU_GROUPS × 路由表：
 * 仅 !meta.hidden && menuKey ∈ role.menus 的路由可见；
 * 组内仅 1 个可见项时渲染为单项（无子菜单）。
 */
const sections = computed<MenuSection[]>(() => {
  const allowed = new Set(user.role?.menus ?? [])
  const visible = businessRoutes.filter(
    (r) => r.meta && !r.meta.hidden && r.meta.menuKey && allowed.has(r.meta.menuKey),
  )
  return MENU_GROUPS.filter((g) => allowed.has(g.key))
    .map((g) => ({
      key: g.key,
      label: g.label,
      icon: g.icon,
      items: visible
        .filter((r) => r.meta?.menuKey === g.key)
        .map((r) => ({ path: r.path, title: r.meta?.title ?? '' })),
    }))
    .filter((s) => s.items.length > 0)
})
</script>

<template>
  <nav class="sidebar" aria-label="主导航">
    <el-menu router :collapse="collapsed" :default-active="route.path" class="menu">
      <template v-for="s in sections" :key="s.key">
        <el-menu-item v-if="s.items.length === 1" :index="s.items[0].path">
          <el-icon><component :is="s.icon" /></el-icon>
          <template #title>{{ s.label }}</template>
        </el-menu-item>
        <el-sub-menu v-else :index="s.key">
          <template #title>
            <el-icon><component :is="s.icon" /></el-icon>
            <span>{{ s.label }}</span>
          </template>
          <el-menu-item v-for="item in s.items" :key="item.path" :index="item.path">
            {{ item.title }}
          </el-menu-item>
        </el-sub-menu>
      </template>
    </el-menu>
  </nav>
</template>

<style scoped>
.menu {
  border-right: none;
  background: transparent;
}
</style>
