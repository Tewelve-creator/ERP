import { filterByKeyword, mockRequest, paginate } from './request'
import { CRM_LEADS, CRM_OPPORTUNITIES, CRM_QUOTES } from '@/mock/crm'
import { SCM_SOS } from '@/mock/scm'
import { MDM_CUSTOMERS } from '@/mock/mdm'
import { transitionDoc, type DocActionKey, type DocFlowLike } from './doc-flow'
import type { SalesOrder } from './scm'
import type { PageQuery, PageResult } from '@/types/common'
import type { DocLine, DocStatus, DocTimelineEntry } from '@/types/document'

/** 商机（P1 简化：5 阶段看板，moveOpportunity 单步移动） */
export interface Opportunity {
  id: string
  name: string
  customerName: string
  stage: '初步接触' | '需求确认' | '方案报价' | '商务谈判' | '赢单'
  amount: number
  winRate: number
  owner: string
}

/** 看板阶段顺序（钉死） */
export const OPPORTUNITY_STAGES: Opportunity['stage'][] = [
  '初步接触',
  '需求确认',
  '方案报价',
  '商务谈判',
  '赢单',
]

export interface Lead {
  id: string
  name: string
  source: string
  status: 'new' | 'following' | 'converted' | 'dropped'
  owner: string
  createdAt: string
}

export const LEAD_STATUS_LABEL: Record<Lead['status'], string> = {
  new: '新线索',
  following: '跟进中',
  converted: '已转化',
  dropped: '已放弃',
}

/** 报价单（单据模式；approved 后可转销售订单，DEV-CRM-02） */
export interface Quote {
  id: string
  no: string
  customerName: string
  amount: number
  status: DocStatus
  reversed: boolean
  lines: DocLine[]
  timeline: DocTimelineEntry[]
}

function applyAction<T extends DocFlowLike & { id: string }>(
  pool: T[],
  id: string,
  action: DocActionKey,
  comment?: string,
  operator = '演示用户',
): T {
  const idx = pool.findIndex((x) => x.id === id)
  if (idx === -1) throw new Error(`单据不存在: ${id}`)
  const updated = transitionDoc(pool[idx], action, comment, operator)
  pool[idx] = updated
  return structuredClone(updated)
}

export function getOpportunities(): Promise<Opportunity[]> {
  return mockRequest(() => structuredClone(CRM_OPPORTUNITIES), 250)
}

/** 看板卡片单步移动（首/末阶段越界抛错） */
export function moveOpportunity(id: string, dir: 'next' | 'prev'): Promise<Opportunity> {
  return mockRequest(() => {
    const op = CRM_OPPORTUNITIES.find((x) => x.id === id)
    if (!op) throw new Error(`商机不存在: ${id}`)
    const idx = OPPORTUNITY_STAGES.indexOf(op.stage)
    const to = idx + (dir === 'next' ? 1 : -1)
    if (to < 0) throw new Error('已处于首阶段，无法前移')
    if (to >= OPPORTUNITY_STAGES.length) throw new Error('赢单为终阶段，无法后移')
    op.stage = OPPORTUNITY_STAGES[to]
    if (op.stage === '赢单') op.winRate = 1
    return structuredClone(op)
  }, 250)
}

export function getLeads(q: PageQuery): Promise<PageResult<Lead>> {
  return mockRequest(() => {
    let rows = filterByKeyword(CRM_LEADS, q.keyword as string | undefined, (l) =>
      `${l.name} ${l.source} ${l.owner}`.toLowerCase(),
    )
    if (typeof q.status === 'string' && q.status) rows = rows.filter((l) => l.status === q.status)
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}

export function getQuote(id: string): Promise<Quote> {
  return mockRequest(() => {
    const q = CRM_QUOTES.find((x) => x.id === id)
    if (!q) throw new Error(`报价单不存在: ${id}`)
    return structuredClone(q)
  }, 200)
}

export function applyQuoteAction(
  id: string,
  action: DocActionKey,
  comment?: string,
): Promise<Quote> {
  return mockRequest(() => applyAction(CRM_QUOTES, id, action, comment, '销售经理·孙丽'), 300)
}

/** 报价转销售订单（DEV-CRM-02 承接：草稿写入 SCM 共享池，跳转后即见） */
export function convertQuoteToSo(id: string): Promise<SalesOrder> {
  return mockRequest(() => {
    const q = CRM_QUOTES.find((x) => x.id === id)
    if (!q) throw new Error(`报价单不存在: ${id}`)
    if (q.status !== 'approved') throw new Error('仅已审核报价单可转销售订单')
    const cus = MDM_CUSTOMERS.find((c) => c.name === q.customerName) ?? MDM_CUSTOMERS[0]
    const seq = SCM_SOS.length + 1
    const so: SalesOrder = {
      id: `so-${String(seq).padStart(4, '0')}`,
      no: `SO-2026-${String(seq).padStart(4, '0')}`,
      date: '2026-12-19',
      customerCode: cus.code,
      customerName: cus.name,
      amount: q.amount,
      status: 'draft',
      reversed: false,
      creditLimit: cus.creditLimit,
      creditUsed: cus.creditUsed,
      lines: structuredClone(q.lines),
      timeline: [
        {
          action: 'draft',
          operator: '报价转化',
          time: '2026-12-19 12:00:00',
          comment: `由报价单 ${q.no} 生成（DEV-CRM-02）`,
        },
      ],
    }
    SCM_SOS.unshift(so)
    return structuredClone(so)
  }, 350)
}
