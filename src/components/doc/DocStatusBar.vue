<script setup lang="ts">
import { computed } from 'vue'
import { DOC_STATUS_FLOW, DOC_STATUS_LABEL, type DocStatus } from '@/types/document'

/**
 * 单据页模式 · 状态机条：el-steps 按 DOC_STATUS_FLOW 显示当前进度；
 * reversed=true 时右端附加红色「已红冲」标记（红冲是附加标记，不是状态）。
 */
const props = defineProps<{ status: DocStatus; reversed?: boolean }>()

const activeIndex = computed(() => DOC_STATUS_FLOW.indexOf(props.status))
</script>

<template>
  <div class="status-bar">
    <el-steps :active="activeIndex + 1" finish-status="success" align-center class="steps">
      <el-step v-for="s in DOC_STATUS_FLOW" :key="s" :title="DOC_STATUS_LABEL[s]" />
    </el-steps>
    <el-tag v-if="reversed" type="danger" effect="dark" class="reversed-tag">已红冲</el-tag>
  </div>
</template>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  gap: var(--erp-space-md);
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.steps {
  flex: 1;
}

.reversed-tag {
  flex-shrink: 0;
}
</style>
