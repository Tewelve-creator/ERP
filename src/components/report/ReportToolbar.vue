<script setup lang="ts">
import { ref } from 'vue'
import type { DictItem } from '@/types/common'

/** 报表页模式 · 维度选择器：期间 + 组织 → 查询事件 */
const props = defineProps<{ periods: DictItem[]; orgs: DictItem[] }>()
const emit = defineEmits<{ query: [v: { period: string; orgId: string }] }>()

const period = ref(String(props.periods[0]?.value ?? ''))
const orgId = ref(String(props.orgs[0]?.value ?? ''))

function onQuery() {
  emit('query', { period: String(period.value), orgId: String(orgId.value) })
}
</script>

<template>
  <div class="toolbar">
    <label for="rp-period">期间</label>
    <el-select id="rp-period" v-model="period" class="sel">
      <el-option v-for="p in periods" :key="p.value" :label="p.label" :value="String(p.value)" />
    </el-select>
    <label for="rp-org">组织</label>
    <el-select id="rp-org" v-model="orgId" class="sel">
      <el-option v-for="o in orgs" :key="o.value" :label="o.label" :value="String(o.value)" />
    </el-select>
    <el-button type="primary" @click="onQuery">查询</el-button>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
  padding: var(--erp-space-sm) var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.toolbar label {
  color: var(--erp-text-secondary);
}

.sel {
  width: 150px;
}
</style>
