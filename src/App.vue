<script setup lang="ts">
// 任务 2 临时验证页：渲染角色列表验证 store/mock 接线（任务 4 改为 <router-view/>）
import { ROLES } from '@/mock/users'
import { useUserStore } from '@/stores/user'

const user = useUserStore()
</script>

<template>
  <main>
    <h1>角色接线验证（任务 2 临时页）</h1>
    <ul>
      <li v-for="r in ROLES" :key="r.id">
        {{ r.id }} — {{ r.name }}<template v-if="r.readonly">（只读）</template>
      </li>
    </ul>
    <p>store 状态：{{ user.role ? user.role.id : '（未登录）' }} / 租户：{{ user.tenantName }}</p>
  </main>
</template>

<style scoped>
main {
  padding: var(--erp-space-xl);
}

h1 {
  font-size: var(--erp-font-size-title);
  color: var(--erp-text-primary);
}

p,
li {
  color: var(--erp-text-secondary);
}
</style>
