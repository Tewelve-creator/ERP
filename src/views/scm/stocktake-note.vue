<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import { applyStocktakeAction, getStocktakes, type StocktakeNote } from '@/api/scm'
import { DOC_STATUS_LABEL, type DocStatus } from '@/types/document'
import type { DocActionKey } from '@/api/doc-flow'
import { useUserStore } from '@/stores/user'

/**
 * 供应链 · 盘点单（主从复合页：上方单据列表选择，下方单据页模式详情）。
 * 明细含账面/实盘/差异列，差异 ≠0 红色（盘盈/盘亏标签）；
 * 过账时提示「盘盈盘亏已自动生成调整凭证」（SCM-305 演示口径，不建真凭证）。
 */
const user = useUserStore()

const STATUS_TAG: Record<DocStatus, 'info' | 'warning' | 'primary' | 'success'> = {
  draft: 'info',
  pending: 'warning',
  approved: 'primary',
  posted: 'success',
  closed: 'info',
}

const list = ref<StocktakeNote[]>([])
const loading = ref(true)
const doc = ref<StocktakeNote | null>(null)

const totalDiff = computed(() =>
  doc.value ? doc.value.lines.reduce((s, l) => s + l.diff, 0) : 0,
)

function noteDiffSum(row: StocktakeNote): number {
  return row.lines.reduce((s, l) => s + l.diff, 0)
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getStocktakes({ page: 1, size: 50 })
    list.value = res.rows
    doc.value = res.rows[0] ?? null
  } finally {
    loading.value = false
  }
}

function onSelect(row: StocktakeNote | null) {
  if (row) doc.value = row
}

async function onAction(key: DocActionKey, comment?: string) {
  if (!doc.value) return
  try {
    const updated = await applyStocktakeAction(doc.value.id, key, comment)
    doc.value = updated
    const idx = list.value.findIndex((x) => x.id === updated.id)
    if (idx !== -1) list.value[idx] = updated
    if (key === 'post') {
      ElMessage.success('盘盈盘亏已自动生成调整凭证（SCM-305 演示口径）')
    } else {
      ElMessage.success(key === 'reverse' ? '已红冲，保留与原单据关联' : '状态已流转')
    }
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

onMounted(fetchList)
</script>

<template>
  <div class="page">
    <section class="card">
      <h3>盘点单（过账自动生成盘盈盘亏调整凭证 · SCM-305）</h3>
      <el-table
        v-loading="loading"
        :data="list"
        highlight-current-row
        size="small"
        @current-change="onSelect"
      >
        <el-table-column prop="no" label="盘点单号" width="160" />
        <el-table-column prop="warehouse" label="仓库" min-width="150" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="STATUS_TAG[row.status as DocStatus]" size="small">
              {{ DOC_STATUS_LABEL[row.status as DocStatus] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="差异合计" width="110" align="right">
          <template #default="{ row }">
            <span :class="{ negative: noteDiffSum(row) !== 0 }">
              {{ noteDiffSum(row) === 0 ? '—' : noteDiffSum(row) }}
            </span>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无盘点单" :image-size="60" />
        </template>
      </el-table>
    </section>

    <template v-if="doc">
      <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

      <el-descriptions :column="3" border class="desc">
        <el-descriptions-item label="盘点单号">{{ doc.no }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ doc.warehouse }}</el-descriptions-item>
        <el-descriptions-item label="差异合计">
          <span :class="{ negative: totalDiff !== 0 }">
            {{ totalDiff === 0 ? '无差异' : `${totalDiff > 0 ? '+' : ''}${totalDiff}` }}
          </span>
        </el-descriptions-item>
      </el-descriptions>

      <div class="body">
        <section class="main">
          <el-table :data="doc.lines" size="default">
            <el-table-column prop="materialCode" label="物料编码" width="150" />
            <el-table-column prop="materialName" label="物料名称" min-width="170" />
            <el-table-column prop="bookQty" label="账面数量" width="110" align="right" />
            <el-table-column prop="actualQty" label="实盘数量" width="110" align="right" />
            <el-table-column prop="diff" label="差异" width="150" align="right">
              <template #default="{ row }">
                <span :class="{ negative: row.diff !== 0 }">
                  {{ row.diff === 0 ? '—' : `${row.diff > 0 ? '+' : ''}${row.diff}` }}
                </span>
                <el-tag
                  v-if="row.diff !== 0"
                  size="small"
                  :type="row.diff > 0 ? 'warning' : 'danger'"
                  class="diff-tag"
                >
                  {{ row.diff > 0 ? '盘盈' : '盘亏' }}
                </el-tag>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无盘点明细" :image-size="60" />
            </template>
          </el-table>

          <DocActions
            :status="doc.status"
            :reversed="doc.reversed"
            :readonly="user.isReadonly"
            @action="onAction"
          />
        </section>
        <aside class="side">
          <DocTimeline :entries="doc.timeline" />
        </aside>
      </div>
    </template>
    <el-skeleton v-else-if="!loading" :rows="6" animated />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.card,
.desc {
  background: var(--erp-bg-card);
  border-radius: var(--erp-radius-md);
}

.card {
  padding: var(--erp-space-md);
  border: 1px solid var(--erp-border-color);
}

.card h3 {
  margin: 0 0 var(--erp-space-sm);
  font-size: var(--erp-font-size-md);
  color: var(--erp-text-primary);
}

.negative {
  color: var(--erp-color-danger);
  font-weight: 600;
}

.diff-tag {
  margin-left: var(--erp-space-xs);
}

.body {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--erp-space-md);
  align-items: start;
}

.main {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.side {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
