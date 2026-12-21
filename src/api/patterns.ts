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
import type { DocLine, DocStatus, DocTimelineEntry } from '@/types/document'
import type { AiSuggestion } from '@/types/ai'
import type { StatData, TodoItem } from '@/types/dashboard'
import type { OrgNodeData } from '@/types/org'

// 状态机已抽取至 api/doc-flow.ts（任务 12 计划内重构）；此处 re-export 保持 patterns 演示导入路径兼容
export { transitionDoc } from './doc-flow'
export type { DocActionKey } from './doc-flow'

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

export function getPatternDoc(id: string): Promise<PatternDoc> {
  return mockRequest(() => {
    const d = getPatternDocById(id)
    if (!d) throw new Error(`单据不存在: ${id}`)
    return d
  }, 250)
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
