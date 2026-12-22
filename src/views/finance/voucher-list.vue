<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getVouchers, type Voucher } from '@/api/finance'
import { DOC_STATUS_LABEL, type DocStatus } from '@/types/document'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 财务 · 凭证管理列表（FIN-001~004；列表页模式组装） */
const user = useUserStore()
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
const sourceOptions: DictItem[] = [
  { label: '手工', value: '手工' },
  { label: '业务单据', value: '业务单据' },
  { label: '导入', value: '导入' },
]

const fields: FilterField[] = [
  { prop: 'keyword', label: '凭证号/摘要', type: 'input' },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
  { prop: 'source', label: '来源', type: 'select', options: sourceOptions },
]

const columns: ColumnDef[] = [
  { prop: 'no', label: '凭证号', width: 170, fixed: 'left' },
  { prop: 'date', label: '日期', width: 110 },
  { prop: 'summary', label: '摘要' },
  { prop: 'debitTotal', label: '借方合计（元）', width: 150, sortable: true },
  { prop: 'sourceLabel', label: '来源', width: 100 },
  { prop: 'status', label: '状态', width: 130 },
  { prop: 'actions', label: '操作', width: 90, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<Voucher[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})
const sort = ref<{ prop: string; order: 'ascending' | 'descending' | null }>({ prop: '', order: null })

async function fetchRows() {
  loading.value = true
  try {
    const res = await getVouchers({
      page: page.value,
      size: size.value,
      ...filters.value,
      sortProp: sort.value.prop,
      sortOrder: sort.value.order,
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

function onSortChange(prop: string, order: 'ascending' | 'descending' | null) {
  sort.value = { prop, order }
  void fetchRows()
}

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>会计凭证（凭证号自动连续，缺号可审计 · FIN-002）</h2>
      <el-tooltip content="只读角色" :disabled="!user.isReadonly">
        <el-button type="primary" :disabled="user.isReadonly" @click="router.push('/finance/voucher/new')">
          手工新增凭证
        </el-button>
      </el-tooltip>
    </div>

    <DataTable
      ref="tableRef"
      table-id="fin-voucher"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
      @sort-change="onSortChange"
    >
      <template #no="{ row }">
        <el-link type="primary" :underline="false" @click="router.push(`/finance/voucher/${row.id}`)">
          {{ row.no }}
        </el-link>
        <el-tag v-if="row.reversed" type="danger" size="small" class="rev-tag">已红冲</el-tag>
      </template>
      <template #debitTotal="{ row }">￥{{ Number(row.debitTotal).toLocaleString() }}</template>
      <template #sourceLabel="{ row }">
        <el-tag size="small" effect="plain">{{ row.sourceLabel }}</el-tag>
      </template>
      <template #status="{ row }">
        <el-tag :type="STATUS_TAG[row.status as DocStatus]" size="small">
          {{ DOC_STATUS_LABEL[row.status as DocStatus] }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button link type="primary" @click="router.push(`/finance/voucher/${row.id}`)">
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

.rev-tag {
  margin-left: var(--erp-space-xs);
}
</style>
