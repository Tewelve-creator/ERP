<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getWebhooks, replayWebhook, type WebhookDelivery } from '@/api/portal'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/**
 * 开放平台 · Webhook 投递（TEN-203）：
 * 状态 tag（成功/重试中/死信）+ 尝试次数 + 最后错误；死信行「重放」→ retrying 且 attempts+1。
 */
const user = useUserStore()

const STATUS_META: Record<WebhookDelivery['status'], { label: string; tag: 'success' | 'warning' | 'danger' }> = {
  success: { label: '成功', tag: 'success' },
  retrying: { label: '重试中', tag: 'warning' },
  dead: { label: '死信', tag: 'danger' },
}

const statusOptions: DictItem[] = [
  { label: '成功', value: 'success' },
  { label: '重试中', value: 'retrying' },
  { label: '死信', value: 'dead' },
]

const fields: FilterField[] = [
  { prop: 'keyword', label: '事件名/端点', type: 'input' },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
]

const columns: ColumnDef[] = [
  { prop: 'event', label: '事件名', width: 200, fixed: 'left' },
  { prop: 'target', label: '目标端点' },
  { prop: 'status', label: '状态', width: 110 },
  { prop: 'attempts', label: '尝试次数', width: 100 },
  { prop: 'lastError', label: '最后错误', width: 300 },
  { prop: 'actions', label: '操作', width: 90, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<WebhookDelivery[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getWebhooks({ page: page.value, size: size.value, ...filters.value })
    rows.value = res.rows
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function onSearch(values: Record<string, unknown>) {
  filters.value = values
  page.value = 1
  tableRef.value?.resetPage()
  void fetchRows()
}

function onReset() {
  filters.value = {}
  page.value = 1
  tableRef.value?.resetPage()
  void fetchRows()
}

function onPageChange(p: number, s: number) {
  page.value = p
  size.value = s
  void fetchRows()
}

async function onReplay(w: WebhookDelivery) {
  try {
    const updated = await replayWebhook(w.id)
    const idx = rows.value.findIndex((x) => x.id === w.id)
    if (idx !== -1) rows.value[idx] = updated
    ElMessage.success(`已重新入队（第 ${updated.attempts} 次尝试），按指数退避重试（TEN-203）`)
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>Webhook 投递（失败指数退避重试 · 死信可人工重放 · TEN-203）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="portal-webhooks"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #event="{ row }">
        <code class="mono">{{ (row as WebhookDelivery).event }}</code>
      </template>
      <template #target="{ row }">
        <span class="target">{{ (row as WebhookDelivery).target }}</span>
      </template>
      <template #status="{ row }">
        <el-tag :type="STATUS_META[(row as WebhookDelivery).status].tag" size="small">
          {{ STATUS_META[(row as WebhookDelivery).status].label }}
        </el-tag>
      </template>
      <template #lastError="{ row }">
        <span v-if="(row as WebhookDelivery).lastError" class="error">
          {{ (row as WebhookDelivery).lastError }}
        </span>
        <span v-else>—</span>
      </template>
      <template #actions="{ row }">
        <el-tooltip
          v-if="(row as WebhookDelivery).status === 'dead'"
          :content="user.isReadonly ? '只读角色' : ''"
          :disabled="!user.isReadonly"
        >
          <el-button link type="danger" :disabled="user.isReadonly" @click="onReplay(row as WebhookDelivery)">
            重放
          </el-button>
        </el-tooltip>
        <span v-else>—</span>
      </template>
    </DataTable>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.table-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--erp-space-md);
}

.table-head h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.mono {
  font-family: var(--erp-font-mono, monospace);
  font-size: var(--erp-font-size-sm);
}

.target {
  font-size: var(--erp-font-size-sm);
  word-break: break-all;
}

.error {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-color-danger);
}
</style>
