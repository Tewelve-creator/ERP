<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import DetailTable from '@/components/doc/DetailTable.vue'
import { applyPoAction, getPurchaseOrder, type PurchaseOrder } from '@/api/scm'
import type { DocActionKey } from '@/api/doc-flow'
import { useUserStore } from '@/stores/user'
import type { DocLine } from '@/types/document'

/**
 * 供应链 · 采购订单详情（单据页模式 + 三单匹配拦截横幅 SCM-105）。
 * matchStatus='diff' → warning 横幅 + 「前往差异工作台」跳 /ai/suggestions。
 */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const id = String(route.params.id)
const doc = ref<PurchaseOrder | null>(null)
const loadError = ref('')

onMounted(async () => {
  try {
    doc.value = await getPurchaseOrder(id)
  } catch (e) {
    loadError.value = (e as Error).message
  }
})

async function onAction(key: DocActionKey, comment?: string) {
  if (!doc.value) return
  try {
    const lines = doc.value.lines // 保留草稿期本地明细编辑
    doc.value = { ...(await applyPoAction(id, key, comment)), lines }
    ElMessage.success(key === 'reverse' ? '已红冲，保留与原单据关联' : '状态已流转，列表同步')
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
  <div class="page">
    <el-page-header class="head" @back="router.push('/scm/po')">
      <template #content>
        <span class="title">{{ doc ? doc.no : '采购订单详情' }}</span>
      </template>
    </el-page-header>

    <el-empty v-if="loadError" :description="loadError">
      <el-button type="primary" @click="router.push('/scm/po')">返回采购订单列表</el-button>
    </el-empty>

    <template v-else-if="doc">
      <!-- SCM-105 三单匹配差异拦截 -->
      <el-alert v-if="doc.matchStatus === 'diff'" type="warning" :closable="false" show-icon>
        <template #title>
          <span class="banner">
            三单匹配差异：发票金额与收货不一致（差异
            ￥{{ Number(doc.diffAmount ?? 0).toLocaleString() }}），已拦截待人工处理。
            <el-button type="warning" size="small" @click="router.push('/ai/suggestions')">
              前往差异工作台
            </el-button>
          </span>
        </template>
      </el-alert>

      <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

      <el-descriptions :column="4" border class="desc">
        <el-descriptions-item label="单号">{{ doc.no }}</el-descriptions-item>
        <el-descriptions-item label="日期">{{ doc.date }}</el-descriptions-item>
        <el-descriptions-item label="供应商">
          {{ doc.supplierName }}（{{ doc.supplierCode }}）
        </el-descriptions-item>
        <el-descriptions-item label="金额">￥{{ doc.amount.toLocaleString() }}</el-descriptions-item>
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

.head,
.desc {
  background: var(--erp-bg-card);
  border-radius: var(--erp-radius-md);
}

.head {
  padding: var(--erp-space-sm) var(--erp-space-md);
  border: 1px solid var(--erp-border-color);
}

.title {
  font-size: var(--erp-font-size-lg);
}

.banner {
  display: inline-flex;
  align-items: center;
  gap: var(--erp-space-sm);
  flex-wrap: wrap;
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
