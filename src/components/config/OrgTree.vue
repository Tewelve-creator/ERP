<script setup lang="ts">
import type { OrgNodeData } from '@/types/org'

/** 配置页模式 · 组织树（TEN-101：集团→公司→事业部→部门，左树右表） */
defineProps<{ tree: OrgNodeData[] }>()
const emit = defineEmits<{ select: [node: OrgNodeData] }>()

function onClick(data: unknown) {
  emit('select', data as OrgNodeData)
}
</script>

<template>
  <el-tree
    :data="tree"
    :props="{ label: 'name', children: 'children' }"
    node-key="id"
    default-expand-all
    highlight-current
    :expand-on-click-node="false"
    aria-label="组织架构树"
    @node-click="onClick"
  >
    <template #default="{ data }">
      <span class="node">
        {{ data.name }}
        <el-tag v-if="data.type" size="small" type="info" effect="plain">{{ data.type }}</el-tag>
      </span>
    </template>
  </el-tree>
</template>

<style scoped>
.node {
  display: inline-flex;
  align-items: center;
  gap: var(--erp-space-xs);
}
</style>
