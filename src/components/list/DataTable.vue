<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ColumnDef } from '@/types/common'

/**
 * 列表页模式 · 数据表格：
 * - 列自定义：表头右侧齿轮 popover，选择持久化 localStorage `erp-cols-${tableId}`（UX-001）
 * - 分页 sizes 10/20/50；空数据 → 「暂无数据」空态
 * - 每列提供以 prop 命名的作用域插槽（#default 回退原始值），供业务页渲染标签/格式化
 */
const props = defineProps<{
  tableId: string
  columns: ColumnDef[]
  rows: unknown[]
  total: number
  loading?: boolean
  selectable?: boolean
}>()

const emit = defineEmits<{
  'page-change': [page: number, size: number]
  'sort-change': [prop: string, order: 'ascending' | 'descending' | null]
  'selection-change': [rows: unknown[]]
}>()

const page = ref(1)
const size = ref(10)
const visibleProps = ref<string[]>([])

const storageKey = computed(() => `erp-cols-${props.tableId}`)
const visibleCols = computed(() => props.columns.filter((c) => visibleProps.value.includes(c.prop)))

function initCols() {
  const defaults = props.columns.filter((c) => !c.defaultHidden).map((c) => c.prop)
  const saved = localStorage.getItem(storageKey.value)
  if (saved) {
    try {
      const parsed = (JSON.parse(saved) as string[]).filter((p) =>
        props.columns.some((c) => c.prop === p),
      )
      if (parsed.length > 0) {
        visibleProps.value = parsed
        return
      }
    } catch {
      // 损坏的持久化数据 → 回退默认列
    }
  }
  visibleProps.value = defaults
}

watch(storageKey, initCols, { immediate: true })
watch(
  () => props.columns,
  () => initCols(),
)

function onColsChange(vals: unknown) {
  visibleProps.value = vals as string[]
  localStorage.setItem(storageKey.value, JSON.stringify(visibleProps.value))
}

function resetPage() {
  page.value = 1
}

defineExpose({ resetPage })
</script>

<template>
  <section class="data-table">
    <div class="toolbar">
      <el-popover placement="bottom-end" :width="220" trigger="click">
        <template #reference>
          <el-button text aria-label="列自定义">
            <el-icon><component :is="'Setting'" /></el-icon>
            列
          </el-button>
        </template>
        <el-checkbox-group :model-value="visibleProps" class="col-picker" @change="onColsChange">
          <el-checkbox v-for="c in columns" :key="c.prop" :value="c.prop">
            {{ c.label }}
          </el-checkbox>
        </el-checkbox-group>
      </el-popover>
    </div>

    <el-table
      v-loading="loading"
      :data="rows"
      row-key="id"
      @sort-change="
        ({ prop, order }: { prop: string; order: 'ascending' | 'descending' | null }) =>
          emit('sort-change', prop, order)
      "
      @selection-change="(rows: unknown[]) => emit('selection-change', rows)"
    >
      <el-table-column v-if="selectable" type="selection" width="42" reserve-selection />
      <el-table-column
        v-for="col in visibleCols"
        :key="col.prop"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :fixed="col.fixed"
        :sortable="col.sortable ? 'custom' : false"
      >
        <template #default="scope">
          <slot :name="col.prop" :row="scope.row">{{ scope.row[col.prop] }}</slot>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无数据" :image-size="72" />
      </template>
    </el-table>

    <el-pagination
      v-model:current-page="page"
      v-model:page-size="size"
      class="pager"
      :total="total"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next"
      background
      @current-change="emit('page-change', page, size)"
      @size-change="
        resetPage(); emit('page-change', page, size)
      "
    />
  </section>
</template>

<style scoped>
.data-table {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--erp-space-sm);
}

.col-picker {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-xs);
}

.pager {
  margin-top: var(--erp-space-md);
  justify-content: flex-end;
}
</style>
