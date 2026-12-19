<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import ReportToolbar from '@/components/report/ReportToolbar.vue'
import ReportTable from '@/components/report/ReportTable.vue'
import { getAging, type AgingRow } from '@/api/finance'
import type { ColumnDef, DictItem } from '@/types/common'

/** 财务 · 应收账龄分析（FIN-104：多维账龄分桶，90+ 红色预警） */
const periods: DictItem[] = [
  { label: '2026 年 12 月', value: '2026-12' },
  { label: '2026 年 11 月', value: '2026-11' },
  { label: '2026 年 Q4', value: '2026-Q4' },
]
const orgs: DictItem[] = [
  { label: '集团总部', value: 'group' },
  { label: '苏州工厂', value: 'suzhou' },
  { label: '上海销售公司', value: 'shanghai' },
]

const columns: ColumnDef[] = [
  { prop: 'partyName', label: '客户', width: 240 },
  { prop: 'notDue', label: '未到期' },
  { prop: 'd0_30', label: '0-30 天' },
  { prop: 'd31_60', label: '31-60 天' },
  { prop: 'd61_90', label: '61-90 天' },
  { prop: 'd90p', label: '90 天以上' },
  { prop: 'total', label: '合计' },
]

const rows = ref<AgingRow[]>([])
const loading = ref(false)

const summaryRow = computed<Record<string, unknown>>(() => {
  const sum = (f: (r: AgingRow) => number) => rows.value.reduce((s, r) => s + f(r), 0)
  return {
    partyName: '合计',
    notDue: sum((r) => r.notDue).toLocaleString(),
    d0_30: sum((r) => r.d0_30).toLocaleString(),
    d31_60: sum((r) => r.d31_60).toLocaleString(),
    d61_90: sum((r) => r.d61_90).toLocaleString(),
    d90p: sum((r) => r.d90p).toLocaleString(),
    total: sum((r) => r.total).toLocaleString(),
  }
})

async function onQuery(v: { period: string; orgId: string }) {
  loading.value = true
  try {
    rows.value = await getAging(v.period, v.orgId)
  } finally {
    loading.value = false
  }
}

onMounted(() => onQuery({ period: '2026-12', orgId: 'group' }))
</script>

<template>
  <div class="page">
    <div class="head">
      <h2>应收账龄分析（逾期预警与催收工作台数据源 · FIN-104）</h2>
    </div>
    <ReportToolbar :periods="periods" :orgs="orgs" @query="onQuery" />
    <div v-loading="loading">
      <ReportTable :columns="columns" :rows="rows" :summary-row="summaryRow">
        <template #d90p="{ row }">
          <span :class="{ danger: Number(row.d90p) > 0 }">{{ Number(row.d90p).toLocaleString() }}</span>
        </template>
        <template #notDue="{ row }">{{ Number(row.notDue).toLocaleString() }}</template>
        <template #d0_30="{ row }">{{ Number(row.d0_30).toLocaleString() }}</template>
        <template #d31_60="{ row }">{{ Number(row.d31_60).toLocaleString() }}</template>
        <template #d61_90="{ row }">{{ Number(row.d61_90).toLocaleString() }}</template>
        <template #total="{ row }">
          <strong>{{ Number(row.total).toLocaleString() }}</strong>
        </template>
      </ReportTable>
    </div>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.head h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.danger {
  color: var(--erp-color-danger);
  font-weight: 600;
}
</style>
