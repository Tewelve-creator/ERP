<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import GroupForm from '@/components/form/GroupForm.vue'
import { getMaterialDetail, type Material } from '@/api/mdm'
import type { FormGroup } from '@/types/form'
import type { DictItem } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 主数据 · 物料详情（表单页模式：只读展示 ⇄ 编辑；编码规则 tip 呼应 DEV-MDM-01） */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const code = String(route.params.id)
const item = ref<Material | null>(null)
const model = ref<Record<string, unknown>>({})
const editMode = ref(false)

const categoryOptions: DictItem[] = [
  { label: '原材料', value: '原材料' },
  { label: '电子件', value: '电子件' },
  { label: '结构件', value: '结构件' },
  { label: '辅料', value: '辅料' },
]
const unitOptions: DictItem[] = ['张', '根', '台', '套', '米', '块', '条'].map((u) => ({
  label: u,
  value: u,
}))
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
      { prop: 'status', label: '状态', type: 'select', options: statusOptions },
      { prop: 'remark', label: '备注', type: 'textarea', span: 24 },
    ],
  },
]

const formReadonly = computed(() => !editMode.value || user.isReadonly)

onMounted(async () => {
  const found = await getMaterialDetail(code)
  item.value = found ?? null
  if (found) model.value = { ...found }
})

function startEdit() {
  model.value = { ...(item.value as Material) }
  editMode.value = true
}

function cancelEdit() {
  model.value = { ...(item.value as Material) }
  editMode.value = false
}

function onSave() {
  if (user.isReadonly) return
  item.value = { ...(item.value as Material), ...(model.value as Partial<Material>) }
  editMode.value = false
  ElMessage.success('已保存（原型演示：仅内存态，刷新恢复种子数据）')
}
</script>

<template>
  <div class="page">
    <el-page-header class="head" @back="router.push('/mdm/material')">
      <template #content>
        <span class="title">
          {{ item ? item.name : code }}
          <el-tag v-if="item" size="small" :type="item.status === 'enabled' ? 'success' : 'info'">
            {{ item.status === 'enabled' ? '启用' : '停用' }}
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

    <GroupForm v-if="item" v-model="model" :groups="groups" :readonly="formReadonly" @submit="onSave" />
    <el-empty v-else description="物料不存在或已被删除">
      <el-button type="primary" @click="router.push('/mdm/material')">返回列表</el-button>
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

.head {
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
</style>
