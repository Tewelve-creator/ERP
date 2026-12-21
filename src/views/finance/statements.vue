<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import ReportToolbar from '@/components/report/ReportToolbar.vue'
import ReportTable from '@/components/report/ReportTable.vue'
import { getStatement, type ReportData, type StatementKind } from '@/api/finance'
import type { DictItem } from '@/types/common'

/** 财务 · 三大报表（FIN-501：资产负债表 / 利润表 / 现金流量表，自动生成） */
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

const kind = ref<StatementKind>('balance')
const period = ref('2026-12')
const orgId = ref('group')
const report = ref<ReportData | null>(null)
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    report.value = await getStatement(kind.value, period.value, orgId.value)
  } finally {
    loading.value = false
  }
}

function onQuery(v: { period: string; orgId: string }) {
  period.value = v.period
  orgId.value = v.orgId
  void load()
}

watch(kind, load)
onMounted(load)
</script>

<template>
  <div class="page">
    <div class="head">
      <h2>财务报表（按模板自动出数 · 多组织合并见 FIN-502）</h2>
    </div>

    <el-tabs v-model="kind" class="tabs">
      <el-tab-pane label="资产负债表" name="balance" />
      <el-tab-pane label="利润表" name="income" />
      <el-tab-pane label="现金流量表" name="cashflow" />
    </el-tabs>

    <ReportToolbar :periods="periods" :orgs="orgs" @query="onQuery" />

    <div v-loading="loading">
      <ReportTable
        v-if="report"
        :columns="report.columns"
        :rows="report.rows"
        :summary-row="report.summaryRow"
      />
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

.tabs {
  padding: 0 var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}
</style>
