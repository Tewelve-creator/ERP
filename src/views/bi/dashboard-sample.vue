<script setup lang="ts">
import { onMounted, shallowRef } from 'vue'
import StatCard from '@/components/dashboard/StatCard.vue'
import ChartPanel from '@/components/dashboard/ChartPanel.vue'
import TodoList from '@/components/dashboard/TodoList.vue'
import { getBiDashboard, type BiDashboard } from '@/api/bi'

/**
 * BI · 仪表盘示例（P1）：复用仪表盘模式组件（StatCard/ChartPanel/TodoList）的另一组数据，
 * 演示「同一套模式组件 × 不同数据源」的基线复用规则。
 */
// shallowRef：EChartsOption 容器（任务 9 裁决模式）
const data = shallowRef<BiDashboard | null>(null)

onMounted(async () => {
  data.value = await getBiDashboard()
})
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        BI 仪表表示例：与经营驾驶舱共用同一套仪表盘模式组件，仅数据源不同（基线规则：通用组件复用）；
        自助分析能力见「自助分析」页规划说明。
      </template>
    </el-alert>

    <template v-if="data">
      <div class="stats">
        <StatCard v-for="s in data.stats" :key="s.title" v-bind="s" />
      </div>
      <div class="charts">
        <ChartPanel title="月度收入 vs 目标（万元）" :option="data.salesTrend" height="340px" />
        <ChartPanel title="商机阶段分布" :option="data.stagePie" height="340px" />
      </div>
      <TodoList :items="data.todos" />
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
