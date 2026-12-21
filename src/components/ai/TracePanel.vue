<script setup lang="ts">
import { AI_TRACE_TYPE_LABEL, type AiTrace } from '@/types/ai'

/**
 * AI 建议卡 · 溯源面板（REQ-102：说明依据的数据、规则或模型）。
 */
defineProps<{ traces: AiTrace[] }>()

const TYPE_ICON: Record<AiTrace['basisType'], string> = {
  data: 'Document',
  rule: 'SetUp',
  model: 'Cpu',
}
const TYPE_TAG: Record<AiTrace['basisType'], 'primary' | 'warning' | 'info'> = {
  data: 'primary',
  rule: 'warning',
  model: 'info',
}
</script>

<template>
  <section class="trace" aria-label="建议依据">
    <h4>为什么这样建议</h4>
    <ul>
      <li v-for="(t, i) in traces" :key="i">
        <el-tag size="small" :type="TYPE_TAG[t.basisType]" effect="plain">
          <el-icon class="tag-icon"><component :is="TYPE_ICON[t.basisType]" /></el-icon>
          {{ AI_TRACE_TYPE_LABEL[t.basisType] }}
        </el-tag>
        <span>{{ t.description }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.trace {
  padding: var(--erp-space-sm) var(--erp-space-md);
  background: var(--erp-bg-page);
  border-radius: var(--erp-radius-sm);
}

.trace h4 {
  margin: 0 0 var(--erp-space-sm);
  font-size: var(--erp-font-size-base);
  color: var(--erp-text-secondary);
}

.trace ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-sm);
}

.trace li {
  display: flex;
  align-items: baseline;
  gap: var(--erp-space-sm);
  color: var(--erp-text-primary);
}

.tag-icon {
  margin-right: var(--erp-space-xs);
}
</style>
