<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import FilterBar from '@/components/list/FilterBar.vue'
import DataTable from '@/components/list/DataTable.vue'
import { getAgents, getAuditLogs, type AuditEntry } from '@/api/ai'
import type { ColumnDef, FilterField } from '@/types/common'

/**
 * AI · 运行审计（AI-204：智能体每次运行留痕，行点「回放」→ 抽屉内时间轴逐步展示）。
 * ListPage 模式；分页为客户端切片（审计日志一次性拉取，智能体筛选走 api）。
 */
const RESULT_META: Record<AuditEntry['result'], { label: string; tag: 'success' | 'danger' | 'primary' }> =
  {
    success: { label: '执行成功', tag: 'success' },
    failed: { label: '失败 / 拦截', tag: 'danger' },
    suggested: { label: '生成建议', tag: 'primary' },
  }

const columns: ColumnDef[] = [
  { prop: 'time', label: '时间', width: 170, fixed: 'left' },
  { prop: 'agentName', label: '智能体', width: 150 },
  { prop: 'action', label: '动作', width: 200 },
  { prop: 'target', label: '对象' },
  { prop: 'result', label: '结果', width: 130 },
  { prop: 'replay', label: '操作', width: 90, fixed: 'right' },
]

const fields = ref<FilterField[]>([
  { prop: 'agentId', label: '智能体', type: 'select', options: [] },
  {
    prop: 'result',
    label: '结果',
    type: 'select',
    options: [
      { label: '执行成功', value: 'success' },
      { label: '失败 / 拦截', value: 'failed' },
      { label: '生成建议', value: 'suggested' },
    ],
  },
])

const all = ref<AuditEntry[]>([])
const loading = ref(true)
const resultFilter = ref('')
const page = ref(1)
const size = ref(10)
const tableRef = ref<InstanceType<typeof DataTable> | null>(null)

const filtered = computed(() =>
  resultFilter.value ? all.value.filter((l) => l.result === resultFilter.value) : all.value,
)
const pagedRows = computed(() =>
  filtered.value.slice((page.value - 1) * size.value, page.value * size.value),
)

async function fetchLogs(agentId?: string) {
  loading.value = true
  try {
    all.value = await getAuditLogs(agentId)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const agents = await getAgents()
  const options = fields.value[0].options ?? []
  options.length = 0
  for (const a of agents) options.push({ label: a.name, value: a.id })
  await fetchLogs()
})

function onSearch(values: Record<string, unknown>) {
  resultFilter.value = typeof values.result === 'string' ? values.result : ''
  page.value = 1
  tableRef.value?.resetPage()
  void fetchLogs(typeof values.agentId === 'string' && values.agentId ? values.agentId : undefined)
}

function onReset() {
  resultFilter.value = ''
  page.value = 1
  tableRef.value?.resetPage()
  void fetchLogs()
}

function onPageChange(p: number, s: number) {
  page.value = p
  size.value = s
}

const drawer = ref(false)
const current = ref<AuditEntry | null>(null)

function openReplay(row: unknown) {
  current.value = row as AuditEntry
  drawer.value = true
}

function lastNodeType(entry: AuditEntry): 'success' | 'danger' | 'primary' {
  if (entry.result === 'failed') return 'danger'
  if (entry.result === 'success') return 'success'
  return 'primary'
}
</script>

<template>
  <div class="page">
    <FilterBar :fields="fields" @search="onSearch" @reset="onReset" />

    <div class="table-head">
      <h2>运行审计（智能体每次运行全留痕，可逐步回放 · AI-204）</h2>
    </div>

    <DataTable
      ref="tableRef"
      table-id="ai-audit"
      :columns="columns"
      :rows="pagedRows"
      :total="filtered.length"
      :loading="loading"
      @page-change="onPageChange"
    >
      <template #result="{ row }">
        <el-tag
          :type="RESULT_META[(row as AuditEntry).result].tag"
          size="small"
          effect="plain"
        >
          {{ RESULT_META[(row as AuditEntry).result].label }}
        </el-tag>
      </template>
      <template #replay="{ row }">
        <el-button link type="primary" @click="openReplay(row)">回放</el-button>
      </template>
    </DataTable>

    <el-drawer
      v-model="drawer"
      :title="current ? `运行回放 · ${current.agentName}` : '运行回放'"
      size="480px"
    >
      <template v-if="current">
        <el-descriptions :column="1" border class="drawer-desc">
          <el-descriptions-item label="运行时间">{{ current.time }}</el-descriptions-item>
          <el-descriptions-item label="动作">{{ current.action }}</el-descriptions-item>
          <el-descriptions-item label="对象">{{ current.target }}</el-descriptions-item>
          <el-descriptions-item label="结果">
            <el-tag :type="RESULT_META[current.result].tag" size="small" effect="plain">
              {{ RESULT_META[current.result].label }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-timeline class="steps">
          <el-timeline-item
            v-for="(st, i) in current.steps"
            :key="i"
            :timestamp="st.time"
            placement="top"
            :type="i === current.steps.length - 1 ? lastNodeType(current) : 'primary'"
          >
            {{ st.label }}
          </el-timeline-item>
        </el-timeline>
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

.drawer-desc {
  margin-bottom: var(--erp-space-md);
}

.steps {
  padding-left: var(--erp-space-xs);
}
</style>
