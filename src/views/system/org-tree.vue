<script setup lang="ts">
import { onMounted, ref } from 'vue'
import OrgTree from '@/components/config/OrgTree.vue'
import GroupForm from '@/components/form/GroupForm.vue'
import { getOrgTree, type OrgNode } from '@/api/system'
import type { OrgNodeData } from '@/types/org'
import type { FormGroup } from '@/types/form'

/** 系统 · 组织架构（TEN-101 四级：集团→公司→事业部→部门；ConfigPage 模式：左树右只读详情） */
const tree = ref<OrgNodeData[]>([])
const selected = ref<OrgNodeData | null>(null)
const model = ref<Record<string, unknown>>({})

const groups: FormGroup[] = [
  {
    title: '节点详情（只读）',
    fields: [
      { prop: 'name', label: '名称', type: 'input', span: 24 },
      { prop: 'type', label: '节点类型', type: 'input' },
      { prop: 'id', label: '节点 ID', type: 'input' },
      { prop: 'childCount', label: '直接下级数', type: 'input' },
      { prop: 'path', label: '完整路径', type: 'input', span: 24 },
    ],
  },
]

function findPath(nodes: OrgNodeData[], id: string, trail: string[] = []): string[] | null {
  for (const n of nodes) {
    const next = [...trail, n.name]
    if (n.id === id) return next
    if (n.children) {
      const hit = findPath(n.children, id, next)
      if (hit) return hit
    }
  }
  return null
}

function onSelect(node: OrgNodeData) {
  selected.value = node
  const path = findPath(tree.value, node.id) ?? [node.name]
  model.value = {
    name: node.name,
    type: (node as OrgNode).type ?? '—',
    id: node.id,
    childCount: String(node.children?.length ?? 0),
    path: path.join(' / '),
  }
}

onMounted(async () => {
  tree.value = await getOrgTree()
})
</script>

<template>
  <div class="page">
    <div class="body">
      <section class="card tree-card">
        <h3>组织架构（集团 → 公司 → 事业部 → 部门 · TEN-101）</h3>
        <OrgTree :tree="tree" @select="onSelect" />
      </section>
      <section class="card">
        <h3>节点详情</h3>
        <GroupForm v-if="selected" v-model="model" :groups="groups" readonly />
        <el-empty v-else description="点击左侧树节点查看详情" :image-size="60" />
      </section>
    </div>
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

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
