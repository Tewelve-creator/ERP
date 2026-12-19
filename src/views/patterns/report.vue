<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import ReportToolbar from '@/components/report/ReportToolbar.vue'
import ReportTable from '@/components/report/ReportTable.vue'
import { getPatternReport, type PatternReport } from '@/api/patterns'
import type { DictItem } from '@/types/common'

/** 模式演示 · 报表页（README 模式索引 #5）：期间/组织维度选择 → 表格重新出数 + 固定合计行 */
const periods: DictItem[] = [
  { label: '2026 年 12 月', value: '2026-12' },
  { label: '2026 年 11 月', value: '2026-11' },
  { label: '2026 年 Q4', value: '2026-Q4' },
  { label: '2026 年度', value: '2026-FY' },
]
const orgs: DictItem[] = [
  { label: '集团总部', value: 'group' },
  { label: '苏州工厂', value: 'suzhou' },
  { label: '上海销售公司', value: 'shanghai' },
]

const report = ref<PatternReport | null>(null)
const loading = ref(false)

async function onQuery(v: { period: string; orgId: string }) {
  loading.value = true
  try {
    report.value = await getPatternReport(v.period, v.orgId)
  } finally {
    loading.value = false
  }
}

function onExport() {
  ElMessage.info('原型演示：报表导出为示意入口')
}

onMounted(() => onQuery({ period: '2026-12', orgId: 'group' }))
</script>

<template>
  <div class="page">
    <div class="head">
      <h2>报表页模式 · 演示（收入成本毛利）</h2>
      <el-button @click="onExport">
        <el-icon><component :is="'Download'" /></el-icon>
        导出
      </el-button>
    </div>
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

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.head h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}
</style>
