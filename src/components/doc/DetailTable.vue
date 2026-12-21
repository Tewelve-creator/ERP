<script setup lang="ts">
import type { TableColumnCtx } from 'element-plus'
import type { DocLine } from '@/types/document'

/**
 * 单据页模式 · 明细行表格：
 * editable 时 qty/price 行内编辑并实时重算 amount 与合计行；否则纯展示；末行合计。
 */
const props = defineProps<{ lines: DocLine[]; editable?: boolean }>()
const emit = defineEmits<{ 'update:lines': [lines: DocLine[]] }>()

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function onCellChange(idx: number, field: 'qty' | 'price', val: number | undefined) {
  const next = props.lines.map((l, i) => {
    if (i !== idx) return l
    const qty = field === 'qty' ? (val ?? 0) : l.qty
    const price = field === 'price' ? (val ?? 0) : l.price
    return { ...l, qty, price, amount: round2(qty * price) }
  })
  emit('update:lines', next)
}

function sumMethod({ columns }: { columns: TableColumnCtx<DocLine>[] }): string[] {
  const total = round2(props.lines.reduce((s, l) => s + l.amount, 0))
  return columns.map((_, i) => {
    if (i === 0) return '合计'
    if (i === columns.length - 1) return `￥${total.toFixed(2)}`
    return ''
  })
}
</script>

<template>
  <el-table :data="lines" show-summary :summary-method="sumMethod" size="default">
    <el-table-column prop="code" label="编码" width="140" />
    <el-table-column prop="name" label="名称" min-width="180" />
    <el-table-column prop="qty" label="数量" width="140">
      <template #default="{ row, $index }">
        <el-input-number
          v-if="editable"
          :model-value="row.qty"
          :min="0"
          :precision="2"
          size="small"
          controls-position="right"
          aria-label="数量"
          @change="onCellChange($index, 'qty', $event ?? 0)"
        />
        <span v-else>{{ row.qty }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="unit" label="单位" width="80" />
    <el-table-column prop="price" label="单价（元）" width="150">
      <template #default="{ row, $index }">
        <el-input-number
          v-if="editable"
          :model-value="row.price"
          :min="0"
          :precision="2"
          size="small"
          controls-position="right"
          aria-label="单价"
          @change="onCellChange($index, 'price', $event ?? 0)"
        />
        <span v-else>{{ row.price.toFixed(2) }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="amount" label="金额（元）" width="130">
      <template #default="{ row }">￥{{ Number(row.amount).toFixed(2) }}</template>
    </el-table-column>
    <template #empty>
      <el-empty description="暂无明细" :image-size="60" />
    </template>
  </el-table>
</template>
