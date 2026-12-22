<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import BatchBar from '@/components/list/BatchBar.vue'
import ImportDialog from '@/components/list/ImportDialog.vue'
import { getCustomers, type Customer } from '@/api/mdm'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 主数据 · 客户列表（P0；信用占用 >80% 红色预警，联动 FIN-105/SCM-203） */
const user = useUserStore()
const router = useRouter()

const LEVEL_LABEL: Record<Customer['level'], string> = {
  strategic: '战略',
  important: '重要',
  general: '一般',
}
const LEVEL_TAG: Record<Customer['level'], 'warning' | 'primary' | 'info'> = {
  strategic: 'warning',
  important: 'primary',
  general: 'info',
}

const fields: FilterField[] = [
  { prop: 'keyword', label: '编码/名称', type: 'input' },
  {
    prop: 'level',
    label: '等级',
    type: 'select',
    options: [
      { label: '战略', value: 'strategic' },
      { label: '重要', value: 'important' },
      { label: '一般', value: 'general' },
    ],
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '停用', value: 'disabled' },
    ],
  },
]

const columns: ColumnDef[] = [
  { prop: 'code', label: '编码', width: 120, fixed: 'left' },
  { prop: 'name', label: '客户名称', sortable: true },
  { prop: 'level', label: '等级', width: 90 },
  { prop: 'creditLimit', label: '信用额度（元）', width: 140 },
  { prop: 'creditUsed', label: '信用占用', width: 170 },
  { prop: 'contact', label: '联系人', width: 100 },
  { prop: 'phone', label: '电话', width: 130, defaultHidden: true },
  { prop: 'status', label: '状态', width: 90 },
  { prop: 'actions', label: '操作', width: 90, fixed: 'right' },
]

const batchActions: DictItem[] = [{ label: '批量导出', value: 'export' }]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<Customer[]>([])
const total = ref(0)
const loading = ref(false)
const selection = ref<unknown[]>([])
const importVisible = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})
const sort = ref<{ prop: string; order: 'ascending' | 'descending' | null }>({ prop: '', order: null })

function pct(row: Customer): number {
  return row.creditLimit > 0 ? Math.round((row.creditUsed / row.creditLimit) * 100) : 0
}

async function fetchRows() {
  loading.value = true
  try {
    const res = await getCustomers({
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
      <h2>客户主数据</h2>
      <div class="head-actions">
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button :disabled="user.isReadonly" @click="importVisible = true">模板导入</el-button>
        </el-tooltip>
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button type="primary" :disabled="user.isReadonly" @click="ElMessage.info('原型演示：新建为示意入口')">
            新建客户
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <BatchBar
      :selected-count="selection.length"
      :actions="batchActions"
      :disabled="user.isReadonly"
      @action="(key) => ElMessage.info(`批量操作「${key}」：已选 ${selection.length} 项（原型演示）`)"
    />

    <DataTable
      ref="tableRef"
      table-id="mdm-customer"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      selectable
      @page-change="onPageChange"
      @sort-change="onSortChange"
      @selection-change="selection = $event"
    >
      <template #level="{ row }">
        <el-tag :type="LEVEL_TAG[row.level as Customer['level']]" size="small" effect="plain">
          {{ LEVEL_LABEL[row.level as Customer['level']] }}
        </el-tag>
      </template>
      <template #creditLimit="{ row }">￥{{ Number(row.creditLimit).toLocaleString() }}</template>
      <template #creditUsed="{ row }">
        <div class="credit">
          <el-progress
            :percentage="pct(row)"
            :stroke-width="8"
            :status="pct(row) > 80 ? 'exception' : undefined"
            :show-text="false"
            class="bar"
          />
          <span :class="{ over: pct(row) > 80 }">{{ pct(row) }}%</span>
        </div>
      </template>
      <template #status="{ row }">
        <el-tag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
          {{ row.status === 'enabled' ? '启用' : '停用' }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button link type="primary" @click="router.push(`/mdm/customer/${row.code}`)">
          详情
        </el-button>
      </template>
    </DataTable>

    <ImportDialog v-model:visible="importVisible" title="客户模板导入（演示）" />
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

.credit {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
}

.credit .bar {
  flex: 1;
}

.credit .over {
  color: var(--erp-color-danger);
  font-weight: 600;
}
</style>
