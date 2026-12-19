<script setup lang="ts">
/** 仪表盘模式 · 指标卡：标题 + 数值 + 单位 + 趋势箭头（正绿负红） */
defineProps<{
  title: string
  value: string | number
  unit?: string
  trend?: number
  icon?: string
}>()
</script>

<template>
  <el-card shadow="never" class="stat">
    <div class="row">
      <el-icon v-if="icon" class="icon"><component :is="icon" /></el-icon>
      <div class="text">
        <div class="title">{{ title }}</div>
        <div class="value">
          {{ value }}<span v-if="unit" class="unit">{{ unit }}</span>
        </div>
      </div>
      <span
        v-if="trend !== undefined"
        class="trend"
        :class="trend >= 0 ? 'up' : 'down'"
        :aria-label="trend >= 0 ? `上升 ${Math.abs(trend)}%` : `下降 ${Math.abs(trend)}%`"
      >
        <el-icon><component :is="trend >= 0 ? 'Top' : 'Bottom'" /></el-icon>
        {{ Math.abs(trend) }}%
      </span>
    </div>
  </el-card>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: var(--erp-space-md);
}

.icon {
  font-size: var(--erp-font-size-title);
  color: var(--erp-color-primary);
}

.text {
  flex: 1;
}

.title {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.value {
  font-size: var(--erp-font-size-title);
  font-weight: 600;
  color: var(--erp-text-primary);
}

.unit {
  margin-left: var(--erp-space-xs);
  font-size: var(--erp-font-size-sm);
  font-weight: 400;
  color: var(--erp-text-secondary);
}

.trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: var(--erp-font-size-sm);
}

.trend.up {
  color: var(--erp-color-success);
}

.trend.down {
  color: var(--erp-color-danger);
}
</style>
