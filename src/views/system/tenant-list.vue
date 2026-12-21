<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import {
  getTenants,
  TENANT_STATUS_LABEL,
  TENANT_TRANSITIONS,
  transitionTenant,
  type Tenant,
} from '@/api/system'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'
import { useUserStore } from '@/stores/user'

/**
 * 系统 · 租户生命周期（平台管理员主场景）：
 * TEN-002 状态机行操作（trial→active→suspended→cancelled + trial→cancelled）；
 * TEN-003 注销强确认（数据导出窗口→确认删除→级联清理，不可逆）；TEN-004 用量三列。
 */
const user = useUserStore()

const STATUS_TAG: Record<Tenant['status'], 'warning' | 'success' | 'info' | 'danger'> = {
  trial: 'warning',
  active: 'success',
  suspended: 'info',
  cancelled: 'danger',
}

/** 目标状态 → 操作文案 */
const ACTION_LABEL: Record<Tenant['status'], string> = {
  trial: '',
  active: '转正式',
  suspended: '停用',
  cancelled: '注销',
}

const statusOptions: DictItem[] = (Object.keys(TENANT_STATUS_LABEL) as Tenant['status'][]).map(
  (k) => ({ label: TENANT_STATUS_LABEL[k], value: k }),
)

const fields: FilterField[] = [
  { prop: 'keyword', label: '租户名/套餐', type: 'input' },
  { prop: 'status', label: '状态', type: 'select', options: statusOptions },
]

const columns: ColumnDef[] = [
  { prop: 'name', label: '租户名称', width: 240, fixed: 'left' },
  { prop: 'status', label: '状态', width: 100 },
  { prop: 'plan', label: '套餐', width: 110 },
  { prop: 'region', label: '数据驻留', width: 110 },
  { prop: 'users', label: '用户数', width: 100 },
  { prop: 'storageGb', label: '存储（GB）', width: 120 },
  { prop: 'apiCalls', label: 'API 调用（月）', width: 150 },
  { prop: 'actions', label: '操作', width: 170, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<Tenant[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getTenants({ page: page.value, size: size.value, ...filters.value })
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

async function onTransition(t: Tenant, to: Tenant['status']) {
  if (to === 'cancelled') {
    try {
      await ElMessageBox.confirm(
        `租户「${t.name}」注销后将进入数据导出窗口 → 确认删除 → 级联清理（TEN-003）。此操作不可逆！`,
        '确认注销租户',
        {
          type: 'error',
          confirmButtonText: '我已知晓风险，确认注销',
          cancelButtonText: '取消',
        },
      )
    } catch {
      return // 取消：无任何变化
    }
  }
  try {
    const updated = await transitionTenant(t.id, to)
    const idx = rows.value.findIndex((x) => x.id === t.id)
    if (idx !== -1) rows.value[idx] = updated
    ElMessage.success(`租户状态已转为「${TENANT_STATUS_LABEL[to]}」`)
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>租户管理（生命周期状态机 TEN-002 · 数据驻留 CMP-102 · 用量计量 TEN-004）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="sys-tenant"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #status="{ row }">
        <el-tag :type="STATUS_TAG[(row as Tenant).status]" size="small">
          {{ TENANT_STATUS_LABEL[(row as Tenant).status] }}
        </el-tag>
      </template>
      <template #storageGb="{ row }">{{ (row as Tenant).storageGb.toLocaleString() }}</template>
      <template #apiCalls="{ row }">{{ (row as Tenant).apiCalls.toLocaleString() }}</template>
      <template #actions="{ row }">
        <template v-if="TENANT_TRANSITIONS[(row as Tenant).status].length">
          <el-tooltip
            v-for="to in TENANT_TRANSITIONS[(row as Tenant).status]"
            :key="to"
            :content="user.isReadonly ? '只读角色' : ''"
            :disabled="!user.isReadonly"
          >
            <el-button
              link
              :type="to === 'cancelled' ? 'danger' : 'primary'"
              :disabled="user.isReadonly"
              @click="onTransition(row as Tenant, to)"
            >
              {{ ACTION_LABEL[to] }}
            </el-button>
          </el-tooltip>
        </template>
        <el-tag v-else type="info" size="small" effect="plain">终态</el-tag>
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
</style>
