<script setup lang="ts">
import { onMounted, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import StatCard from '@/components/dashboard/StatCard.vue'
import ChartPanel from '@/components/dashboard/ChartPanel.vue'
import TodoList from '@/components/dashboard/TodoList.vue'
import AiSuggestionCard from '@/components/ai/AiSuggestionCard.vue'
import { getWorkbenchData, type WorkbenchData } from '@/api/workbench'
import { adoptSuggestion, rejectSuggestion } from '@/api/ai'
import { useUserStore } from '@/stores/user'
import type { AiSuggestion } from '@/types/ai'

/**
 * 工作台 · 经营驾驶舱（FIN-504）+ 待办 + AI 建议流（REQ-101）。
 * 建议采纳/拒绝走共享池 api → 与 AI 中心、补货页跨页一致。
 */
const user = useUserStore()
const router = useRouter()
// shallowRef：EChartsOption 容器（任务 9 裁决模式）
const data = shallowRef<WorkbenchData | null>(null)

onMounted(async () => {
  data.value = await getWorkbenchData()
})

function patchSuggestion(id: string, status: AiSuggestion['status'], reason?: string) {
  if (!data.value) return
  data.value = {
    ...data.value,
    suggestions: data.value.suggestions.map((x) =>
      x.id === id ? { ...x, status, rejectReason: reason } : x,
    ),
  }
}

async function onAdopt(s: AiSuggestion) {
  await adoptSuggestion(s.id)
  patchSuggestion(s.id, 'adopted')
  if (s.targetRoute) {
    ElMessage.success('已生成草稿单据')
    void router.push(s.targetRoute)
  }
}

async function onReject(s: AiSuggestion, reason: string) {
  await rejectSuggestion(s.id, reason)
  patchSuggestion(s.id, 'rejected', reason)
  ElMessage.info('已拒绝并留痕，反馈将用于智能体优化（REQ-103）')
}
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        当前以【{{ user.role?.name }}】视角浏览，菜单与操作按角色过滤；经营看板对应 FIN-504，AI
        建议对应 REQ-101~103。
      </template>
    </el-alert>

    <template v-if="data">
      <div class="stats">
        <StatCard v-for="s in data.stats" :key="s.title" v-bind="s" />
      </div>

      <div class="charts">
        <ChartPanel title="收入 / 费用趋势（月度）" :option="data.revenueTrend" />
        <ChartPanel title="费用构成" :option="data.costPie" height="320px" />
      </div>

      <div class="bottom">
        <TodoList :items="data.todos" />
        <section class="suggestions">
          <header class="sg-head">
            <h3>AI 决策建议（最新 3 条）</h3>
            <el-button text type="primary" @click="router.push('/ai/suggestions')">
              进入建议工作台 →
            </el-button>
          </header>
          <AiSuggestionCard
            v-for="s in data.suggestions"
            :key="s.id"
            :suggestion="s"
            :readonly="user.isReadonly"
            @adopt="onAdopt"
            @reject="onReject"
          />
          <el-empty v-if="data.suggestions.length === 0" description="暂无待处理建议" :image-size="60" />
        </section>
      </div>
    </template>
    <el-skeleton v-else :rows="10" animated />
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

.bottom {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: var(--erp-space-md);
  align-items: start;
}

.suggestions {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-sm);
}

.sg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sg-head h3 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

@media (max-width: 1100px) {
  .charts,
  .bottom {
    grid-template-columns: 1fr;
  }
}
</style>
