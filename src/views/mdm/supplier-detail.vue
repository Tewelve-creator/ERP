<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import GroupForm from '@/components/form/GroupForm.vue'
import { getSupplierDetail, type Supplier } from '@/api/mdm'
import type { FormGroup } from '@/types/form'
import type { DictItem } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 主数据 · 供应商详情（待准入状态呼应 SCM-102 / AI-203：AI 初审建议 + 人工终审） */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const code = String(route.params.id)
const item = ref<Supplier | null>(null)
const model = ref<Record<string, unknown>>({})
const editMode = ref(false)

const STATUS_LABEL: Record<Supplier['status'], string> = {
  pending: '待准入',
  approved: '已准入',
  blocked: '已冻结',
}
const STATUS_TAG: Record<Supplier['status'], 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  blocked: 'danger',
}

const categoryOptions: DictItem[] = [
  { label: '原材料', value: '原材料' },
  { label: '电子件', value: '电子件' },
  { label: '结构件', value: '结构件' },
  { label: '辅料', value: '辅料' },
]
const statusOptions: DictItem[] = [
  { label: '待准入', value: 'pending' },
  { label: '已准入', value: 'approved' },
  { label: '已冻结', value: 'blocked' },
]

const groups: FormGroup[] = [
  {
    title: '基本信息',
    fields: [
      { prop: 'code', label: '供应商编码', type: 'input', required: true, tip: '编码规则：SUP-流水 4 位；保存后不可修改' },
      { prop: 'name', label: '供应商名称', type: 'input', required: true },
      { prop: 'category', label: '供应类别', type: 'select', required: true, options: categoryOptions },
      { prop: 'status', label: '准入状态', type: 'select', options: statusOptions },
    ],
  },
]

const formReadonly = computed(() => !editMode.value || user.isReadonly)

onMounted(async () => {
  const found = await getSupplierDetail(code)
  item.value = found ?? null
  if (found) model.value = { ...found }
})

function startEdit() {
  model.value = { ...(item.value as Supplier) }
  editMode.value = true
}

function cancelEdit() {
  model.value = { ...(item.value as Supplier) }
  editMode.value = false
}

function onSave() {
  if (user.isReadonly) return
  item.value = { ...(item.value as Supplier), ...(model.value as Partial<Supplier>) }
  editMode.value = false
  ElMessage.success('已保存（原型演示：仅内存态）')
}
</script>

<template>
  <div class="page">
    <el-page-header class="head" @back="router.push('/mdm/supplier')">
      <template #content>
        <span class="title">
          {{ item ? item.name : code }}
          <el-tag v-if="item" size="small" :type="STATUS_TAG[item.status]">
            {{ STATUS_LABEL[item.status] }}
          </el-tag>
        </span>
      </template>
      <template #extra>
        <template v-if="item">
          <el-button v-if="!editMode" type="primary" :disabled="user.isReadonly" @click="startEdit">
            编辑
          </el-button>
          <template v-else>
            <el-tooltip content="只读角色" :disabled="!user.isReadonly">
              <el-button type="primary" :disabled="user.isReadonly" @click="onSave">保存</el-button>
            </el-tooltip>
            <el-button @click="cancelEdit">取消</el-button>
          </template>
        </template>
      </template>
    </el-page-header>

    <template v-if="item">
      <el-alert v-if="item.status === 'pending'" type="warning" :closable="false" show-icon>
        <template #title>
          待准入：AI 供应商准入审核智能体将出具资质/报价/评级初审建议，最终由人工审批决定（SCM-102 /
          AI-203；智能体仅建议、不直接准入 —— REQ-203）。
        </template>
      </el-alert>
      <el-alert v-else-if="item.status === 'blocked'" type="error" :closable="false" show-icon>
        <template #title>已冻结：不可参与询价与新采购订单；存量订单执行完毕后自动关闭合作。</template>
      </el-alert>

      <section class="card">
        <h3>评级与资质</h3>
        <div class="rating-row">
          <span class="label">合作评级</span>
          <el-rate :model-value="item.rating" disabled show-score score-template="{value} / 5" />
        </div>
        <div class="qual-row">
          <span class="label">资质文件</span>
          <span class="quals">
            <el-tag v-for="q in item.qualifications" :key="q" size="small" effect="plain">
              {{ q }}
            </el-tag>
            <el-text v-if="item.qualifications.length === 0" type="info" size="small">
              暂无资质文件（待补充）
            </el-text>
          </span>
        </div>
      </section>

      <GroupForm v-model="model" :groups="groups" :readonly="formReadonly" @submit="onSave" />
    </template>
    <el-empty v-else description="供应商不存在或已被删除">
      <el-button type="primary" @click="router.push('/mdm/supplier')">返回列表</el-button>
    </el-empty>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  max-width: 900px;
}

.head,
.card {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.title {
  display: inline-flex;
  align-items: center;
  gap: var(--erp-space-sm);
  font-size: var(--erp-font-size-lg);
}

.card h3 {
  margin: 0 0 var(--erp-space-md);
  font-size: var(--erp-font-size-base);
  color: var(--erp-text-primary);
}

.rating-row,
.qual-row {
  display: flex;
  align-items: center;
  gap: var(--erp-space-md);
  margin-bottom: var(--erp-space-sm);
}

.label {
  color: var(--erp-text-secondary);
  width: 70px;
  flex-shrink: 0;
}

.quals {
  display: inline-flex;
  gap: var(--erp-space-xs);
  flex-wrap: wrap;
}
</style>
