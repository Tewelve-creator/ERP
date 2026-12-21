<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getInventory, SCM_WAREHOUSES, type InventoryItem } from '@/api/scm'
import type { ColumnDef, DictItem, FilterField } from '@/types/common'

/** 供应链 · 库存查询（列表页模式；四维数量列 SCM-304，低于安全库存红标 SCM-303） */
const router = useRouter()

const warehouseOptions: DictItem[] = SCM_WAREHOUSES.map((w) => ({ label: w, value: w }))

const fields: FilterField[] = [
  { prop: 'keyword', label: '物料编码/名称', type: 'input' },
  { prop: 'warehouse', label: '仓库', type: 'select', options: warehouseOptions },
  {
    prop: 'belowSafetyOnly',
    label: '安全库存',
    type: 'select',
    options: [
      { label: '仅看低于安全库存', value: 'true' },
      { label: '全部', value: '' },
    ],
  },
]

const columns: ColumnDef[] = [
  { prop: 'materialCode', label: '物料编码', width: 150, fixed: 'left' },
  { prop: 'materialName', label: '物料名称' },
  { prop: 'warehouse', label: '仓库', width: 140 },
  { prop: 'qtyOnHand', label: '在手量', width: 100 },
  { prop: 'qtyAvailable', label: '可用量', width: 100 },
  { prop: 'qtyInTransit', label: '在途量', width: 100 },
  { prop: 'qtyLocked', label: '锁定量', width: 100 },
  { prop: 'safetyStock', label: '安全库存', width: 110 },
  { prop: 'belowSafety', label: '预警', width: 140, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<InventoryItem[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getInventory({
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
      <h2>库存查询（四维数量：在手 / 可用 / 在途 / 锁定 · SCM-304）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="scm-inventory"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #materialCode="{ row }">
        <el-link
          type="primary"
          :underline="false"
          @click="router.push(`/mdm/material/${row.materialCode}`)"
        >
          {{ row.materialCode }}
        </el-link>
      </template>
      <template #belowSafety="{ row }">
        <el-tag :type="row.belowSafety ? 'danger' : 'success'" size="small" effect="plain">
          {{ row.belowSafety ? '低于安全库存' : '正常' }}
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
