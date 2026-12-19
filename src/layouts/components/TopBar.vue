<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ROLES } from '@/mock/users'
import { useUserStore } from '@/stores/user'
import { useTabsStore } from '@/stores/tabs'
import { useThemeStore } from '@/stores/theme'
import { APP_TITLE, TENANT_DEMO_NAME } from '@/config'

defineProps<{ collapsed: boolean }>()
const emit = defineEmits<{ toggleCollapse: [] }>()

const router = useRouter()
const user = useUserStore()
const tabs = useTabsStore()
const theme = useThemeStore()

function onSwitchRole(roleId: string) {
  user.switchRole(roleId)
  tabs.resetTabs()
  router.push('/workbench')
}

function onLogout() {
  user.logout()
  tabs.resetTabs()
  router.push('/login')
}
</script>

<template>
  <header class="topbar">
    <div class="left">
      <el-button text aria-label="切换侧栏折叠" @click="emit('toggleCollapse')">
        <el-icon><component :is="collapsed ? 'Expand' : 'Fold'" /></el-icon>
      </el-button>
      <span class="logo" aria-hidden="true">◆</span>
      <strong class="app-title">{{ APP_TITLE }}</strong>
    </div>

    <div class="center">
      <slot name="search">
        <!-- 任务 5 在此挂载 GlobalSearch -->
      </slot>
    </div>

    <div class="right">
      <span class="tenant">{{ TENANT_DEMO_NAME }}</span>
      <el-dropdown @command="onSwitchRole">
        <span class="trigger">
          {{ user.role?.name ?? '未登录' }}
          <el-icon><component :is="'ArrowDown'" /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="r in ROLES"
              :key="r.id"
              :command="r.id"
              :disabled="r.id === user.role?.id"
            >
              {{ r.name }}{{ r.readonly ? '（只读）' : '' }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-button
        text
        :aria-label="theme.mode === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
        @click="theme.toggle()"
      >
        <el-icon><component :is="theme.mode === 'dark' ? 'Sunny' : 'Moon'" /></el-icon>
      </el-button>
      <el-dropdown>
        <span class="trigger" aria-label="用户菜单">
          <el-icon><component :is="'User'" /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="onLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  gap: var(--erp-space-md);
  height: 100%;
  padding: 0 var(--erp-space-md);
}

.left {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
}

.logo {
  color: var(--erp-color-primary);
  font-size: var(--erp-font-size-title);
}

.app-title {
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
  white-space: nowrap;
}

.center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.right {
  display: flex;
  align-items: center;
  gap: var(--erp-space-md);
}

.tenant {
  color: var(--erp-text-secondary);
  font-size: var(--erp-font-size-sm);
  white-space: nowrap;
}

.trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--erp-space-xs);
  cursor: pointer;
  color: var(--erp-text-primary);
  outline: none;
}
</style>
