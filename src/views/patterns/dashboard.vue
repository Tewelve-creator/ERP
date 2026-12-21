<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import StatCard from '@/components/dashboard/StatCard.vue'
import ChartPanel from '@/components/dashboard/ChartPanel.vue'
import TodoList from '@/components/dashboard/TodoList.vue'
import { getPatternDashboard, type PatternDashboard } from '@/api/patterns'

/**
 * 模式演示 · 仪表盘/工作台（README 模式索引 #4）：
 * 指标卡 + ECharts 图表 + 待办列表；「模拟无数据」开关验证空态（审查重点 3）。
 */
// shallowRef：避免 Vue 深层 UnwrapRef 把 EChartsOption 结构化展开（与 echarts graphic 递归类型冲突）
const dash = shallowRef<PatternDashboard | null>(null)
const noData = ref(false)

const revenueOpt = computed(() => (noData.value ? null : (dash.value?.revenueTrend ?? null)))
const pieOpt = computed(() => (noData.value ? null : (dash.value?.costPie ?? null)))

onMounted(async () => {
  dash.value = await getPatternDashboard()
})
</script>

<template>
  <div class="page">
    <div class="head">
      <h2>仪表盘模式 · 演示</h2>
      <div class="switch">
        <span>模拟无数据</span>
        <el-switch v-model="noData" aria-label="模拟无数据开关" />
      </div>
    </div>

    <template v-if="dash">
      <div class="stats">
        <StatCard
          v-for="s in noData ? [] : dash.stats"
          :key="s.title"
          v-bind="s"
        />
      </div>
      <div class="charts">
        <ChartPanel title="收入趋势（月度）" :option="revenueOpt" />
        <ChartPanel title="费用构成" :option="pieOpt" height="320px" />
      </div>
      <TodoList :items="noData ? [] : dash.todos" />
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
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.head h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.switch {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
  color: var(--erp-text-secondary);
  font-size: var(--erp-font-size-sm);
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--erp-space-md);
}

.charts {
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: var(--erp-space-md);
}

@media (max-width: 960px) {
  .charts {
    grid-template-columns: 1fr;
  }
}
</style>
