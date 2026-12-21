<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AiSuggestionCard from '@/components/ai/AiSuggestionCard.vue'
import { adoptSuggestion, rejectSuggestion } from '@/api/ai'
import { createPoFromSuggestion, getReplenishSuggestions } from '@/api/scm'
import type { AiSuggestion } from '@/types/ai'
import { useUserStore } from '@/stores/user'

/**
 * 供应链 · 补货建议（SCM-106 / REQ-103）：
 * 共享池 inventory-alert 智能体建议（与工作台/AI 中心跨页一致）；
 * 采纳 → 生成采购订单草稿置顶列表 + 跳转 /scm/po，仍需人工审批提交。
 */
const router = useRouter()
const user = useUserStore()
const list = ref<AiSuggestion[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    list.value = await getReplenishSuggestions()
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

async function onAdopt(s: AiSuggestion) {
  try {
    const po = await createPoFromSuggestion(s)
    await adoptSuggestion(s.id)
    patch(s.id, 'adopted')
    ElMessage.success(`已生成采购订单草稿 ${po.no}（由补货建议生成），请人工审批提交`)
    void router.push('/scm/po')
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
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
        补货建议由「库存异常预警」智能体基于库存四维量、日均消耗与采购交期自动生成（SCM-106）；
        采纳仅生成采购订单<strong>草稿</strong>，仍需人工审批提交（REQ-103），系统不自动执行采购。
      </template>
    </el-alert>

    <el-skeleton v-if="loading" :rows="4" animated />
    <el-empty v-else-if="!list.length" description="暂无补货建议" />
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
