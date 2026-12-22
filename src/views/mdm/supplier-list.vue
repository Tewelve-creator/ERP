<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import ImportDialog from '@/components/list/ImportDialog.vue'
import { getSuppliers, type Supplier } from '@/api/mdm'
import type { ColumnDef, FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 主数据 · 供应商列表（P0；待准入状态呼应 SCM-102 与 AI-203 供应商准入审核智能体） */
const user = useUserStore()
const router = useRouter()

const STATUS_LABEL: Record<Supplier['status'], string> = {
  pending: '待准入',
  approved: '已准入',
  blocked: '已冻结',
}
const STATUS_TAG: Record<Supplier['status'], 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  blocked: 'danger',
}

const fields: FilterField[] = [
  { prop: 'keyword', label: '编码/名称', type: 'input' },
  {
    prop: 'category',
    label: '类别',
    type: 'select',
    options: [
      { label: '原材料', value: '原材料' },
      { label: '电子件', value: '电子件' },
      { label: '结构件', value: '结构件' },
      { label: '辅料', value: '辅料' },
    ],
  },
  {
    prop: 'status',
    label: '准入状态',
    type: 'select',
    options: [
      { label: '待准入', value: 'pending' },
      { label: '已准入', value: 'approved' },
      { label: '已冻结', value: 'blocked' },
    ],
  },
]

const columns: ColumnDef[] = [
  { prop: 'code', label: '编码', width: 120, fixed: 'left' },
  { prop: 'name', label: '供应商名称', sortable: true },
  { prop: 'category', label: '类别', width: 100 },
  { prop: 'rating', label: '评级', width: 160 },
  { prop: 'qualifications', label: '资质', width: 230 },
  { prop: 'status', label: '准入状态', width: 100 },
  { prop: 'actions', label: '操作', width: 90, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<Supplier[]>([])
const total = ref(0)
const loading = ref(false)
const importVisible = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})
const sort = ref<{ prop: string; order: 'ascending' | 'descending' | null }>({ prop: '', order: null })

async function fetchRows() {
  loading.value = true
  try {
    const res = await getSuppliers({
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
      <h2>供应商主数据</h2>
      <div class="head-actions">
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button :disabled="user.isReadonly" @click="importVisible = true">模板导入</el-button>
        </el-tooltip>
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button
            type="primary"
            :disabled="user.isReadonly"
            @click="ElMessage.info('原型演示：新增供应商将进入准入审核流程（AI 初审 + 人工终审）')"
          >
            新增供应商
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <DataTable
      ref="tableRef"
      table-id="mdm-supplier"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
      @sort-change="onSortChange"
    >
      <template #rating="{ row }">
        <el-rate :model-value="Number(row.rating)" disabled size="small" />
      </template>
      <template #qualifications="{ row }">
        <span class="quals">
          <el-tag
            v-for="q in (row.qualifications as string[]).slice(0, 2)"
            :key="q"
            size="small"
            effect="plain"
          >
            {{ q }}
          </el-tag>
          <el-tag v-if="(row.qualifications as string[]).length > 2" size="small" type="info">
            +{{ (row.qualifications as string[]).length - 2 }}
          </el-tag>
        </span>
      </template>
      <template #status="{ row }">
        <el-tag :type="STATUS_TAG[row.status as Supplier['status']]" size="small">
          {{ STATUS_LABEL[row.status as Supplier['status']] }}
        </el-tag>
      </template>
      <template #actions="{ row }">
        <el-button link type="primary" @click="router.push(`/mdm/supplier/${row.code}`)">
          详情
        </el-button>
      </template>
    </DataTable>

    <ImportDialog v-model:visible="importVisible" title="供应商模板导入（演示）" />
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

.quals {
  display: inline-flex;
  gap: var(--erp-space-xs);
  flex-wrap: wrap;
}
</style>
