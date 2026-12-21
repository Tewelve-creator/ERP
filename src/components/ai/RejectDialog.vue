<script setup lang="ts">
import { computed, ref, watch } from 'vue'

/**
 * AI 建议卡 · 拒绝原因弹窗（REQ-103：拒绝必须留痕，确认前不可为空）。
 * 原因单选四项钉死；选「其他」时文本必填。
 */
const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ confirm: [reason: string] }>()

const REASONS = ['数据不准确', '规则不适用', '已人工处理', '其他'] as const

const reason = ref<string>('')
const otherText = ref('')

const finalReason = computed(() =>
  reason.value === '其他' ? otherText.value.trim() : reason.value,
)
const canConfirm = computed(() => finalReason.value !== '')

function onConfirm() {
  if (!canConfirm.value) return
  emit('confirm', finalReason.value)
  visible.value = false
}

watch(visible, (v) => {
  if (!v) {
    reason.value = ''
    otherText.value = ''
  }
})
</script>

<template>
  <el-dialog v-model="visible" title="拒绝建议" width="440px" :close-on-click-modal="false">
    <el-radio-group v-model="reason" class="reasons" role="radiogroup" aria-label="拒绝原因">
      <el-radio v-for="r in REASONS" :key="r" :value="r">{{ r }}</el-radio>
    </el-radio-group>
    <el-input
      v-if="reason === '其他'"
      v-model="otherText"
      type="textarea"
      :rows="3"
      maxlength="100"
      show-word-limit
      placeholder="请填写具体原因（必填，将记入反馈闭环）"
      aria-label="其他原因说明"
    />
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="danger" :disabled="!canConfirm" @click="onConfirm">确认拒绝</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.reasons {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--erp-space-xs);
  margin-bottom: var(--erp-space-md);
}
</style>
