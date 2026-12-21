<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getPurchaseOrders, type PurchaseOrder } from '@/api/scm'
import { DOC_STATUS_LABEL, type DocStatus } from '@/types/document'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'

/** 供应链 · 采购订单列表（SCM-101/104/105；差异单红标拦截，补货建议草稿置顶显示来源标记） */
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
const matchOptions: DictItem[] = [
  { label: '已匹配', value: 'matched' },
  { label: '差异拦截', value: 'diff' },
]

const fields: FilterField[] = [
  { prop: 'keyword', label: '单号/供应商', type: 'input' },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
  { prop: 'matchStatus', label: '三单匹配', type: 'select', options: matchOptions },
]

const columns: ColumnDef[] = [
  { prop: 'no', label: '单号', width: 260, fixed: 'left' },
  { prop: 'date', label: '日期', width: 110 },
  { prop: 'supplierCode', label: '供应商编码', width: 110 },
  { prop: 'supplierName', label: '供应商' },
  { prop: 'amount', label: '金额（元）', width: 140 },
  { prop: 'matchStatus', label: '三单匹配', width: 140 },
  { prop: 'status', label: '状态', width: 100 },
  { prop: 'actions', label: '操作', width: 90, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<PurchaseOrder[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getPurchaseOrders({
      page: page.value,
      size: size.value,
      ...filters.value,
    })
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

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>采购订单（三单匹配容差 ±0.5%，超差自动拦截 · SCM-105）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="scm-po"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #no="{ row }">
        <el-link type="primary" :underline="false" @click="router.push(`/scm/po/${row.id}`)">
          {{ row.no }}
        </el-link>
        <el-tag v-if="row.fromSuggestion" type="warning" size="small" class="side-tag">
          由补货建议生成
        </el-tag>
        <el-tag v-if="row.reversed" type="danger" size="small" class="side-tag">已红冲</el-tag>
      </template>
      <template #amount="{ row }">￥{{ Number(row.amount).toLocaleString() }}</template>
      <template #matchStatus="{ row }">
        <el-tag :type="row.matchStatus === 'diff' ? 'danger' : 'success'" size="small" effect="plain">
          {{
            row.matchStatus === 'diff'
              ? `差异 ￥${Number(row.diffAmount ?? 0).toLocaleString()}`
              : '已匹配'
          }}
        </el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="STATUS_TAG[row.status as DocStatus]" size="small">
          {{ DOC_STATUS_LABEL[row.status as DocStatus] }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button link type="primary" @click="router.push(`/scm/po/${row.id}`)">详情</el-button>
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

.side-tag {
  margin-left: var(--erp-space-xs);
}
</style>
