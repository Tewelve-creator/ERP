<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import { applyWoAction, getWorkOrder, reportWork, type WorkOrder } from '@/api/mfg'
import type { DocActionKey } from '@/api/doc-flow'
import { useUserStore } from '@/stores/user'

/**
 * 生产 · 工单详情（单据页模式 + 报工弹窗）：
 * 报工数量超计划量由 api 抛错 → ElMessage 拦截；草稿/已关闭不可报工。
 */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const id = String(route.params.id)
const doc = ref<WorkOrder | null>(null)
const loadError = ref('')

const reportVisible = ref(false)
const reportQty = ref(1)
const reporting = ref(false)

const canReport = computed(
  () =>
    !!doc.value &&
    !user.isReadonly &&
    doc.value.status !== 'draft' &&
    doc.value.status !== 'closed' &&
    doc.value.reportedQty < doc.value.plannedQty,
)
const remaining = computed(() =>
  doc.value ? doc.value.plannedQty - doc.value.reportedQty : 0,
)
const pct = computed(() =>
  doc.value && doc.value.plannedQty > 0
    ? Math.round((doc.value.reportedQty / doc.value.plannedQty) * 100)
    : 0,
)

onMounted(async () => {
  try {
    doc.value = await getWorkOrder(id)
  } catch (e) {
    loadError.value = (e as Error).message
  }
})

async function onAction(key: DocActionKey, comment?: string) {
  if (!doc.value) return
  try {
    doc.value = await applyWoAction(id, key, comment)
    ElMessage.success(key === 'reverse' ? '已红冲，保留与原单据关联' : '状态已流转，列表同步')
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

function openReport() {
  reportQty.value = Math.min(remaining.value, 5)
  reportVisible.value = true
}

async function onReportConfirm() {
  if (!doc.value) return
  reporting.value = true
  try {
    doc.value = await reportWork(id, reportQty.value)
    reportVisible.value = false
    ElMessage.success(
      `报工成功：本次 ${reportQty.value}，累计 ${doc.value.reportedQty} / 计划 ${doc.value.plannedQty}`,
    )
  } catch (e) {
    // 超计划量 / 状态不允许 → 拦截提示，弹窗保持打开
    ElMessage.error((e as Error).message)
  } finally {
    reporting.value = false
  }
}
</script>

<template>
  <div class="page">
    <el-page-header class="head" @back="router.push('/mfg/work-order')">
      <template #content>
        <span class="title">{{ doc ? doc.no : '工单详情' }}</span>
      </template>
      <template #extra>
        <el-tooltip :content="user.isReadonly ? '只读角色' : ''" :disabled="!user.isReadonly">
          <el-button type="primary" :disabled="!canReport" @click="openReport">报工</el-button>
        </el-tooltip>
      </template>
    </el-page-header>

    <el-empty v-if="loadError" :description="loadError">
      <el-button type="primary" @click="router.push('/mfg/work-order')">返回工单列表</el-button>
    </el-empty>

    <template v-else-if="doc">
      <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

      <el-descriptions :column="4" border class="desc">
        <el-descriptions-item label="工单号">{{ doc.no }}</el-descriptions-item>
        <el-descriptions-item label="产品" :span="2">{{ doc.productName }}</el-descriptions-item>
        <el-descriptions-item label="计划数量">{{ doc.plannedQty }}</el-descriptions-item>
      </el-descriptions>

      <div class="body">
        <section class="main">
          <div class="report-card">
            <div class="report-head">
              <h3>报工进度</h3>
              <span class="qty">{{ doc.reportedQty }} / {{ doc.plannedQty }}（{{ pct }}%）</span>
            </div>
            <el-progress
              :percentage="pct"
              :stroke-width="14"
              :status="pct >= 100 ? 'success' : undefined"
            />
            <p class="hint">报工数量累计不得超过计划数量，超限时系统拦截（演示：试试输入大于剩余量的数字）。</p>
          </div>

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

      <el-dialog v-model="reportVisible" title="生产报工" width="440px">
        <el-form label-width="90px">
          <el-form-item label="工单">
            <span>{{ doc.no }} · {{ doc.productName }}</span>
          </el-form-item>
          <el-form-item label="剩余可报">
            <el-tag type="info" size="small">{{ remaining }}</el-tag>
          </el-form-item>
          <el-form-item label="本次数量">
            <el-input-number v-model="reportQty" :min="1" :step="1" step-strictly controls-position="right" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="reportVisible = false">取消</el-button>
          <el-button type="primary" :loading="reporting" @click="onReportConfirm">确认报工</el-button>
        </template>
      </el-dialog>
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

.report-card {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-sm);
}

.report-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.report-head h3 {
  margin: 0;
  font-size: var(--erp-font-size-base);
  color: var(--erp-text-primary);
}

.qty {
  color: var(--erp-text-secondary);
  font-size: var(--erp-font-size-sm);
}

.hint {
  margin: 0;
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
