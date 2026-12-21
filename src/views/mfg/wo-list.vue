<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getWorkOrders, type WorkOrder } from '@/api/mfg'
import { DOC_STATUS_LABEL, type DocStatus } from '@/types/document'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'

/** 生产 · 工单列表（P1 列表页标准复用；报工进度列 = reported/planned） */
const router = useRouter()

const STATUS_TAG: Record<DocStatus, 'info' | 'warning' | 'primary' | 'success'> = {
  draft: 'info',
  pending: 'warning',
  approved: 'primary',
  posted: 'success',
  closed: 'info',
}

const statusOptions: DictItem[] = (Object.keys(DOC_STATUS_LABEL) as DocStatus[]).map((k) => ({
  label: DOC_STATUS_LABEL[k],
  value: k,
}))

const fields: FilterField[] = [
  { prop: 'keyword', label: '工单号/产品', type: 'input' },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
]

const columns: ColumnDef[] = [
  { prop: 'no', label: '工单号', width: 160, fixed: 'left' },
  { prop: 'productName', label: '产品' },
  { prop: 'plannedQty', label: '计划数量', width: 110 },
  { prop: 'progress', label: '报工进度', width: 200 },
  { prop: 'status', label: '状态', width: 100 },
  { prop: 'actions', label: '操作', width: 90, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<WorkOrder[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getWorkOrders({ page: page.value, size: size.value, ...filters.value })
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

function pct(w: WorkOrder): number {
  return w.plannedQty > 0 ? Math.round((w.reportedQty / w.plannedQty) * 100) : 0
}

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>生产工单（下达后可报工，报工数量以计划量为上限）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="mfg-wo"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #no="{ row }">
        <el-link
          type="primary"
          :underline="false"
          @click="router.push(`/mfg/work-order/${(row as WorkOrder).id}`)"
        >
          {{ (row as WorkOrder).no }}
        </el-link>
      </template>
      <template #progress="{ row }">
        <div class="progress-cell">
          <el-progress
            :percentage="pct(row as WorkOrder)"
            :stroke-width="8"
            :status="pct(row as WorkOrder) >= 100 ? 'success' : undefined"
          />
          <span class="qty">{{ (row as WorkOrder).reportedQty }} / {{ (row as WorkOrder).plannedQty }}</span>
        </div>
      </template>
      <template #status="{ row }">
        <el-tag :type="STATUS_TAG[(row as WorkOrder).status]" size="small">
          {{ DOC_STATUS_LABEL[(row as WorkOrder).status] }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button
          link
          type="primary"
          @click="router.push(`/mfg/work-order/${(row as WorkOrder).id}`)"
        >
          详情
        </el-button>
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

.table-head h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.progress-cell {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
}

.progress-cell .el-progress {
  flex: 1;
}

.qty {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
  white-space: nowrap;
}
</style>
