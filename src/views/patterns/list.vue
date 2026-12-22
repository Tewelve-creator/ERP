<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import BatchBar from '@/components/list/BatchBar.vue'
import ImportDialog from '@/components/list/ImportDialog.vue'
import { getPatternRows, type PatternRow } from '@/api/patterns'
import { DOC_STATUS_LABEL, type DocStatus } from '@/types/document'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/**
 * 模式演示 · 列表页（README 模式索引 #1）：
 * 筛选 → 查询 → 排序 → 翻页 → 列自定义 → 批量 → 导入（逐行错误）全链路可点。
 */
const user = useUserStore()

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

// 5 个字段 → 触发「展开/收起」（>4）
const fields: FilterField[] = [
  { prop: 'keyword', label: '关键词', type: 'input' },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
  {
    prop: 'category',
    label: '类别',
    type: 'select',
    options: [
      { label: '原材料', value: 'raw' },
      { label: '电子件', value: 'elec' },
      { label: '结构件', value: 'struct' },
    ],
  },
  {
    prop: 'amountRange',
    label: '金额范围',
    type: 'select',
    options: [
      { label: '1 万以下', value: 'lt1w' },
      { label: '1 万以上', value: 'gte1w' },
    ],
  },
  { prop: 'createdAt', label: '创建日期', type: 'daterange' },
]

const columns: ColumnDef[] = [
  { prop: 'code', label: '编码', width: 140 },
  { prop: 'name', label: '名称' },
  { prop: 'status', label: '状态', width: 110 },
  { prop: 'amount', label: '金额（元）', width: 140, sortable: true },
  { prop: 'createdAt', label: '创建日期', width: 130, sortable: true },
  { prop: 'id', label: '内部 ID', width: 130, defaultHidden: true },
]

const batchActions: DictItem[] = [
  { label: '批量审核', value: 'approve' },
  { label: '批量导出', value: 'export' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<PatternRow[]>([])
const total = ref(0)
const loading = ref(false)
const selection = ref<unknown[]>([])
const importVisible = ref(false)

const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})
const sort = ref<{ prop: string; order: 'ascending' | 'descending' | null }>({
  prop: '',
  order: null,
})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getPatternRows({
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

function onBatchAction(key: string | number) {
  ElMessage.info(`批量操作「${key}」：已选 ${selection.value.length} 项（原型演示）`)
}

function onCreate() {
  ElMessage.info('原型演示：新建为示意入口')
}

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>列表页模式 · 演示</h2>
      <div class="head-actions">
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button :disabled="user.isReadonly" @click="importVisible = true">模板导入</el-button>
        </el-tooltip>
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button type="primary" :disabled="user.isReadonly" @click="onCreate">新建</el-button>
        </el-tooltip>
      </div>
    </div>

    <BatchBar
      :selected-count="selection.length"
      :actions="batchActions"
      :disabled="user.isReadonly"
      @action="onBatchAction"
    />

    <DataTable
      ref="tableRef"
      table-id="patterns-list"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      selectable
      @page-change="onPageChange"
      @sort-change="onSortChange"
      @selection-change="selection = $event"
    >
      <template #status="{ row }">
        <el-tag :type="STATUS_TAG[row.status as DocStatus]" size="small">
          {{ DOC_STATUS_LABEL[row.status as DocStatus] }}
        </el-tag>
      </template>
      <template #amount="{ row }">￥{{ Number(row.amount).toFixed(2) }}</template>
    </DataTable>

    <ImportDialog v-model:visible="importVisible" title="物料模板导入（演示）" />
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
}

.table-head h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.head-actions {
  display: flex;
  gap: var(--erp-space-sm);
}
</style>
