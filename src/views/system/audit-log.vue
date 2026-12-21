<script setup lang="ts">
import { onMounted, ref } from 'vue'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getAuditLogs, type AuditLogEntry } from '@/api/system'
import type { ColumnDef, FilterField } from '@/types/common'

/**
 * 系统 · 平台审计日志（SEC-106：追加写 + 哈希链防篡改，只读无批量）。
 * hash/prevHash 列显示前 8 位；行点「详情」→ 抽屉看全文与链校验说明。
 */
const RESULT_TAG: Record<string, 'success' | 'danger' | 'warning' | 'info'> = {
  成功: 'success',
  失败: 'danger',
  拦截: 'warning',
  仅建议: 'info',
}

const fields: FilterField[] = [
  { prop: 'keyword', label: '操作人/动作/对象', type: 'input' },
]

const columns: ColumnDef[] = [
  { prop: 'time', label: '时间', width: 170, fixed: 'left' },
  { prop: 'actor', label: '操作人', width: 170 },
  { prop: 'action', label: '动作', width: 180 },
  { prop: 'target', label: '对象' },
  { prop: 'result', label: '结果', width: 100 },
  { prop: 'hash', label: '哈希（前 8 位）', width: 130 },
  { prop: 'prevHash', label: '前序哈希', width: 130 },
  { prop: 'actions', label: '操作', width: 80, fixed: 'right' },
]

const tableRef = ref<InstanceType<typeof DataTable> | null>(null)
const rows = ref<AuditLogEntry[]>([])
const total = ref(0)
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const filters = ref<Record<string, unknown>>({})

async function fetchRows() {
  loading.value = true
  try {
    const res = await getAuditLogs({ page: page.value, size: size.value, ...filters.value })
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

const drawer = ref(false)
const current = ref<AuditLogEntry | null>(null)

function openDetail(row: unknown) {
  current.value = row as AuditLogEntry
  drawer.value = true
}

onMounted(fetchRows)
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        审计日志采用<strong>追加写 + 哈希链</strong>防篡改（SEC-106）：每条记录的 prevHash
        指向前一条的 hash，任何一条被篡改都会导致其后全链校验失败；日志不可编辑、不可删除。
      </template>
    </el-alert>

    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>平台审计日志（只读）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="sys-audit"
      :columns="columns"
      :rows="rows"
      :total="total"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #result="{ row }">
        <el-tag :type="RESULT_TAG[(row as AuditLogEntry).result] ?? 'info'" size="small" effect="plain">
          {{ (row as AuditLogEntry).result }}
        </el-tag>
      </template>
      <template #hash="{ row }">
        <code class="mono">{{ (row as AuditLogEntry).hash.slice(0, 8) }}</code>
      </template>
      <template #prevHash="{ row }">
        <code class="mono">{{ (row as AuditLogEntry).prevHash.slice(0, 8) }}</code>
      </template>
      <template #actions="{ row }">
        <el-button link type="primary" @click="openDetail(row)">详情</el-button>
      </template>
    </DataTable>

    <el-drawer
      v-model="drawer"
      :title="current ? `审计详情 · ${current.action}` : '审计详情'"
      size="480px"
    >
      <template v-if="current">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="时间">{{ current.time }}</el-descriptions-item>
          <el-descriptions-item label="操作人">{{ current.actor }}</el-descriptions-item>
          <el-descriptions-item label="动作">{{ current.action }}</el-descriptions-item>
          <el-descriptions-item label="对象">{{ current.target }}</el-descriptions-item>
          <el-descriptions-item label="结果">
            <el-tag :type="RESULT_TAG[current.result] ?? 'info'" size="small" effect="plain">
              {{ current.result }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="哈希（全文）">
            <code class="mono wrap">{{ current.hash }}</code>
          </el-descriptions-item>
          <el-descriptions-item label="前序哈希（全文）">
            <code class="mono wrap">{{ current.prevHash }}</code>
          </el-descriptions-item>
        </el-descriptions>
        <el-alert type="info" :closable="false" show-icon class="chain-note">
          <template #title>
            链校验：本条 prevHash 与上一条日志 hash 一致即链完整（SEC-106）。首条日志的 prevHash
            为全零创世值。
          </template>
        </el-alert>
      </template>
    </el-drawer>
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

.mono {
  font-family: var(--erp-font-mono, monospace);
  font-size: var(--erp-font-size-sm);
}

.wrap {
  word-break: break-all;
}

.chain-note {
  margin-top: var(--erp-space-md);
}
</style>
