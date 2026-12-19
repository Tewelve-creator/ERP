<script setup lang="ts">
import { computed } from 'vue'
import { ElMessageBox } from 'element-plus'
import type { DocStatus } from '@/types/document'
import type { DocActionKey } from '@/api/patterns'

/**
 * 单据页模式 · 操作按钮区（状态-按钮矩阵，计划任务 7 钉死）：
 * draft→[提交]；pending→[审核,驳回(需填意见)]；approved→[过账]；
 * posted→[红冲(danger,二次确认),关闭]；closed / reversed→[]（审查重点 4：终态无任何可点操作）。
 * readonly → 全部禁用并显示「只读角色」。
 */
const props = defineProps<{ status: DocStatus; reversed?: boolean; readonly?: boolean }>()
const emit = defineEmits<{ action: [key: DocActionKey, comment?: string] }>()

const ACTION_LABEL: Record<DocActionKey, string> = {
  submit: '提交',
  approve: '审核',
  reject: '驳回',
  post: '过账',
  reverse: '红冲',
  close: '关闭',
}

const visibleActions = computed<DocActionKey[]>(() => {
  if (props.readonly || props.reversed) return []
  switch (props.status) {
    case 'draft':
      return ['submit']
    case 'pending':
      return ['approve', 'reject']
    case 'approved':
      return ['post']
    case 'posted':
      return ['reverse', 'close']
    default:
      return [] // closed：终态
  }
})

async function onClick(key: DocActionKey) {
  if (key === 'reverse') {
    try {
      await ElMessageBox.confirm(
        '红冲后保留原单据与红冲单据的关联，禁止直接删除已过账单据（FIN-003）。确认红冲？',
        '红冲二次确认',
        { type: 'warning', confirmButtonText: '确认红冲', cancelButtonText: '取消' },
      )
    } catch {
      return // 取消
    }
    emit('action', 'reverse')
    return
  }
  if (key === 'reject') {
    try {
      const { value } = await ElMessageBox.prompt('驳回意见（必填，将记入时间轴留痕）', '驳回', {
        inputType: 'textarea',
        inputValidator: (v: string) => (v && v.trim() ? true : '驳回意见不能为空'),
        confirmButtonText: '确认驳回',
        cancelButtonText: '取消',
      })
      emit('action', 'reject', value.trim())
    } catch {
      return // 取消
    }
    return
  }
  emit('action', key)
}
</script>

<template>
  <div class="actions" role="toolbar" aria-label="单据操作">
    <template v-if="visibleActions.length > 0">
      <el-button
        v-for="key in visibleActions"
        :key="key"
        :type="key === 'reverse' ? 'danger' : key === 'submit' || key === 'approve' || key === 'post' ? 'primary' : 'default'"
        @click="onClick(key)"
      >
        {{ ACTION_LABEL[key] }}
      </el-button>
    </template>
    <el-tag v-else-if="readonly" type="info" size="small">只读角色 · 不可操作</el-tag>
    <el-tag v-else type="info" size="small">当前状态无可用操作（终态）</el-tag>
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  gap: var(--erp-space-sm);
}
</style>
