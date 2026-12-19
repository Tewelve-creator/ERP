<script setup lang="ts">
import type { TableColumnCtx } from 'element-plus'
import type { ColumnDef } from '@/types/common'

/** 报表页模式 · 报表表格：列定义驱动 + 固定底部合计行（summaryRow） */
const props = defineProps<{
  columns: ColumnDef[]
  /** unknown[]：接受任意实体接口数组（如 AgingRow[]），避免索引签名不兼容 */
  rows: unknown[]
  summaryRow?: Record<string, unknown>
}>()

function sumMethod({
  columns,
}: {
  columns: TableColumnCtx<Record<string, unknown>>[]
}): string[] {
  return columns.map((c) => {
    if (!c.property || !props.summaryRow) return ''
    const v = props.summaryRow[c.property]
    return v === undefined || v === null ? '' : String(v)
  })
}
</script>

<template>
  <el-table
    :data="rows"
    border
    :show-summary="!!summaryRow"
    :summary-method="sumMethod"
    class="report"
  >
    <el-table-column
      v-for="col in columns"
      :key="col.prop"
      :prop="col.prop"
      :label="col.label"
      :width="col.width"
      :fixed="col.fixed"
      align="right"
    >
      <template #default="scope">
        <slot :name="col.prop" :row="scope.row">{{ scope.row[col.prop] }}</slot>
      </template>
    </el-table-column>
    <template #empty>
      <el-empty description="暂无数据" :image-size="72" />
    </template>
  </el-table>
</template>

<style scoped>
.report {
  background: var(--erp-bg-card);
}
</style>
