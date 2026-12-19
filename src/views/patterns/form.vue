<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import GroupForm from '@/components/form/GroupForm.vue'
import { getPatternFormModel } from '@/api/patterns'
import type { FormGroup } from '@/types/form'
import type { DictItem } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 模式演示 · 表单页（README 模式索引 #3）：分组表单 + 必填校验 + 编码规则 tip */
const user = useUserStore()

const categoryOptions: DictItem[] = [
  { label: '原材料', value: 'raw' },
  { label: '半成品', value: 'semi' },
  { label: '产成品', value: 'fin' },
  { label: '电子件', value: 'elec' },
]
const unitOptions: DictItem[] = [
  { label: '张', value: '张' },
  { label: '件', value: '件' },
  { label: '台', value: '台' },
  { label: '米', value: '米' },
  { label: '千克', value: '千克' },
]
const statusOptions: DictItem[] = [
  { label: '启用', value: 'enabled' },
  { label: '停用', value: 'disabled' },
]

const groups: FormGroup[] = [
  {
    title: '基本信息',
    fields: [
      {
        prop: 'code',
        label: '物料编码',
        type: 'input',
        required: true,
        tip: '编码规则：MAT-大类 2 位-流水 4 位；保存后不可修改',
      },
      { prop: 'name', label: '物料名称', type: 'input', required: true },
      { prop: 'spec', label: '规格型号', type: 'input' },
      { prop: 'category', label: '物料类别', type: 'select', required: true, options: categoryOptions },
    ],
  },
  {
    title: '库存与状态',
    fields: [
      { prop: 'unit', label: '基本单位', type: 'select', required: true, options: unitOptions },
      { prop: 'safetyStock', label: '安全库存', type: 'number', required: true },
      { prop: 'effectiveDate', label: '生效日期', type: 'date' },
      { prop: 'status', label: '状态', type: 'select', options: statusOptions },
      { prop: 'remark', label: '备注', type: 'textarea', span: 24 },
    ],
  },
]

const model = ref<Record<string, unknown>>({})
const readonlyDemo = ref(false)

onMounted(async () => {
  model.value = await getPatternFormModel()
})

function onSubmit(v: Record<string, unknown>) {
  ElMessage.success(`已提交（原型演示）：${String(v.code)} ${String(v.name)}`)
}
</script>

<template>
  <div class="page">
    <div class="head">
      <h2>表单页模式 · 演示（物料维护）</h2>
      <div class="switch">
        <span>只读预览</span>
        <el-switch v-model="readonlyDemo" aria-label="只读预览开关" />
      </div>
    </div>
    <GroupForm
      v-if="Object.keys(model).length > 0"
      v-model="model"
      :groups="groups"
      :readonly="readonlyDemo || user.isReadonly"
      @submit="onSubmit"
    />
    <el-skeleton v-else :rows="6" animated />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  max-width: 900px;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.head h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.switch {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
  color: var(--erp-text-secondary);
  font-size: var(--erp-font-size-sm);
}
</style>
