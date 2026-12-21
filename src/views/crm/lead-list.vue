<script setup lang="ts">
import { onMounted, ref } from 'vue'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getLeads, LEAD_STATUS_LABEL, type Lead } from '@/api/crm'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'

/** CRM · 线索管理（P1 列表页标准复用；NG3 不做营销自动化触达） */
const STATUS_TAG: Record<Lead['status'], 'primary' | 'warning' | 'success' | 'info'> = {
  new: 'primary',
  following: 'warning',
  converted: 'success',
  dropped: 'info',
}

const statusOptions: DictItem[] = (Object.keys(LEAD_STATUS_LABEL) as Lead['status'][]).map(
  (k) => ({ label: LEAD_STATUS_LABEL[k], value: k }),
)

const fields: FilterField[] = [
  { prop: 'keyword', label: '名称/来源/负责人', type: 'input' },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
]

const columns: ColumnDef[] = [
  { prop: 'name', label: '线索名称' },
  { prop: 'source', label: '来源', width: 140 },
  { prop: 'status', label: '状态', width: 110 },
  { prop: 'owner', label: '负责人', width: 160 },
  { prop: 'createdAt', label: '创建日期', width: 120 },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<Lead[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getLeads({ page: page.value, size: size.value, ...filters.value })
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
      <h2>线索管理（来源 → 跟进 → 转化漏斗，P1 数据简化）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="crm-lead"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #status="{ row }">
        <el-tag :type="STATUS_TAG[(row as Lead).status]" size="small">
          {{ LEAD_STATUS_LABEL[(row as Lead).status] }}
        </el-tag>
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
</style>
