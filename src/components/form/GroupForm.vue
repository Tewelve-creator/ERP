<script setup lang="ts">
import { computed, ref } from 'vue'
import type { FormInstance } from 'element-plus'
import type { FormField, FormGroup } from '@/types/form'

/**
 * 表单页模式 · 分组表单：
 * required 自动生成校验；提交前 validate，不通过滚动到首个错误字段；
 * tip 渲染为问号气泡（UX-006 字段说明）；readonly 全部禁用。
 * 契约：父组件传入响应式对象，组件就地更新其属性并 emit update:modelValue（同一引用，无循环）。
 */
const props = defineProps<{
  groups: FormGroup[]
  modelValue: Record<string, unknown>
  readonly?: boolean
}>()
const emit = defineEmits<{
  'update:modelValue': [v: Record<string, unknown>]
  submit: [v: Record<string, unknown>]
}>()

const formRef = ref<FormInstance | null>(null)

const rules = computed(() => {
  const r: Record<string, { required: true; message: string; trigger: string[] }[]> = {}
  for (const g of props.groups) {
    for (const f of g.fields) {
      if (f.required) {
        r[f.prop] = [{ required: true, message: `${f.label}不能为空`, trigger: ['blur', 'change'] }]
      }
    }
  }
  return r
})

function onChange() {
  emit('update:modelValue', props.modelValue)
}

async function onSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch (fields) {
    const first = Object.keys((fields ?? {}) as Record<string, unknown>)[0]
    if (first) formRef.value.scrollToField(first)
    return
  }
  emit('submit', props.modelValue)
}

function onReset() {
  formRef.value?.resetFields()
  onChange()
}

function controlType(f: FormField): string {
  return f.type
}
</script>

<template>
  <el-form
    ref="formRef"
    :model="modelValue"
    :rules="rules"
    :disabled="readonly"
    label-width="110px"
    class="group-form"
  >
    <fieldset v-for="g in groups" :key="g.title" class="group">
      <legend>{{ g.title }}</legend>
      <el-row :gutter="16">
        <el-col v-for="f in g.fields" :key="f.prop" :span="f.span ?? 12">
          <el-form-item :prop="f.prop">
            <template #label>
              <span class="label">
                {{ f.label }}
                <el-tooltip v-if="f.tip" :content="f.tip" placement="top">
                  <el-icon class="tip"><component :is="'QuestionFilled'" /></el-icon>
                </el-tooltip>
              </span>
            </template>
            <el-input
              v-if="controlType(f) === 'input'"
              v-model="modelValue[f.prop] as string"
              @change="onChange"
            />
            <el-input-number
              v-else-if="controlType(f) === 'number'"
              v-model="modelValue[f.prop] as number"
              :precision="2"
              controls-position="right"
              class="full"
              @change="onChange"
            />
            <el-select
              v-else-if="controlType(f) === 'select'"
              v-model="modelValue[f.prop] as string"
              clearable
              class="full"
              @change="onChange"
            >
              <el-option v-for="o in f.options ?? []" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
            <el-date-picker
              v-else-if="controlType(f) === 'date'"
              v-model="modelValue[f.prop] as string"
              type="date"
              value-format="YYYY-MM-DD"
              class="full"
              @change="onChange"
            />
            <el-input
              v-else
              v-model="modelValue[f.prop] as string"
              type="textarea"
              :rows="3"
              @change="onChange"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </fieldset>

    <div class="foot">
      <el-tooltip content="只读角色" :disabled="!readonly">
        <el-button type="primary" :disabled="readonly" @click="onSubmit">提交</el-button>
      </el-tooltip>
      <el-tooltip content="只读角色" :disabled="!readonly">
        <el-button :disabled="readonly" @click="onReset">重置</el-button>
      </el-tooltip>
    </div>
  </el-form>
</template>

<style scoped>
.group {
  margin: 0 0 var(--erp-space-md);
  padding: var(--erp-space-md);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.group legend {
  padding: 0 var(--erp-space-sm);
  font-weight: 600;
  color: var(--erp-text-primary);
}

.label {
  display: inline-flex;
  align-items: center;
  gap: var(--erp-space-xs);
}

.tip {
  color: var(--erp-text-secondary);
  cursor: help;
}

.full {
  width: 100%;
}

.foot {
  display: flex;
  gap: var(--erp-space-sm);
}
</style>
