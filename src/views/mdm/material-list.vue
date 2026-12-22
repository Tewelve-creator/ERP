<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import BatchBar from '@/components/list/BatchBar.vue'
import ImportDialog from '@/components/list/ImportDialog.vue'
import { getMaterials, type Material } from '@/api/mdm'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 主数据 · 物料列表（P0；列表页模式组装） */
const user = useUserStore()
const router = useRouter()

const categoryOptions: DictItem[] = [
  { label: '原材料', value: '原材料' },
  { label: '电子件', value: '电子件' },
  { label: '结构件', value: '结构件' },
  { label: '辅料', value: '辅料' },
]
const statusOptions: DictItem[] = [
  { label: '启用', value: 'enabled' },
  { label: '停用', value: 'disabled' },
]

const fields: FilterField[] = [
  { prop: 'keyword', label: '编码/名称', type: 'input' },
  { prop: 'category', label: '类别', type: 'select', options: categoryOptions },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
]

const columns: ColumnDef[] = [
  { prop: 'code', label: '编码', width: 150, fixed: 'left' },
  { prop: 'name', label: '名称', sortable: true },
  { prop: 'spec', label: '规格型号', width: 170 },
  { prop: 'unit', label: '单位', width: 70 },
  { prop: 'category', label: '类别', width: 90 },
  { prop: 'safetyStock', label: '安全库存', width: 110, sortable: true },
  { prop: 'status', label: '状态', width: 90 },
  { prop: 'actions', label: '操作', width: 90, fixed: 'right' },
]

const batchActions: DictItem[] = [
  { label: '批量停用', value: 'disable' },
  { label: '批量导出', value: 'export' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<Material[]>([])
const total = ref(0)
const loading = ref(false)
const selection = ref<unknown[]>([])
const importVisible = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})
const sort = ref<{ prop: string; order: 'ascending' | 'descending' | null }>({ prop: '', order: null })

async function fetchRows() {
  loading.value = true
  try {
    const res = await getMaterials({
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

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>物料主数据</h2>
      <div class="head-actions">
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button :disabled="user.isReadonly" @click="importVisible = true">模板导入</el-button>
        </el-tooltip>
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button
            type="primary"
            :disabled="user.isReadonly"
            @click="ElMessage.info('原型演示：新建物料请参照 /patterns/form')"
          >
            新建物料
          </el-button>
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
      table-id="mdm-material"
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
        <el-tag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
          {{ row.status === 'enabled' ? '启用' : '停用' }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button link type="primary" @click="router.push(`/mdm/material/${row.code}`)">
          详情
        </el-button>
      </template>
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
