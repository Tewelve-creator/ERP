<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import { getArApList, type ArApItem } from '@/api/finance'
import { getCustomers } from '@/api/mdm'
import { transitionDoc, type DocActionKey, type DocFlowLike } from '@/api/doc-flow'
import { useUserStore } from '@/stores/user'

/**
 * 财务 · 收款登记单（FIN-103：收款登记关联应收，支持预收与核销）。
 * 客户选择 → 过滤未清应收发票（多选）→ 本次核销金额自动 = min(选中未清合计, 输入)。
 */
interface ReceiptDoc extends DocFlowLike {
  id: string
  no: string
  customerName: string
  settleMode: string
  settleDate: string
  amount: number
  remark: string
}

const route = useRoute()
const user = useUserStore()

const doc = ref<ReceiptDoc>({
  id: 'rc-new',
  no: 'SK-2026-0057',
  customerName: '',
  settleMode: '月结',
  settleDate: '2026-12-19',
  amount: 0,
  remark: '',
  status: 'draft',
  reversed: false,
  timeline: [
    { action: 'draft', operator: '演示用户', time: '2026-12-19 09:00:00', comment: '创建收款单' },
  ],
})

const customerOptions = ref<{ label: string; value: string }[]>([])
const invoices = ref<ArApItem[]>([])
const selectedInvoices = ref<ArApItem[]>([])
const amountInput = ref<number>(0)

const selectedOutstanding = computed(() =>
  selectedInvoices.value.reduce((s, x) => s + x.outstanding, 0),
)
/** 本次核销金额 = min(输入, 选中未清合计)；未选发票时为 0 */
const effectiveAmount = computed(() =>
  selectedInvoices.value.length === 0
    ? 0
    : Math.min(amountInput.value || selectedOutstanding.value, selectedOutstanding.value),
)

onMounted(async () => {
  const res = await getCustomers({ page: 1, size: 100 })
  customerOptions.value = res.rows.map((c) => ({ label: `${c.name}（${c.code}）`, value: c.name }))
  const party = route.query.party
  if (typeof party === 'string' && party) {
    doc.value.customerName = party
    if (typeof route.query.no === 'string') doc.value.remark = `关联发票：${route.query.no}`
    await loadInvoices()
  }
})

async function loadInvoices() {
  if (!doc.value.customerName) {
    invoices.value = []
    return
  }
  const res = await getArApList({ page: 1, size: 50, kind: 'ar' })
  invoices.value = res.rows.filter(
    (r) => r.partyName === doc.value.customerName && r.outstanding > 0,
  )
  selectedInvoices.value = [...invoices.value]
  amountInput.value = selectedOutstanding.value
}

function onCustomerChange() {
  selectedInvoices.value = []
  void loadInvoices()
}

function onSelectionChange(rows: unknown[]) {
  selectedInvoices.value = rows as ArApItem[]
  amountInput.value = selectedInvoices.value.reduce((s, x) => s + x.outstanding, 0)
}

function onAction(key: DocActionKey, comment?: string) {
  try {
    if (key === 'submit') {
      if (!doc.value.customerName) {
        ElMessage.warning('请先选择客户')
        return
      }
      if (effectiveAmount.value <= 0) {
        ElMessage.warning('本次核销金额必须大于 0（请勾选应收发票）')
        return
      }
      doc.value.amount = effectiveAmount.value
    }
    // transitionDoc 返回新对象并自动追加时间轴条目
    doc.value = transitionDoc(doc.value, key, comment, user.role?.name ?? '演示用户')
    ElMessage.success(key === 'submit' ? `已提交：核销 ￥${doc.value.amount.toLocaleString()}` : '状态已流转')
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}
</script>

<template>
  <div class="page">
    <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

    <div class="body">
      <section class="main">
        <el-form label-width="110px" :disabled="doc.status !== 'draft' || user.isReadonly">
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="收款单号">
                <el-input :model-value="doc.no" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="收款日期">
                <el-date-picker v-model="doc.settleDate" type="date" value-format="YYYY-MM-DD" class="full" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="客户" required>
                <el-select
                  v-model="doc.customerName"
                  filterable
                  placeholder="选择客户后加载未清应收发票"
                  class="full"
                  @change="onCustomerChange"
                >
                  <el-option v-for="o in customerOptions" :key="o.value" :label="o.label" :value="o.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="结算方式">
                <el-select v-model="doc.settleMode" class="full">
                  <el-option v-for="m in ['现结', '月结', '账期', '分期', '票据']" :key="m" :label="m" :value="m" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="本次核销金额">
                <el-input-number v-model="amountInput" :min="0" :precision="2" class="full" controls-position="right" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="实际生效金额">
                <el-text type="primary" size="large">￥{{ effectiveAmount.toLocaleString() }}</el-text>
                <el-text type="info" size="small" class="hint">
                  = min(输入金额, 选中发票未清合计 ￥{{ selectedOutstanding.toLocaleString() }})
                </el-text>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input v-model="doc.remark" type="textarea" :rows="2" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

        <h3 class="sec">关联应收发票（多选，自动带出未清金额）</h3>
        <el-table
          :data="invoices"
          size="small"
          row-key="id"
          @selection-change="onSelectionChange"
        >
          <el-table-column type="selection" width="42" :selectable="() => doc.status === 'draft' && !user.isReadonly" />
          <el-table-column prop="no" label="发票号" width="150" />
          <el-table-column prop="amount" label="金额（元）" width="120" align="right">
            <template #default="{ row }">￥{{ Number(row.amount).toLocaleString() }}</template>
          </el-table-column>
          <el-table-column prop="outstanding" label="未清（元）" width="120" align="right">
            <template #default="{ row }">￥{{ Number(row.outstanding).toLocaleString() }}</template>
          </el-table-column>
          <el-table-column prop="dueDate" label="到期日" />
          <template #empty>
            <el-empty :description="doc.customerName ? '该客户无未清应收发票' : '请先选择客户'" :image-size="60" />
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
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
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

.sec {
  margin: 0;
  font-size: var(--erp-font-size-base);
  color: var(--erp-text-primary);
}

.full {
  width: 100%;
}

.hint {
  margin-left: var(--erp-space-sm);
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
