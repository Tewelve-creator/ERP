import type { PageQuery, PageResult } from '@/types/common'
import type { DocStatus } from '@/types/document'
import type { PatternDoc, PatternRow } from '@/api/patterns'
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

/** 单据页模式演示单据（草稿态，4 行明细；每次读取返回深拷贝，演示互不污染） */
export const PATTERN_DOC: PatternDoc = {
  id: 'pd-0001',
  no: 'DEMO-DOC-0001',
  title: '演示单据 · 钢材采购入库',
  date: '2026-12-15',
  status: 'draft',
  reversed: false,
  lines: [
    { id: 'l1', code: 'MAT-GG-0001', name: '冷轧钢板 SPCC-1.0', qty: 120, unit: '张', price: 185.5, amount: 22260 },
    { id: 'l2', code: 'MAT-GG-0002', name: '不锈钢管 304-Φ25', qty: 60, unit: '根', price: 96, amount: 5760 },
    { id: 'l3', code: 'MAT-DZ-0003', name: '伺服电机 750W', qty: 8, unit: '台', price: 1250, amount: 10000 },
    { id: 'l4', code: 'MAT-LX-0004', name: '铝合金型材 6063', qty: 200, unit: '米', price: 32.8, amount: 6560 },
  ],
  timeline: [
    { action: 'draft', operator: '张采购', time: '2026-12-15 09:30:00', comment: '创建单据' },
  ],
}

export function getPatternDocById(id: string): PatternDoc | undefined {
  return PATTERN_DOC.id === id ? structuredClone(PATTERN_DOC) : undefined
}
