import type { EChartsOption } from 'echarts'
import { mockRequest } from './request'
import {
  buildPatternReport,
  getPatternDocById,
  PATTERN_DASHBOARD,
  PATTERN_FORM_MODEL,
  PATTERN_ORG_TREE,
  PATTERN_PERMS,
  PATTERN_SUGGESTIONS,
  queryPatternRows,
} from '@/mock/patterns'
import type { ColumnDef, PageQuery, PageResult } from '@/types/common'
import type { DocLine, DocStatus, DocTimelineEntry, TimelineAction } from '@/types/document'
import type { AiSuggestion } from '@/types/ai'
import type { StatData, TodoItem } from '@/types/dashboard'
import type { OrgNodeData } from '@/types/org'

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

/** 单据页模式演示单据 */
export interface PatternDoc {
  id: string
  no: string
  title: string
  date: string
  status: DocStatus
  reversed: boolean
  lines: DocLine[]
  timeline: DocTimelineEntry[]
}

export type DocActionKey = 'submit' | 'approve' | 'reject' | 'post' | 'reverse' | 'close'

export function getPatternDoc(id: string): Promise<PatternDoc> {
  return mockRequest(() => {
    const d = getPatternDocById(id)
    if (!d) throw new Error(`单据不存在: ${id}`)
    return d
  }, 250)
}

/**
 * 状态机唯一实现（纯函数；任务 12 将抽取至 api/doc-flow.ts 供全部单据页共用）：
 * submit: draft→pending；approve: pending→approved；reject: pending→draft（意见入时间轴）；
 * post: approved→posted；reverse: posted→reversed 标记（状态保持 posted，FIN-003 保留关联）；
 * close: posted→closed。非法流转抛错。
 */
export function transitionDoc(
  doc: PatternDoc,
  action: DocActionKey,
  comment?: string,
  operator = '演示用户',
): PatternDoc {
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
  const next: PatternDoc = { ...doc, lines: [...doc.lines], timeline: [...doc.timeline] }
  const push = (a: TimelineAction, c?: string) =>
    next.timeline.push({ action: a, operator, time: now, comment: c })
  const invalid = (): never => {
    throw new Error(`非法状态流转：${doc.status} 不能执行 ${action}`)
  }

  switch (action) {
    case 'submit':
      if (doc.status !== 'draft') invalid()
      next.status = 'pending'
      push('pending')
      break
    case 'approve':
      if (doc.status !== 'pending') invalid()
      next.status = 'approved'
      push('approved')
      break
    case 'reject':
      if (doc.status !== 'pending') invalid()
      next.status = 'draft'
      push('rejected', comment)
      break
    case 'post':
      if (doc.status !== 'approved') invalid()
      next.status = 'posted'
      push('posted')
      break
    case 'reverse':
      if (doc.status !== 'posted' || doc.reversed) invalid()
      next.reversed = true
      push('reversed', comment ?? '红冲处理，保留与原单据关联')
      break
    case 'close':
      if (doc.status !== 'posted' || doc.reversed) invalid()
      next.status = 'closed'
      push('closed')
      break
    default:
      invalid()
  }
  return next
}

/** AI 建议卡演示数据（独立于任务 14 的跨页共享池；深拷贝避免演示间污染） */
export function getPatternSuggestions(): Promise<AiSuggestion[]> {
  return mockRequest(() => structuredClone(PATTERN_SUGGESTIONS), 250)
}

/** 仪表盘演示数据（任务 9） */
export interface PatternDashboard {
  stats: StatData[]
  revenueTrend: EChartsOption
  costPie: EChartsOption
  todos: TodoItem[]
}

export function getPatternDashboard(): Promise<PatternDashboard> {
  return mockRequest(() => structuredClone(PATTERN_DASHBOARD), 250)
}

/** 报表演示数据（任务 9）：期间 × 组织维度切换重新出数 */
export interface PatternReport {
  columns: ColumnDef[]
  rows: Record<string, unknown>[]
  summaryRow: Record<string, unknown>
}

export function getPatternReport(period: string, orgId: string): Promise<PatternReport> {
  return mockRequest(() => buildPatternReport(period, orgId), 300)
}

/** 表单演示初始模型（任务 9） */
export function getPatternFormModel(): Promise<Record<string, unknown>> {
  return mockRequest(() => ({ ...PATTERN_FORM_MODEL }), 150)
}

/** 配置页演示：组织树 + 权限域（任务 9） */
export function getPatternOrgTree(): Promise<OrgNodeData[]> {
  return mockRequest(() => structuredClone(PATTERN_ORG_TREE), 200)
}

export function getPatternPerms(): Promise<{ key: string; name: string }[]> {
  return mockRequest(() => [...PATTERN_PERMS], 150)
}
