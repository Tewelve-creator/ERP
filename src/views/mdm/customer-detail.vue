<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import GroupForm from '@/components/form/GroupForm.vue'
import { getCustomerDetail, type Customer } from '@/api/mdm'
import type { FormGroup } from '@/types/form'
import type { DictItem } from '@/types/common'
import { useUserStore } from '@/stores/user'

/** 主数据 · 客户详情（表单页模式 + 信用额度概览，联动 FIN-105） */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const code = String(route.params.id)
const item = ref<Customer | null>(null)
const model = ref<Record<string, unknown>>({})
const editMode = ref(false)

const levelOptions: DictItem[] = [
  { label: '战略', value: 'strategic' },
  { label: '重要', value: 'important' },
  { label: '一般', value: 'general' },
]
const statusOptions: DictItem[] = [
  { label: '启用', value: 'enabled' },
  { label: '停用', value: 'disabled' },
]

const groups: FormGroup[] = [
  {
    title: '基本信息',
    fields: [
      { prop: 'code', label: '客户编码', type: 'input', required: true, tip: '编码规则：CUS-流水 4 位；保存后不可修改' },
      { prop: 'name', label: '客户名称', type: 'input', required: true },
      { prop: 'level', label: '客户等级', type: 'select', required: true, options: levelOptions },
      { prop: 'contact', label: '联系人', type: 'input', required: true },
      { prop: 'phone', label: '电话', type: 'input' },
      { prop: 'status', label: '状态', type: 'select', options: statusOptions },
    ],
  },
]

const pct = computed(() =>
  item.value && item.value.creditLimit > 0
    ? Math.round((item.value.creditUsed / item.value.creditLimit) * 100)
    : 0,
)
const available = computed(() =>
  item.value ? item.value.creditLimit - item.value.creditUsed : 0,
)
const formReadonly = computed(() => !editMode.value || user.isReadonly)

onMounted(async () => {
  const found = await getCustomerDetail(code)
  item.value = found ?? null
  if (found) model.value = { ...found }
})

function startEdit() {
  model.value = { ...(item.value as Customer) }
  editMode.value = true
}

function cancelEdit() {
  model.value = { ...(item.value as Customer) }
  editMode.value = false
}

function onSave() {
  if (user.isReadonly) return
  item.value = { ...(item.value as Customer), ...(model.value as Partial<Customer>) }
  editMode.value = false
  ElMessage.success('已保存（原型演示：仅内存态）')
}
</script>

<template>
  <div class="page">
    <el-page-header class="head" @back="router.push('/mdm/customer')">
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

    <template v-if="item">
      <section class="card">
        <h3>信用概览（FIN-105 / SCM-203 联动）</h3>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="信用额度">
            ￥{{ item.creditLimit.toLocaleString() }}
          </el-descriptions-item>
          <el-descriptions-item label="已占用">
            <span :class="{ over: pct > 80 }">￥{{ item.creditUsed.toLocaleString() }}（{{ pct }}%）</span>
          </el-descriptions-item>
          <el-descriptions-item label="可用">￥{{ available.toLocaleString() }}</el-descriptions-item>
        </el-descriptions>
        <el-progress
          :percentage="pct"
          :stroke-width="10"
          :status="pct > 80 ? 'exception' : undefined"
          class="credit-bar"
        />
        <el-alert v-if="pct > 80" type="warning" :closable="false" show-icon class="warn">
          <template #title>
            信用占用超过 80%：下单/发货将触发额度校验，超限拦截或升级审批（规则可配置）。
          </template>
        </el-alert>
      </section>

      <GroupForm v-model="model" :groups="groups" :readonly="formReadonly" @submit="onSave" />
    </template>
    <el-empty v-else description="客户不存在或已被删除">
      <el-button type="primary" @click="router.push('/mdm/customer')">返回列表</el-button>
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

.credit-bar {
  margin-top: var(--erp-space-md);
}

.warn {
  margin-top: var(--erp-space-md);
}

.over {
  color: var(--erp-color-danger);
  font-weight: 600;
}
</style>
