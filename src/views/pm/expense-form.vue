<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import { transitionDoc, type DocActionKey, type DocFlowLike } from '@/api/doc-flow'
import { getProjects, PROJECT_STATUS_LABEL, type Project } from '@/api/pm'
import { useUserStore } from '@/stores/user'

/**
 * 项目 · 费用报销单（P1 单据页模式，本地状态机演示口径）：
 * 费用类型/金额/事由必填校验 → 提交进入待审；关联项目从项目列表选择（跨模块引用）。
 */
interface ExpenseDoc extends DocFlowLike {
  id: string
  no: string
  expenseDate: string
  expenseType: string
  projectName: string
  amount: number
  reason: string
}

const user = useUserStore()

const doc = ref<ExpenseDoc>({
  id: 'exp-new',
  no: 'BX-2026-0042',
  expenseDate: '2026-12-19',
  expenseType: '',
  projectName: '',
  amount: 0,
  reason: '',
  status: 'draft',
  reversed: false,
  timeline: [
    { action: 'draft', operator: '演示用户', time: '2026-12-19 09:30:00', comment: '创建报销单' },
  ],
})

const EXPENSE_TYPES = ['差旅费', '业务招待费', '交通费', '办公费', '外协加工费', '其他']
const projectOptions = ref<Project[]>([])

onMounted(async () => {
  const res = await getProjects({ page: 1, size: 50 })
  projectOptions.value = res.rows.filter((p) => p.status !== 'closed')
})

function onAction(key: DocActionKey, comment?: string) {
  try {
    if (key === 'submit') {
      if (!doc.value.expenseType) {
        ElMessage.warning('请选择费用类型')
        return
      }
      if (doc.value.amount <= 0) {
        ElMessage.warning('报销金额必须大于 0')
        return
      }
      if (!doc.value.reason.trim()) {
        ElMessage.warning('请填写报销事由')
        return
      }
    }
    doc.value = transitionDoc(doc.value, key, comment, user.role?.name ?? '演示用户')
    ElMessage.success(
      key === 'submit'
        ? `报销单已提交，进入审批流（待审）：￥${doc.value.amount.toLocaleString()}`
        : '状态已流转',
    )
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
              <el-form-item label="报销单号">
                <el-input :model-value="doc.no" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="费用日期">
                <el-date-picker
                  v-model="doc.expenseDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  class="full"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="费用类型" required>
                <el-select v-model="doc.expenseType" placeholder="选择费用类型" class="full">
                  <el-option v-for="t in EXPENSE_TYPES" :key="t" :label="t" :value="t" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="关联项目">
                <el-select v-model="doc.projectName" placeholder="选择归集项目（可空）" clearable class="full">
                  <el-option
                    v-for="p in projectOptions"
                    :key="p.id"
                    :label="`${p.code} ${p.name}（${PROJECT_STATUS_LABEL[p.status]}）`"
                    :value="p.name"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="报销金额" required>
                <el-input-number
                  v-model="doc.amount"
                  :min="0"
                  :precision="2"
                  controls-position="right"
                  class="full"
                />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="报销事由" required>
                <el-input v-model="doc.reason" type="textarea" :rows="3" placeholder="费用发生背景与明细说明" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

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

.full {
  width: 100%;
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
