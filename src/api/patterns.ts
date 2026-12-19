import { mockRequest } from './request'
import { queryPatternRows } from '@/mock/patterns'
import type { PageQuery, PageResult } from '@/types/common'
import type { DocStatus } from '@/types/document'

/** 列表页模式演示行 */
export interface PatternRow {
  id: string
  code: string
  name: string
  status: DocStatus
  amount: number
  createdAt: string
}

export function getPatternRows(q: PageQuery): Promise<PageResult<PatternRow>> {
  return mockRequest(() => queryPatternRows(q), 250)
}
