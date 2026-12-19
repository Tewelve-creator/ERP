<script setup lang="ts">
import { ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import TracePanel from './TracePanel.vue'
import RejectDialog from './RejectDialog.vue'
import type { AiSuggestion } from '@/types/ai'

/**
 * AI 建议卡片（差异化重点组件；REQ-101~103 / REQ-203 / AG3）：
 * - fundRelated=true → 头部 danger 标签「资金类 · 需人工确认（双人复核）」，
 *   采纳前必弹确认对话框，取消则无任何变化（审查重点 5）。
 * - 采纳/拒绝由父页面更新状态（emit）；targetRoute 跳转由父页面处理。
 * - status ≠ pending → 按钮区替换为结果标记（已采纳 / 已拒绝+原因）。
 */
const props = defineProps<{ suggestion: AiSuggestion; readonly?: boolean }>()
const emit = defineEmits<{
  adopt: [s: AiSuggestion]
  reject: [s: AiSuggestion, reason: string]
}>()

const traceOpen = ref(false)
const rejectVisible = ref(false)

async function onAdopt() {
  if (props.readonly) return
  if (props.suggestion.fundRelated) {
    try {
      await ElMessageBox.confirm(
        '资金类操作需人工确认（双人复核）。确认采纳该建议并生成待审单据？',
        '人工确认',
        { type: 'warning', confirmButtonText: '确认采纳', cancelButtonText: '取消' },
      )
    } catch {
      return // 取消：无任何变化
    }
  }
  emit('adopt', props.suggestion)
}

function onRejectConfirm(reason: string) {
  emit('reject', props.suggestion, reason)
}
</script>

<template>
  <article class="card">
    <header class="head">
      <div class="tags">
        <el-tag size="small" effect="plain">{{ suggestion.agentName }}</el-tag>
        <el-tag v-if="suggestion.fundRelated" size="small" type="danger" effect="dark">
          资金类 · 需人工确认（双人复核）
        </el-tag>
      </div>
      <strong class="title">{{ suggestion.title }}</strong>
      <time class="time">{{ suggestion.createdAt }}</time>
    </header>

    <p class="conclusion">{{ suggestion.conclusion }}</p>

    <TracePanel v-if="traceOpen" :traces="suggestion.traces" />

    <footer class="foot">
      <el-button text type="primary" @click="traceOpen = !traceOpen">
        {{ traceOpen ? '收起依据' : '查看依据' }}
      </el-button>

      <template v-if="suggestion.status === 'pending'">
        <el-tooltip :content="readonly ? '只读角色' : ''" :disabled="!readonly">
          <el-button type="primary" :disabled="readonly" @click="onAdopt">采纳</el-button>
        </el-tooltip>
        <el-tooltip :content="readonly ? '只读角色' : ''" :disabled="!readonly">
          <el-button :disabled="readonly" @click="rejectVisible = true">拒绝</el-button>
        </el-tooltip>
      </template>
      <template v-else-if="suggestion.status === 'adopted'">
        <el-tag type="success" size="small">已采纳 ✓</el-tag>
      </template>
      <template v-else>
        <el-tag type="info" size="small">已拒绝</el-tag>
        <span class="reason">原因：{{ suggestion.rejectReason }}</span>
      </template>
    </footer>

    <RejectDialog v-model:visible="rejectVisible" @confirm="onRejectConfirm" />
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-sm);
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--erp-space-sm);
}

.tags {
  display: flex;
  gap: var(--erp-space-xs);
}

.title {
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.time {
  margin-left: auto;
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.conclusion {
  margin: 0;
  color: var(--erp-text-primary);
  line-height: 1.6;
}

.foot {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
}

.reason {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}
</style>
