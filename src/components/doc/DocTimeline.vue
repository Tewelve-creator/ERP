<script setup lang="ts">
import { computed } from 'vue'
import { TIMELINE_ACTION_LABEL, type DocTimelineEntry, type TimelineAction } from '@/types/document'

/**
 * 单据页模式 · 流转时间轴（UX-003：状态 + 处理人 + 时间）：
 * 倒序（最新在上）；驳回为 warning 节点、红冲为 danger 节点。
 */
const props = defineProps<{ entries: DocTimelineEntry[] }>()

const NODE_TYPE: Record<TimelineAction, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
  draft: 'info',
  pending: 'warning',
  approved: 'primary',
  posted: 'success',
  closed: 'info',
  rejected: 'warning',
  reversed: 'danger',
}

const ordered = computed(() => [...props.entries].reverse())
</script>

<template>
  <section class="timeline" aria-label="单据流转时间轴">
    <h3>流转记录</h3>
    <el-timeline>
      <el-timeline-item
        v-for="(e, i) in ordered"
        :key="i"
        :type="NODE_TYPE[e.action]"
        :timestamp="`${e.operator} · ${e.time}`"
        placement="top"
      >
        <strong>{{ TIMELINE_ACTION_LABEL[e.action] }}</strong>
        <p v-if="e.comment" class="comment">{{ e.comment }}</p>
      </el-timeline-item>
    </el-timeline>
  </section>
</template>

<style scoped>
.timeline h3 {
  margin: 0 0 var(--erp-space-md);
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.comment {
  margin: var(--erp-space-xs) 0 0;
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}
</style>
