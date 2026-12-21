<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import FilterBar from '@/components/list/FilterBar.vue'
import AiSuggestionCard from '@/components/ai/AiSuggestionCard.vue'
import { adoptSuggestion, getAgents, getSuggestions, rejectSuggestion } from '@/api/ai'
import type { AiSuggestion } from '@/types/ai'
import type { FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/**
 * AI · 建议工作台：筛选（智能体/处理状态）+ 建议卡流。
 * 采纳/拒绝走共享池 api —— 与驾驶舱（任务 10）/补货页（任务 13）跨页状态一致；
 * 已停用智能体的建议被过滤，筛选项显示「已停用」标记（AI-204）。
 */
const user = useUserStore()
const list = ref<AiSuggestion[]>([])
const loading = ref(true)
const filters = ref<{ agentId?: string; status?: AiSuggestion['status'] }>({})

const fields = ref<FilterField[]>([
  { prop: 'agentId', label: '智能体', type: 'select', options: [] },
  {
    prop: 'status',
    label: '处理状态',
    type: 'select',
    options: [
      { label: '待处理', value: 'pending' },
      { label: '已采纳', value: 'adopted' },
      { label: '已拒绝', value: 'rejected' },
    ],
  },
])

async function fetchList() {
  loading.value = true
  try {
    list.value = await getSuggestions(filters.value)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const agents = await getAgents()
  const options = fields.value[0].options ?? []
  options.length = 0
  for (const a of agents) {
    options.push({ label: a.enabled ? a.name : `${a.name}（已停用）`, value: a.id })
  }
  await fetchList()
})

function onSearch(values: Record<string, unknown>) {
  filters.value = {
    agentId: typeof values.agentId === 'string' && values.agentId ? values.agentId : undefined,
    status:
      typeof values.status === 'string' && values.status
        ? (values.status as AiSuggestion['status'])
        : undefined,
  }
  void fetchList()
}

function onReset() {
  filters.value = {}
  void fetchList()
}

function patch(id: string, status: AiSuggestion['status'], reason?: string) {
  const t = list.value.find((x) => x.id === id)
  if (!t) return
  t.status = status
  if (reason) t.rejectReason = reason
}

async function onAdopt(s: AiSuggestion) {
  const ok = await adoptSuggestion(s.id)
  if (!ok) {
    ElMessage.warning('该建议已被处理（跨页共享池状态已变化），请刷新查看')
    await fetchList()
    return
  }
  patch(s.id, 'adopted')
  ElMessage.success('已采纳：草稿单据已生成，驾驶舱 / 补货页状态同步（REQ-103）')
}

async function onReject(s: AiSuggestion, reason: string) {
  await rejectSuggestion(s.id, reason)
  patch(s.id, 'rejected', reason)
  ElMessage.info('已拒绝并留痕，反馈将用于智能体优化（REQ-103）')
}
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        建议工作台与驾驶舱、补货建议页共享同一建议池（跨页状态一致）；资金类建议采纳前必须人工确认（REQ-203），
        任何路径都不会自动执行资金操作。
      </template>
    </el-alert>

    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <el-skeleton v-if="loading" :rows="5" animated />
    <template v-else>
      <p class="count-tip">共 {{ list.length }} 条建议</p>
      <el-empty v-if="!list.length" description="暂无符合条件的建议" />
      <AiSuggestionCard
        v-for="s in list"
        :key="s.id"
        :suggestion="s"
        :readonly="user.isReadonly"
        @adopt="onAdopt"
        @reject="onReject"
      />
    </template>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  max-width: 960px;
}

.count-tip {
  margin: 0;
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}
</style>
