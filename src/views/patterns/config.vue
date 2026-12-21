<script setup lang="ts">
import { onMounted, ref } from 'vue'
import OrgTree from '@/components/config/OrgTree.vue'
import PermMatrix from '@/components/config/PermMatrix.vue'
import { getPatternOrgTree, getPatternPerms } from '@/api/patterns'
import { ROLES } from '@/mock/users'
import type { OrgNodeData } from '@/types/org'

/** 模式演示 · 配置页（README 模式索引 #7）：左树右表（组织）+ 权限矩阵（TEN-101/103） */
const tree = ref<OrgNodeData[]>([])
const perms = ref<{ key: string; name: string }[]>([])
const selected = ref<OrgNodeData | null>(null)

onMounted(async () => {
  tree.value = await getPatternOrgTree()
  perms.value = await getPatternPerms()
})
</script>

<template>
  <div class="page">
    <h2>配置页模式 · 演示（组织架构 + 角色权限）</h2>
    <div class="body">
      <section class="card tree-card">
        <h3>组织架构（集团→公司→事业部→部门）</h3>
        <OrgTree :tree="tree" @select="selected = $event" />
      </section>
      <section class="card">
        <h3>选中节点</h3>
        <el-descriptions v-if="selected" :column="1" border>
          <el-descriptions-item label="名称">{{ selected.name }}</el-descriptions-item>
          <el-descriptions-item label="类型">{{ selected.type ?? '—' }}</el-descriptions-item>
          <el-descriptions-item label="节点 ID">{{ selected.id }}</el-descriptions-item>
          <el-descriptions-item label="下级数量">
            {{ selected.children?.length ?? 0 }}
          </el-descriptions-item>
        </el-descriptions>
        <el-empty v-else description="点击左侧树节点查看" :image-size="60" />
      </section>
    </div>
    <section class="card">
      <h3>权限矩阵（角色 × 权限域，由 role.menus 推导 · 只读演示）</h3>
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

.page h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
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

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
