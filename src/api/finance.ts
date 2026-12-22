import { filterByKeyword, mockRequest, paginate, sortByQuery } from './request'
import {
  buildStatement,
  FINANCE_AGING,
  FINANCE_AR_AP,
  FINANCE_CHECKLIST,
  FINANCE_VOUCHERS,
} from '@/mock/finance'
import { transitionDoc, type DocActionKey } from './doc-flow'
import type { ColumnDef, PageQuery, PageResult } from '@/types/common'
import type { DocStatus, DocTimelineEntry } from '@/types/document'

/** 凭证分录行（借/贷） */
export interface VoucherLine {
  id: string
  accountCode: string
  accountName: string
  summary: string
  debit: number
  credit: number
}

/** 会计凭证（FIN-001~004） */
export interface Voucher {
  id: string
  no: string
  date: string
  summary: string
  debitTotal: number
  status: DocStatus
  reversed: boolean
  /** FIN-003 红冲关联：被哪张凭证红冲 / 本凭证红冲了哪张（禁止直接删除已过账凭证） */
  reversedByNo?: string
  reverseOfNo?: string
  /** FIN-002 三种来源 */
  sourceLabel: '手工' | '业务单据' | '导入'
  lines: VoucherLine[]
  timeline: DocTimelineEntry[]
}

export interface ArApItem {
  id: string
  kind: 'ar' | 'ap'
  partyName: string
  no: string
  amount: number
  settled: number
  outstanding: number
  dueDate: string
  overdue: boolean
}

export interface AgingRow {
  partyName: string
  notDue: number
  d0_30: number
  d31_60: number
  d61_90: number
  d90p: number
  total: number
}

export interface ChecklistItem {
  id: string
  name: string
  passed: boolean
  detail: string
}

export interface ReportData {
  columns: ColumnDef[]
  rows: Record<string, unknown>[]
  summaryRow: Record<string, unknown>
}

/** 三大报表种类（FIN-501） */
export type StatementKind = 'balance' | 'income' | 'cashflow'

export function getVouchers(q: PageQuery): Promise<PageResult<Voucher>> {
  return mockRequest(() => {
    let rows = filterByKeyword(FINANCE_VOUCHERS, q.keyword as string | undefined, (v) =>
      `${v.no} ${v.summary}`.toLowerCase(),
    )
    if (typeof q.status === 'string' && q.status) {
      rows = rows.filter((v) => v.status === q.status)
    }
    if (typeof q.source === 'string' && q.source) {
      rows = rows.filter((v) => v.sourceLabel === q.source)
    }
    return paginate(sortByQuery(structuredClone(rows), q), q.page, q.size)
  }, 250)
}

export function getVoucher(id: string): Promise<Voucher> {
  return mockRequest(() => {
    const v = FINANCE_VOUCHERS.find((x) => x.id === id)
    if (!v) throw new Error(`凭证不存在: ${id}`)
    return structuredClone(v)
  }, 200)
}

function now(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ')
}

/**
 * 凭证状态流转（共享池变更，列表/详情跨页一致）。
 * reverse 额外生成红冲凭证并建立双向关联（FIN-003：保留原凭证与冲销凭证关联，禁止删除）。
 */
export function applyVoucherAction(
  id: string,
  action: DocActionKey,
  comment?: string,
): Promise<Voucher> {
  return mockRequest(() => {
    const idx = FINANCE_VOUCHERS.findIndex((x) => x.id === id)
    if (idx === -1) throw new Error(`凭证不存在: ${id}`)
    const updated = transitionDoc(FINANCE_VOUCHERS[idx], action, comment, '财务经理·李强')
    FINANCE_VOUCHERS[idx] = updated

    if (action === 'reverse') {
      const seq = FINANCE_VOUCHERS.length + 1
      const revNo = `红记-2026-12-${String(seq).padStart(4, '0')}`
      const reversal: Voucher = {
        ...structuredClone(updated),
        id: `v-rev-${updated.id}`,
        no: revNo,
        summary: `红冲：${updated.summary}`,
        status: 'posted',
        reversed: false,
        reversedByNo: undefined,
        reverseOfNo: updated.no,
        sourceLabel: '手工',
        lines: updated.lines.map((l) => ({ ...l, id: `${l.id}-r`, debit: -l.debit, credit: -l.credit })),
        debitTotal: -updated.debitTotal,
        timeline: [
          { action: 'draft', operator: '财务经理·李强', time: now(), comment: '生成红冲凭证' },
          { action: 'posted', operator: '系统自动过账', time: now() },
        ],
      }
      updated.reversedByNo = revNo
      FINANCE_VOUCHERS.push(reversal)
    }
    return structuredClone(FINANCE_VOUCHERS[idx])
  }, 300)
}

export function getArApList(
  q: PageQuery & { kind?: 'ar' | 'ap' },
): Promise<PageResult<ArApItem>> {
  return mockRequest(() => {
    let rows = [...FINANCE_AR_AP]
    if (q.kind) rows = rows.filter((r) => r.kind === q.kind)
    rows = filterByKeyword(rows, q.keyword as string | undefined, (r) =>
      `${r.no} ${r.partyName}`.toLowerCase(),
    )
    if (q.overdueOnly === true || q.overdueOnly === 'true') rows = rows.filter((r) => r.overdue)
    return paginate(sortByQuery(structuredClone(rows), q), q.page, q.size)
  }, 250)
}

export function getAging(period: string, orgId: string): Promise<AgingRow[]> {
  return mockRequest(() => {
    const scale =
      ({ '2026-12': 1, '2026-11': 0.93, '2026-Q4': 2.9 }[period] ?? 1) *
      ({ group: 1, suzhou: 0.55, shanghai: 0.45 }[orgId] ?? 1)
    return structuredClone(FINANCE_AGING).map((r) => ({
      ...r,
      notDue: Math.round(r.notDue * scale),
      d0_30: Math.round(r.d0_30 * scale),
      d31_60: Math.round(r.d31_60 * scale),
      d61_90: Math.round(r.d61_90 * scale),
      d90p: Math.round(r.d90p * scale),
      total: Math.round(r.total * scale),
    }))
  }, 300)
}

export function getClosingChecklist(period: string): Promise<ChecklistItem[]> {
  void period
  return mockRequest(() => structuredClone(FINANCE_CHECKLIST), 250)
}

export function getStatement(
  kind: StatementKind,
  period: string,
  orgId: string,
): Promise<ReportData> {
  return mockRequest(() => buildStatement(kind, period, orgId), 350)
}
