<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getArApList, type ArApItem } from '@/api/finance'
import type { ColumnDef, FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 财务 · 应收应付（FIN-101~104；应收 tab 行操作 → 收款登记） */
const user = useUserStore()
const router = useRouter()

const kindTab = ref<'ar' | 'ap'>('ar')

const fields: FilterField[] = [
  { prop: 'keyword', label: '单号/往来单位', type: 'input' },
  {
    prop: 'overdueOnly',
    label: '逾期',
    type: 'select',
    options: [
      { label: '仅看逾期', value: 'true' },
      { label: '全部', value: '' },
    ],
  },
]

const columns: ColumnDef[] = [
  { prop: 'no', label: '单号', width: 150, fixed: 'left' },
  { prop: 'partyName', label: '往来单位' },
  { prop: 'amount', label: '金额（元）', width: 130, sortable: true },
  { prop: 'settled', label: '已结算（元）', width: 130 },
  { prop: 'outstanding', label: '未清（元）', width: 130 },
  { prop: 'dueDate', label: '到期日', width: 150 },
  { prop: 'actions', label: '操作', width: 130, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<ArApItem[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})
const sort = ref<{ prop: string; order: 'ascending' | 'descending' | null }>({ prop: '', order: null })

async function fetchRows() {
  loading.value = true
  try {
    const res = await getArApList({
      page: page.value,
      size: size.value,
      kind: kindTab.value,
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

watch(kindTab, () => {
  page.value = 1
  tableRef.value?.resetPage()
  void fetchRows()
})

function toReceipt(row: ArApItem) {
  if (row.outstanding <= 0) {
    ElMessage.info('该发票已清账，无需收款登记')
    return
  }
  void router.push({
    path: '/finance/receipt/new',
    query: { party: row.partyName, no: row.no },
  })
}

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <el-tabs v-model="kindTab" class="tabs">
      <el-tab-pane label="应收（AR）" name="ar" />
      <el-tab-pane label="应付（AP）" name="ap" />
    </el-tabs>

    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>{{ kindTab === 'ar' ? '应收发票（催收工作台入口）' : '应付发票（付款计划）' }}</h2>
      <el-tooltip v-if="kindTab === 'ar'" content="只读角色" :disabled="!user.isReadonly">
        <el-button type="primary" :disabled="user.isReadonly" @click="router.push('/finance/receipt/new')">
          收款登记
        </el-button>
      </el-tooltip>
    </div>

    <DataTable
      ref="tableRef"
      :table-id="`fin-${kindTab}`"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
      @sort-change="onSortChange"
    >
      <template #amount="{ row }">￥{{ Number(row.amount).toLocaleString() }}</template>
      <template #settled="{ row }">￥{{ Number(row.settled).toLocaleString() }}</template>
      <template #outstanding="{ row }">
        <span :class="{ overdue: row.overdue }">￥{{ Number(row.outstanding).toLocaleString() }}</span>
      </template>
      <template #dueDate="{ row }">
        <span :class="{ overdue: row.overdue }">{{ row.dueDate }}</span>
        <el-tag v-if="row.overdue" type="danger" size="small" class="overdue-tag">逾期</el-tag>
      </template>
      <template #actions="{ row }">
        <el-tooltip v-if="kindTab === 'ar'" content="只读角色" :disabled="!user.isReadonly">
          <el-button link type="primary" :disabled="user.isReadonly" @click="toReceipt(row)">
            收款登记
          </el-button>
        </el-tooltip>
        <el-tooltip v-else content="只读角色" :disabled="!user.isReadonly">
          <el-button link type="primary" :disabled="user.isReadonly" @click="ElMessage.info('原型演示：付款登记为示意入口')">
            付款登记
          </el-button>
        </el-tooltip>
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

.tabs {
  padding: 0 var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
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

.overdue {
  color: var(--erp-color-danger);
  font-weight: 600;
}

.overdue-tag {
  margin-left: var(--erp-space-xs);
}
</style>
