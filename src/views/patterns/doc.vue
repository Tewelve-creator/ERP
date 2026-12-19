<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import DetailTable from '@/components/doc/DetailTable.vue'
import { getPatternDoc, transitionDoc, type DocActionKey, type PatternDoc } from '@/api/patterns'
import { useUserStore } from '@/stores/user'
import type { DocLine } from '@/types/document'

/**
 * 模式演示 · 单据页（README 模式索引 #2）：
 * 状态机条 + 单据头 + 明细编辑 + 操作矩阵 + 时间轴，全区域同源联动。
 */
const user = useUserStore()
const doc = ref<PatternDoc | null>(null)

onMounted(async () => {
  try {
    doc.value = await getPatternDoc('pd-0001')
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
})

function onAction(key: DocActionKey, comment?: string) {
  if (!doc.value) return
  try {
    doc.value = transitionDoc(doc.value, key, comment)
    ElMessage.success('状态已流转，时间轴同步更新')
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

function onLines(lines: DocLine[]) {
  if (!doc.value) return
  doc.value = { ...doc.value, lines }
}
</script>

<template>
  <div v-if="doc" class="page">
    <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

    <el-descriptions :column="4" border class="head">
      <el-descriptions-item label="单据号">{{ doc.no }}</el-descriptions-item>
      <el-descriptions-item label="单据日期">{{ doc.date }}</el-descriptions-item>
      <el-descriptions-item label="标题" :span="2">{{ doc.title }}</el-descriptions-item>
    </el-descriptions>

    <div class="body">
      <section class="main">
        <DetailTable
          :lines="doc.lines"
          :editable="!user.isReadonly && doc.status === 'draft'"
          @update:lines="onLines"
        />
        <DocActions
          :status="doc.status"
          :reversed="doc.reversed"
          :readonly="user.isReadonly"
          @action="onAction"
        />
      </section>
      <aside class="side">
        <DocTimeline :entries="doc.timeline" />
      </aside>
    </div>
  </div>
  <el-skeleton v-else :rows="6" animated />
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.head {
  background: var(--erp-bg-card);
  border-radius: var(--erp-radius-md);
}

.body {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--erp-space-md);
  align-items: start;
}

.main {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.side {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
