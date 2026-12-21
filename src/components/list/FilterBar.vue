<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { FilterField } from '@/types/common'

/**
 * 列表页模式 · 筛选区：
 * 一行放不下自动换行；字段超过 4 个出现「展开/收起」；查询/重置按钮。
 */
const props = defineProps<{ fields: FilterField[] }>()
const emit = defineEmits<{
  search: [values: Record<string, unknown>]
  reset: []
}>()

const model = reactive<Record<string, unknown>>({})
const expanded = ref(false)

const needCollapse = computed(() => props.fields.length > 4)
const visibleFields = computed(() =>
  expanded.value || !needCollapse.value ? props.fields : props.fields.slice(0, 4),
)

function onSearch() {
  emit('search', { ...model })
}

function onReset() {
  for (const k of Object.keys(model)) delete model[k]
  emit('reset')
}
</script>

<template>
  <form class="filter-bar" @submit.prevent="onSearch">
    <div v-for="f in visibleFields" :key="f.prop" class="field">
      <label :for="`fb-${f.prop}`">{{ f.label }}</label>
      <el-input
        v-if="f.type === 'input'"
        :id="`fb-${f.prop}`"
        v-model="model[f.prop] as string"
        clearable
        class="control"
      />
      <el-select
        v-else-if="f.type === 'select'"
        :id="`fb-${f.prop}`"
        v-model="model[f.prop] as string"
        clearable
        class="control"
      >
        <el-option v-for="o in f.options ?? []" :key="o.value" :label="o.label" :value="o.value" />
      </el-select>
      <el-date-picker
        v-else
        :id="`fb-${f.prop}`"
        v-model="model[f.prop] as [string, string]"
        type="daterange"
        value-format="YYYY-MM-DD"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        class="control-range"
      />
    </div>

    <div class="actions">
      <el-button v-if="needCollapse" text @click="expanded = !expanded">
        {{ expanded ? '收起' : '展开' }}
        <el-icon><component :is="expanded ? 'ArrowUp' : 'ArrowDown'" /></el-icon>
      </el-button>
      <el-button type="primary" native-type="submit">查询</el-button>
      <el-button @click="onReset">重置</el-button>
    </div>
  </form>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--erp-space-sm) var(--erp-space-md);
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.field {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
}

.field label {
  color: var(--erp-text-secondary);
  white-space: nowrap;
}

.control {
  width: 180px;
}

.control-range {
  max-width: 260px;
}

.actions {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
  margin-left: auto;
}
</style>
