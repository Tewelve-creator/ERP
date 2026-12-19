<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AiSuggestionCard from '@/components/ai/AiSuggestionCard.vue'
import { getPatternSuggestions } from '@/api/patterns'
import type { AiSuggestion } from '@/types/ai'
import { useUserStore } from '@/stores/user'

/**
 * 模式演示 · AI 建议卡（README 模式索引 #6）：
 * 溯源展开 → 采纳生成单据草稿并跳转 → 拒绝必填原因；资金类必走人工确认。
 */
const router = useRouter()
const user = useUserStore()
const list = ref<AiSuggestion[]>([])

onMounted(async () => {
  list.value = await getPatternSuggestions()
})

function onAdopt(s: AiSuggestion) {
  const target = list.value.find((x) => x.id === s.id)
  if (!target) return
  target.status = 'adopted'
  if (s.targetRoute) {
    ElMessage.success('已生成草稿单据')
    void router.push(s.targetRoute)
  }
}

function onReject(s: AiSuggestion, reason: string) {
  const target = list.value.find((x) => x.id === s.id)
  if (!target) return
  target.status = 'rejected'
  target.rejectReason = reason
  ElMessage.info('已拒绝并留痕，反馈将用于智能体优化（REQ-103）')
}
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon class="intro">
      <template #title>
        AI 建议卡模式：决策建议可溯源（REQ-102）、采纳/拒绝闭环留痕（REQ-103）；资金类建议仅可生成待审单据，
        必须人工确认（REQ-203 / AG3），系统绝不自动执行资金操作。
      </template>
    </el-alert>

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
