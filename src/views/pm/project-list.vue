<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getProjects, PROJECT_STATUS_LABEL, type Project } from '@/api/pm'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'

/** 项目 · 项目列表（P1 列表页标准复用；行操作 → 预算与成本分析页） */
const router = useRouter()

const STATUS_TAG: Record<Project['status'], 'primary' | 'warning' | 'info'> = {
  initiated: 'primary',
  executing: 'warning',
  closed: 'info',
}

const statusOptions: DictItem[] = (Object.keys(PROJECT_STATUS_LABEL) as Project['status'][]).map(
  (k) => ({ label: PROJECT_STATUS_LABEL[k], value: k }),
)

const fields: FilterField[] = [
  { prop: 'keyword', label: '编号/名称/负责人', type: 'input' },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
]

const columns: ColumnDef[] = [
  { prop: 'code', label: '项目编号', width: 150, fixed: 'left' },
  { prop: 'name', label: '项目名称' },
  { prop: 'status', label: '状态', width: 100 },
  { prop: 'budget', label: '预算（元）', width: 130 },
  { prop: 'usage', label: '成本占用', width: 200 },
  { prop: 'owner', label: '负责人', width: 150 },
  { prop: 'actions', label: '操作', width: 110, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<Project[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getProjects({ page: page.value, size: size.value, ...filters.value })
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

function usagePct(p: Project): number {
  return p.budget > 0 ? Math.round((p.actualCost / p.budget) * 100) : 0
}

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>项目列表（立项 → 执行 → 关闭；成本占用 ≥90% 红色预警）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="pm-project"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #status="{ row }">
        <el-tag :type="STATUS_TAG[(row as Project).status]" size="small">
          {{ PROJECT_STATUS_LABEL[(row as Project).status] }}
        </el-tag>
      </template>
      <template #budget="{ row }">￥{{ (row as Project).budget.toLocaleString() }}</template>
      <template #usage="{ row }">
        <div class="usage-cell">
          <el-progress
            :percentage="Math.min(usagePct(row as Project), 100)"
            :stroke-width="8"
            :status="usagePct(row as Project) >= 90 ? 'exception' : undefined"
          />
          <span class="pct" :class="{ over: usagePct(row as Project) >= 90 }">
            {{ usagePct(row as Project) }}%
          </span>
        </div>
      </template>
      <template #actions="{ row }">
        <el-button link type="primary" @click="router.push(`/pm/project/${(row as Project).id}/cost`)">
          成本分析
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

.usage-cell {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
}

.usage-cell .el-progress {
  flex: 1;
}

.pct {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
  white-space: nowrap;
}

.pct.over {
  color: var(--erp-color-danger);
  font-weight: 600;
}
</style>
