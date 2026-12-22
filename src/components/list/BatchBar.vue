<script setup lang="ts">
import type { DictItem } from '@/types/common'

/**
 * 列表页模式 · 批量操作条：
 * selectedCount === 0 时隐藏；写操作在只读角色下禁用并提示「只读角色」，
 * 导出（export）属只读动作不受限（README §⑨：浏览/导出示意等只读动作不受限）。
 */
const props = defineProps<{
  selectedCount: number
  actions: DictItem[]
  disabled?: boolean
}>()

const emit = defineEmits<{ action: [key: string | number] }>()

/** 导出为只读动作，只读角色不禁用 */
const isActionDisabled = (key: string | number) => !!props.disabled && key !== 'export'
</script>

<template>
  <div v-if="selectedCount > 0" class="batch-bar" role="toolbar" aria-label="批量操作">
    <span class="count">已选 {{ selectedCount }} 项</span>
    <el-tooltip
      v-for="a in actions"
      :key="a.value"
      :content="isActionDisabled(a.value) ? '只读角色' : ''"
      :disabled="!isActionDisabled(a.value)"
    >
      <el-button size="small" :disabled="isActionDisabled(a.value)" @click="emit('action', a.value)">
        {{ a.label }}
      </el-button>
    </el-tooltip>
  </div>
</template>

<style scoped>
.batch-bar {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
  padding: var(--erp-space-sm) var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.count {
  color: var(--erp-text-secondary);
  font-size: var(--erp-font-size-sm);
}
</style>
