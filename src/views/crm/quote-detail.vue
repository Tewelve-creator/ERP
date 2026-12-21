<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import DetailTable from '@/components/doc/DetailTable.vue'
import { applyQuoteAction, convertQuoteToSo, getQuote, type Quote } from '@/api/crm'
import type { DocActionKey } from '@/api/doc-flow'
import { useUserStore } from '@/stores/user'
import type { DocLine } from '@/types/document'

/**
 * CRM · 报价单详情（单据页模式 + DEV-CRM-02 承接）：
 * approved 状态可「转销售订单」→ 生成 SO 草稿写入 SCM 共享池并跳转。
 */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const id = String(route.params.id)
const doc = ref<Quote | null>(null)
const loadError = ref('')
const converting = ref(false)

const canConvert = computed(() => doc.value?.status === 'approved' && !user.isReadonly)

onMounted(async () => {
  try {
    doc.value = await getQuote(id)
  } catch (e) {
    loadError.value = (e as Error).message
  }
})

async function onAction(key: DocActionKey, comment?: string) {
  if (!doc.value) return
  try {
    const lines = doc.value.lines // 保留草稿期本地明细编辑
    doc.value = { ...(await applyQuoteAction(id, key, comment)), lines }
    ElMessage.success('状态已流转')
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

function onLines(lines: DocLine[]) {
  if (!doc.value) return
  doc.value = { ...doc.value, lines }
}

async function onConvert() {
  if (!doc.value) return
  converting.value = true
  try {
    const so = await convertQuoteToSo(doc.value.id)
    ElMessage.success(`已生成销售订单草稿 ${so.no}（DEV-CRM-02 承接）`)
    void router.push(`/scm/so/${so.id}`)
  } catch (e) {
    ElMessage.error((e as Error).message)
  } finally {
    converting.value = false
  }
}
</script>

<template>
  <div class="page">
    <el-page-header class="head" @back="router.push('/crm/opportunity')">
      <template #content>
        <span class="title">{{ doc ? doc.no : '报价单' }}</span>
      </template>
      <template #extra>
        <el-tooltip
          :content="
            user.isReadonly
              ? '只读角色'
              : doc && doc.status !== 'approved'
                ? '仅已审核报价单可转销售订单'
                : ''
          "
          :disabled="canConvert"
        >
          <el-button
            type="primary"
            :disabled="!canConvert"
            :loading="converting"
            @click="onConvert"
          >
            转销售订单
          </el-button>
        </el-tooltip>
      </template>
    </el-page-header>

    <el-empty v-if="loadError" :description="loadError">
      <el-button type="primary" @click="router.push('/crm/opportunity')">返回商机看板</el-button>
    </el-empty>

    <template v-else-if="doc">
      <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

      <el-descriptions :column="3" border class="desc">
        <el-descriptions-item label="报价单号">{{ doc.no }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ doc.customerName }}</el-descriptions-item>
        <el-descriptions-item label="报价金额">￥{{ doc.amount.toLocaleString() }}</el-descriptions-item>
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
