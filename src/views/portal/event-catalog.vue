<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getEventCatalog, type EventCatalogItem } from '@/api/portal'
import type { ColumnDef, FilterField } from '@/types/common'

/**
 * 开放平台 · 事件目录（TEN-202：事件名 + 触发时机 + payload 摘要）。
 * ListPage 模式；目录为全量小表，筛选与分页在客户端完成。
 */
const fields: FilterField[] = [{ prop: 'keyword', label: '事件名/名称', type: 'input' }]

const columns: ColumnDef[] = [
  { prop: 'event', label: '事件名', width: 220, fixed: 'left' },
  { prop: 'name', label: '名称', width: 170 },
  { prop: 'trigger', label: '触发时机' },
  { prop: 'payload', label: 'payload 摘要', width: 320 },
]

const all = ref<EventCatalogItem[]>([])
const loading = ref(true)
const keyword = ref('')
const page = ref(1)
const size = ref(10)
const tableRef = ref<InstanceType<typeof DataTable> | null>(null)

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return all.value
  return all.value.filter((e) => `${e.event} ${e.name}`.toLowerCase().includes(kw))
})
const pagedRows = computed(() =>
  filtered.value.slice((page.value - 1) * size.value, page.value * size.value),
)

onMounted(async () => {
  try {
    all.value = await getEventCatalog()
  } finally {
    loading.value = false
  }
})

function onSearch(values: Record<string, unknown>) {
  keyword.value = typeof values.keyword === 'string' ? values.keyword : ''
  page.value = 1
  tableRef.value?.resetPage()
}

function onReset() {
  keyword.value = ''
  page.value = 1
  tableRef.value?.resetPage()
}

function onPageChange(p: number, s: number) {
  page.value = p
  size.value = s
}
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        订阅事件后，平台在触发时机命中时向配置的 Webhook 端点推送 payload（TEN-202）；
        投递失败按指数退避重试，可在「Webhook 投递」中查看与重放死信（TEN-203）。
      </template>
    </el-alert>

    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>事件目录（{{ filtered.length }} 个可订阅事件）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="portal-events"
      :columns="columns"
      :rows="pagedRows"
      :total="filtered.length"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #event="{ row }">
        <code class="mono">{{ (row as EventCatalogItem).event }}</code>
      </template>
      <template #payload="{ row }">
        <code class="mono small">{{ (row as EventCatalogItem).payload }}</code>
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

.mono {
  font-family: var(--erp-font-mono, monospace);
  font-size: var(--erp-font-size-sm);
}

.small {
  word-break: break-all;
}
</style>
