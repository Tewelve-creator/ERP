<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import DetailTable from '@/components/doc/DetailTable.vue'
import {
  applySoAction,
  getDeliveriesBySoNo,
  getSalesOrder,
  type DeliveryNote,
  type SalesOrder,
} from '@/api/scm'
import type { DocActionKey } from '@/api/doc-flow'
import { useUserStore } from '@/stores/user'
import type { DocLine } from '@/types/document'

/**
 * 供应链 · 销售订单详情（单据页模式 + 信用占用提示 SCM-203）。
 * creditUsed/creditLimit > 80% → warning「客户信用额度占用 {x}%」。
 * 无 SO 列表页：入口 = 全局搜索 / 发货单回链，返回用 router.back()。
 */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const id = String(route.params.id)
const doc = ref<SalesOrder | null>(null)
const deliveries = ref<DeliveryNote[]>([])
const loadError = ref('')

const creditPct = computed(() =>
  doc.value && doc.value.creditLimit > 0
    ? Math.round((doc.value.creditUsed / doc.value.creditLimit) * 100)
    : 0,
)

onMounted(async () => {
  try {
    doc.value = await getSalesOrder(id)
    deliveries.value = await getDeliveriesBySoNo(doc.value.no)
  } catch (e) {
    loadError.value = (e as Error).message
  }
})

async function onAction(key: DocActionKey, comment?: string) {
  if (!doc.value) return
  try {
    const lines = doc.value.lines // 保留草稿期本地明细编辑
    doc.value = { ...(await applySoAction(id, key, comment)), lines }
    ElMessage.success(key === 'reverse' ? '已红冲，保留与原单据关联' : '状态已流转')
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
    <el-page-header class="head" @back="router.back()">
      <template #content>
        <span class="title">{{ doc ? doc.no : '销售订单详情' }}</span>
      </template>
    </el-page-header>

    <el-empty v-if="loadError" :description="loadError">
      <el-button type="primary" @click="router.push('/workbench')">返回工作台</el-button>
    </el-empty>

    <template v-else-if="doc">
      <!-- SCM-203 信用占用预警 -->
      <el-alert v-if="creditPct > 80" type="warning" :closable="false" show-icon>
        <template #title>
          客户信用额度占用 {{ creditPct }}%：发货/开票将触发额度校验，超限拦截或升级审批（SCM-203）。
        </template>
      </el-alert>

      <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

      <el-descriptions :column="4" border class="desc">
        <el-descriptions-item label="单号">{{ doc.no }}</el-descriptions-item>
        <el-descriptions-item label="日期">{{ doc.date }}</el-descriptions-item>
        <el-descriptions-item label="客户">
          {{ doc.customerName }}（{{ doc.customerCode }}）
        </el-descriptions-item>
        <el-descriptions-item label="金额">￥{{ doc.amount.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="信用额度">
          ￥{{ doc.creditLimit.toLocaleString() }}
        </el-descriptions-item>
        <el-descriptions-item label="已占用">
          <span :class="{ over: creditPct > 80 }">
            ￥{{ doc.creditUsed.toLocaleString() }}（{{ creditPct }}%）
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="关联发货单" :span="2">
          <template v-if="deliveries.length">
            <el-link
              v-for="d in deliveries"
              :key="d.id"
              type="primary"
              :underline="false"
              class="dl-link"
              @click="router.push(`/scm/delivery/${d.id}`)"
            >
              {{ d.no }} →
            </el-link>
          </template>
          <span v-else>暂无发货</span>
        </el-descriptions-item>
      </el-descriptions>

      <el-progress
        :percentage="Math.min(creditPct, 100)"
        :stroke-width="10"
        :status="creditPct > 80 ? 'exception' : undefined"
        class="credit-bar"
      />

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

.over {
  color: var(--erp-color-danger);
  font-weight: 600;
}

.dl-link {
  margin-right: var(--erp-space-md);
}

.credit-bar {
  padding: var(--erp-space-sm) var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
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
