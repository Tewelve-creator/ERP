import type { PageQuery, PageResult } from '@/types/common'
import type { DocStatus } from '@/types/document'
import type { PatternRow } from '@/api/patterns'
import { paginate } from '@/api/request'

const NAMES = [
  '冷轧钢板 SPCC-1.0',
  '不锈钢管 304-Φ25',
  '伺服电机 750W',
  '行星减速机 PLF60',
  '深沟球轴承 6204',
  '铝合金型材 6063',
  'PLC 模块 CPU226',
  '液压泵站 YB-25',
]

const STATUSES: DocStatus[] = ['draft', 'pending', 'approved', 'posted', 'closed']

/** 34 行演示数据（模块级内存态，会话内稳定） */
export const PATTERN_ROWS: PatternRow[] = Array.from({ length: 34 }, (_, i) => ({
  id: `pr-${String(i + 1).padStart(4, '0')}`,
  code: `DEMO-${String(i + 1).padStart(4, '0')}`,
  name: `${NAMES[i % NAMES.length]}（批次 ${Math.floor(i / NAMES.length) + 1}）`,
  status: STATUSES[i % STATUSES.length],
  amount: Math.round((1200 + i * 350.5) * 100) / 100,
  createdAt: `2026-12-${String((i % 28) + 1).padStart(2, '0')}`,
}))

/**
 * 列表查询：keyword（编码/名称）+ status 筛选，
 * sortProp/sortOrder（'ascending'|'descending'|null，来自 DataTable sort-change）排序，分页切片。
 */
export function queryPatternRows(q: PageQuery): PageResult<PatternRow> {
  let rows = [...PATTERN_ROWS]

  const kw = typeof q.keyword === 'string' ? q.keyword.trim().toLowerCase() : ''
  if (kw) {
    rows = rows.filter(
      (r) => r.code.toLowerCase().includes(kw) || r.name.toLowerCase().includes(kw),
    )
  }
  if (typeof q.status === 'string' && q.status) {
    rows = rows.filter((r) => r.status === q.status)
  }

  const sortProp = typeof q.sortProp === 'string' ? q.sortProp : ''
  const sortOrder = q.sortOrder as 'ascending' | 'descending' | null | undefined
  if (sortProp && sortOrder) {
    const dir = sortOrder === 'ascending' ? 1 : -1
    rows.sort((a, b) => {
      const av = a[sortProp as keyof PatternRow]
      const bv = b[sortProp as keyof PatternRow]
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
      return String(av).localeCompare(String(bv)) * dir
    })
  }

  return paginate(rows, q.page, q.size)
}
