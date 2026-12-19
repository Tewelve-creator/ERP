<script setup lang="ts">
import type { DictItem } from '@/types/common'

/**
 * 列表页模式 · 批量操作条：
 * selectedCount === 0 时隐藏；disabled（只读角色）时按钮全禁用并提示「只读角色」。
 */
defineProps<{
  selectedCount: number
  actions: DictItem[]
  disabled?: boolean
}>()

const emit = defineEmits<{ action: [key: string | number] }>()
</script>

<template>
  <div v-if="selectedCount > 0" class="batch-bar" role="toolbar" aria-label="批量操作">
    <span class="count">已选 {{ selectedCount }} 项</span>
    <el-tooltip
      v-for="a in actions"
      :key="a.value"
      :content="disabled ? '只读角色' : ''"
      :disabled="!disabled"
    >
      <el-button size="small" :disabled="disabled" @click="emit('action', a.value)">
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
