<script setup lang="ts">
import type { RoleInfo } from '@/mock/users'

/** 配置页模式 · 权限矩阵（TEN-103）：行 = 权限域，列 = 角色，✓/— 由 role.menus 推导，只读演示 */
defineProps<{
  roles: RoleInfo[]
  perms: { key: string; name: string }[]
}>()
</script>

<template>
  <el-table :data="perms" border size="small">
    <el-table-column prop="name" label="权限域" width="140" fixed="left" />
    <el-table-column v-for="r in roles" :key="r.id" :label="r.name" align="center" width="110">
      <template #default="{ row }">
        <span :aria-label="r.menus.includes(row.key) ? '有权限' : '无权限'">
          {{ r.menus.includes(row.key) ? '✓' : '—' }}
        </span>
      </template>
    </el-table-column>
  </el-table>
</template>
