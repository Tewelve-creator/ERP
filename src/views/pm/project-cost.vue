<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import ReportToolbar from '@/components/report/ReportToolbar.vue'
import ChartPanel from '@/components/dashboard/ChartPanel.vue'
import StatCard from '@/components/dashboard/StatCard.vue'
import { getProjectCost, PM_COST_CENTERS, type ProjectCost, type ProjectCostPoint } from '@/api/pm'
import type { EChartsOption } from 'echarts'
import type { DictItem } from '@/types/common'

/**
 * 项目 · 预算与成本（FIN-203/REQ-402：成本按天归集到项目/订单/成本中心）：
 * ReportToolbar（期间 × 组织维度=成本中心）+ 按天成本折线 + 预算/实际 StatCard + 口径说明。
 */
const route = useRoute()
const router = useRouter()
const id = String(route.params.id)

const periods: DictItem[] = [
  { label: '全部（12-01 起）', value: 'all' },
  { label: '近 14 天', value: '14d' },
  { label: '近 7 天', value: '7d' },
]
const orgs: DictItem[] = [
  { label: '全部成本中心', value: 'all' },
  ...PM_COST_CENTERS.map((c) => ({ label: c, value: c })),
]

// shallowRef：EChartsOption 容器（任务 9 裁决模式）
const data = shallowRef<ProjectCost | null>(null)
const loadError = shallowRef('')
const period = shallowRef('all')
const costCenter = shallowRef('all')

const filtered = computed<ProjectCostPoint[]>(() => {
  const daily = data.value?.daily ?? []
  let rows = daily
  if (period.value === '7d') rows = rows.slice(-7)
  else if (period.value === '14d') rows = rows.slice(-14)
  if (costCenter.value !== 'all') rows = rows.filter((r) => r.costCenter === costCenter.value)
  return rows
})

const filteredSum = computed(() => filtered.value.reduce((s, r) => s + r.cost, 0))

const costTrend = computed<EChartsOption | null>(() => {
  if (!data.value || filtered.value.length === 0) return null
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 70, right: 24, top: 40, bottom: 32 },
    xAxis: { type: 'category', data: filtered.value.map((r) => r.date.slice(5)) },
    yAxis: { type: 'value', name: '元/天' },
    series: [
      {
        name: '按天成本',
        type: 'line',
        smooth: true,
        areaStyle: { opacity: 0.15 },
        itemStyle: { color: '#409eff' },
        data: filtered.value.map((r) => r.cost),
      },
    ],
  }
})

const usagePct = computed(() =>
  data.value && data.value.budget > 0
    ? Math.round((data.value.actualCost / data.value.budget) * 100)
    : 0,
)

function onQuery(v: { period: string; orgId: string }) {
  period.value = v.period
  costCenter.value = v.orgId
}

function onExport() {
  ElMessage.info('原型演示：成本报表导出为示意入口')
}

onMounted(async () => {
  try {
    data.value = await getProjectCost(id)
  } catch (e) {
    loadError.value = (e as Error).message
  }
})
</script>

<template>
  <div class="page">
    <el-page-header class="head" @back="router.push('/pm/project')">
      <template #content>
        <span class="title">预算与成本 · {{ id.toUpperCase() }}</span>
      </template>
      <template #extra>
        <el-button @click="onExport">导出</el-button>
      </template>
    </el-page-header>

    <el-empty v-if="loadError" :description="loadError">
      <el-button type="primary" @click="router.push('/pm/project')">返回项目列表</el-button>
    </el-empty>

    <template v-else-if="data">
      <el-alert type="info" :closable="false" show-icon>
        <template #title>
          口径说明：成本按天归集到项目 / 订单 / 成本中心（FIN-203 / REQ-402）；
          工具栏「组织」维度本页语义为<strong>成本中心</strong>（复用报表模式组件）。
        </template>
      </el-alert>

      <ReportToolbar :periods="periods" :orgs="orgs" @query="onQuery" />

      <div class="stats">
        <StatCard title="项目预算" :value="`￥${data.budget.toLocaleString()}`" />
        <StatCard
          title="实际成本（累计）"
          :value="`￥${data.actualCost.toLocaleString()}`"
          :trend="usagePct >= 90 ? 90 : undefined"
        />
        <StatCard
          title="预算占用率"
          :value="`${usagePct}%`"
          :trend="usagePct >= 90 ? usagePct : -usagePct"
        />
        <StatCard title="当前筛选合计" :value="`￥${filteredSum.toLocaleString()}`" />
      </div>

      <ChartPanel title="按天成本归集（折线）" :option="costTrend" height="340px" />
    </template>
    <el-skeleton v-else :rows="8" animated />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.head {
  padding: var(--erp-space-sm) var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.title {
  font-size: var(--erp-font-size-lg);
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--erp-space-md);
}
</style>
