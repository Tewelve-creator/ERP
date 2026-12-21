<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AiSuggestionCard from '@/components/ai/AiSuggestionCard.vue'
import { getScheduleSuggestions } from '@/api/mfg'
import type { AiSuggestion } from '@/types/ai'
import { useUserStore } from '@/stores/user'

/**
 * 生产 · 排产建议（REQ-101 溯源含产能数据依据）：
 * scheduler 静态池（不在 AI 中心首批 5 智能体内）；NG2 页头声明不做 APS 优化。
 */
const router = useRouter()
const user = useUserStore()
const list = ref<AiSuggestion[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    list.value = await getScheduleSuggestions()
  } finally {
    loading.value = false
  }
})

function patch(id: string, status: AiSuggestion['status'], reason?: string) {
  const t = list.value.find((x) => x.id === id)
  if (!t) return
  t.status = status
  if (reason) t.rejectReason = reason
}

function onAdopt(s: AiSuggestion) {
  patch(s.id, 'adopted')
  ElMessage.success('排产建议已采纳：下一轮排产按建议调整（演示口径，不自动修改工单）')
  if (s.targetRoute) void router.push(s.targetRoute)
}

function onReject(s: AiSuggestion, reason: string) {
  patch(s.id, 'rejected', reason)
  ElMessage.info('已拒绝并留痕，反馈将用于排产规则优化（REQ-103）')
}
</script>

<template>
  <div class="page">
    <el-alert type="warning" :closable="false" show-icon>
      <template #title>
        范围声明（NG2）：本原型<strong>不实现 APS 有限产能优化求解</strong>；排产建议 =
        产能负载数据 + 排产规则的建议卡演示，采纳/拒绝留痕闭环与 AI 中心同一套交互（REQ-101/103）。
      </template>
    </el-alert>

    <el-skeleton v-if="loading" :rows="4" animated />
    <el-empty v-else-if="!list.length" description="暂无排产建议" />
    <AiSuggestionCard
      v-for="s in list"
      :key="s.id"
      :suggestion="s"
      :readonly="user.isReadonly"
      @adopt="onAdopt"
      @reject="onReject"
    />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  max-width: 900px;
}
</style>
