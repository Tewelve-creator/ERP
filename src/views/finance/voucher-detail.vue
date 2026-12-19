<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { TableColumnCtx } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import { applyVoucherAction, getVoucher, type Voucher } from '@/api/finance'
import { transitionDoc, type DocActionKey } from '@/api/doc-flow'
import { useUserStore } from '@/stores/user'

/**
 * 财务 · 凭证详情（单据页模式变体：借/贷两列明细，合计行借贷必须平衡）。
 * 红冲演示（FIN-003）：已过账凭证红冲后显示与原凭证互链的关联条，页面任何位置无「删除」按钮。
 * id === 'new'：手工新增空白草稿（本地状态机演示）。
 */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const id = String(route.params.id)
const isNew = id === 'new'
const doc = ref<Voucher | null>(null)
const loadError = ref('')

function blankDraft(): Voucher {
  return {
    id: 'new',
    no: '记-2026-12-0015（新）',
    date: '2026-12-19',
    summary: '手工凭证（空白草稿）',
    debitTotal: 0,
    status: 'draft',
    reversed: false,
    sourceLabel: '手工',
    lines: [],
    timeline: [
      {
        action: 'draft',
        operator: user.role?.name ?? '演示用户',
        time: '2026-12-19 09:00:00',
        comment: '创建空白凭证',
      },
    ],
  }
}

onMounted(async () => {
  if (isNew) {
    doc.value = blankDraft()
    return
  }
  try {
    doc.value = await getVoucher(id)
  } catch (e) {
    loadError.value = (e as Error).message
  }
})

const sumDebit = computed(() => (doc.value?.lines ?? []).reduce((s, l) => s + l.debit, 0))
const sumCredit = computed(() => (doc.value?.lines ?? []).reduce((s, l) => s + l.credit, 0))
const balanced = computed(() => Math.abs(sumDebit.value - sumCredit.value) < 0.005)

/** 红冲凭证 id 规则：v-rev-<原凭证id>（api/finance applyVoucherAction 约定） */
const originalId = computed(() => (id.startsWith('v-rev-') ? id.slice('v-rev-'.length) : ''))

async function onAction(key: DocActionKey, comment?: string) {
  if (!doc.value) return
  try {
    if (isNew) {
      doc.value = transitionDoc(doc.value, key, comment, user.role?.name ?? '演示用户')
      ElMessage.success('状态已流转（空白草稿为本地演示，不入池）')
    } else {
      doc.value = await applyVoucherAction(id, key, comment)
      ElMessage.success(key === 'reverse' ? '已红冲并生成关联红冲凭证（FIN-003）' : '状态已流转，列表同步')
    }
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

function sumMethod({
  columns,
}: {
  columns: TableColumnCtx<Record<string, unknown>>[]
}): string[] {
  return columns.map((c, i) => {
    if (i === 0) return '合计'
    if (c.property === 'debit') return `￥${sumDebit.value.toLocaleString()}`
    if (c.property === 'credit') return `￥${sumCredit.value.toLocaleString()}`
    return ''
  })
}
</script>

<template>
  <div class="page">
    <el-page-header class="head" @back="router.push('/finance/voucher')">
      <template #content>
        <span class="title">{{ doc ? doc.no : '凭证详情' }}</span>
      </template>
    </el-page-header>

    <el-empty v-if="loadError" :description="loadError">
      <el-button type="primary" @click="router.push('/finance/voucher')">返回凭证列表</el-button>
    </el-empty>

    <template v-else-if="doc">
      <!-- FIN-003 红冲关联（双向互链；禁止删除已过账凭证） -->
      <el-alert v-if="doc.reversedByNo" type="warning" :closable="false" show-icon>
        <template #title>
          本凭证已被 <strong>{{ doc.reversedByNo }}</strong> 红冲，原凭证与冲销凭证关联保留、禁止直接删除（FIN-003）。
          <el-link
            type="primary"
            :underline="false"
            class="link"
            @click="router.push(`/finance/voucher/v-rev-${id}`)"
          >
            查看红冲凭证 →
          </el-link>
        </template>
      </el-alert>
      <el-alert v-if="doc.reverseOfNo" type="info" :closable="false" show-icon>
        <template #title>
          本凭证为红冲凭证（负数分录），原凭证：<strong>{{ doc.reverseOfNo }}</strong>。
          <el-link
            v-if="originalId"
            type="primary"
            :underline="false"
            class="link"
            @click="router.push(`/finance/voucher/${originalId}`)"
          >
            查看原凭证 →
          </el-link>
        </template>
      </el-alert>

      <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

      <el-descriptions :column="4" border class="desc">
        <el-descriptions-item label="凭证号">{{ doc.no }}</el-descriptions-item>
        <el-descriptions-item label="日期">{{ doc.date }}</el-descriptions-item>
        <el-descriptions-item label="来源">
          <el-tag size="small" effect="plain">{{ doc.sourceLabel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="摘要">{{ doc.summary }}</el-descriptions-item>
      </el-descriptions>

      <div class="body">
        <section class="main">
          <el-table :data="doc.lines" show-summary :summary-method="sumMethod" size="default">
            <el-table-column prop="accountCode" label="科目编码" width="110" />
            <el-table-column prop="accountName" label="科目名称" width="160" />
            <el-table-column prop="summary" label="摘要" min-width="160" />
            <el-table-column prop="debit" label="借方金额" width="140" align="right">
              <template #default="{ row }">
                <span :class="{ negative: row.debit < 0 }">
                  {{ row.debit === 0 ? '—' : `￥${Number(row.debit).toLocaleString()}` }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="credit" label="贷方金额" width="140" align="right">
              <template #default="{ row }">
                <span :class="{ negative: row.credit < 0 }">
                  {{ row.credit === 0 ? '—' : `￥${Number(row.credit).toLocaleString()}` }}
                </span>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无分录（空白草稿演示）" :image-size="60" />
            </template>
          </el-table>

          <div class="balance-row">
            <el-tag :type="balanced ? 'success' : 'danger'" effect="dark">
              {{ balanced ? '借贷平衡' : '借贷不平衡，禁止过账' }}
            </el-tag>
            <DocActions
              :status="doc.status"
              :reversed="doc.reversed"
              :readonly="user.isReadonly"
              @action="onAction"
            />
          </div>
        </section>

        <aside class="side">
          <DocTimeline :entries="doc.timeline" />
        </aside>
      </div>
    </template>
    <el-skeleton v-else :rows="8" animated />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.head,
.desc {
  background: var(--erp-bg-card);
  border-radius: var(--erp-radius-md);
}

.head {
  padding: var(--erp-space-sm) var(--erp-space-md);
  border: 1px solid var(--erp-border-color);
}

.title {
  font-size: var(--erp-font-size-lg);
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

.balance-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--erp-space-md);
}

.negative {
  color: var(--erp-color-danger);
}

.link {
  margin-left: var(--erp-space-sm);
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
