<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PermMatrix from '@/components/config/PermMatrix.vue'
import { getRolePerms } from '@/api/system'
import { ROLES, type RoleInfo } from '@/mock/users'

/**
 * 系统 · 角色权限（TEN-103）：左角色列表 + 右功能权限详情 + 全量权限矩阵（由 role.menus 推导）。
 * 说明卡钉死口径：数据权限 = 组织范围 × 记录范围。
 */
const perms = ref<{ key: string; name: string }[]>([])
const selected = ref<RoleInfo>(ROLES[1] ?? ROLES[0])

const permName = computed(() => {
  const m = new Map(perms.value.map((p) => [p.key, p.name]))
  return (key: string) => m.get(key) ?? key
})

onMounted(async () => {
  perms.value = await getRolePerms()
})
</script>

<template>
  <div class="page">
    <div class="body">
      <section class="card">
        <h3>角色（规格 §3.2 · 10 角色）</h3>
        <ul class="role-list">
          <li
            v-for="r in ROLES"
            :key="r.id"
            class="role-item"
            :class="{ active: r.id === selected.id }"
            @click="selected = r"
          >
            <span class="role-name">
              {{ r.name }}
              <el-tag v-if="r.readonly" size="small" type="info" effect="plain">只读</el-tag>
            </span>
            <span class="role-desc">{{ r.description }}</span>
          </li>
        </ul>
      </section>

      <section class="card">
        <h3>{{ selected.name }} · 功能权限</h3>
        <p class="desc">{{ selected.description }}</p>
        <div class="menu-tags">
          <el-tag v-for="key in selected.menus" :key="key" size="small" effect="plain">
            {{ permName(key) }}
          </el-tag>
        </div>
        <el-alert type="info" :closable="false" show-icon class="note">
          <template #title>
            数据权限 = 组织范围 × 记录范围（TEN-103）：功能权限决定「能否看到菜单」，
            数据权限决定「能看到哪些行」（如财务经理 = 本公司 × 全部凭证；销售员 = 本部门 × 本人单据）。
          </template>
        </el-alert>
      </section>
    </div>

    <section class="card">
      <h3>权限矩阵（角色 × 权限域，✓/— 由 role.menus 推导 · 只读）</h3>
      <PermMatrix :roles="ROLES" :perms="perms" />
    </section>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--erp-space-md);
  align-items: start;
}

.card {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.card h3 {
  margin: 0 0 var(--erp-space-md);
  font-size: var(--erp-font-size-base);
  color: var(--erp-text-primary);
}

.role-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-xs);
}

.role-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--erp-space-sm);
  border: 1px solid transparent;
  border-radius: var(--erp-radius-sm, 4px);
  cursor: pointer;
}

.role-item:hover {
  background: var(--el-fill-color-light);
}

.role-item.active {
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.role-name {
  display: inline-flex;
  align-items: center;
  gap: var(--erp-space-xs);
  font-weight: 600;
  color: var(--erp-text-primary);
}

.role-desc {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.desc {
  margin: 0 0 var(--erp-space-sm);
  color: var(--erp-text-primary);
  line-height: 1.6;
}

.menu-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--erp-space-xs);
  margin-bottom: var(--erp-space-md);
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
