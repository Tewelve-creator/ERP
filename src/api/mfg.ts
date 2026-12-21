import { filterByKeyword, mockRequest, paginate } from './request'
import { MFG_BOMS, MFG_SCHEDULE_SUGGESTIONS, MFG_WORK_ORDERS } from '@/mock/mfg'
import { transitionDoc, type DocActionKey, type DocFlowLike } from './doc-flow'
import type { PageQuery, PageResult } from '@/types/common'
import type { DocStatus, DocTimelineEntry } from '@/types/document'
import type { AiSuggestion } from '@/types/ai'

export interface BomLine {
  materialCode: string
  materialName: string
  qtyPer: number
  unit: string
}

/** BOM（DEV-MFG-01：同一产品多版本，active 唯一） */
export interface Bom {
  id: string
  productCode: string
  productName: string
  version: string
  active: boolean
  lines: BomLine[]
}

export interface WorkOrder {
  id: string
  no: string
  productName: string
  plannedQty: number
  reportedQty: number
  status: DocStatus
  reversed: boolean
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

export function getBoms(): Promise<Bom[]> {
  return mockRequest(() => structuredClone(MFG_BOMS), 250)
}

/** 设为生效：目标版本 active=true，同产品其余版本自动失效（DEV-MFG-01） */
export function activateBomVersion(id: string): Promise<Bom[]> {
  return mockRequest(() => {
    const target = MFG_BOMS.find((b) => b.id === id)
    if (!target) throw new Error(`BOM 不存在: ${id}`)
    if (target.active) throw new Error('该版本已是生效版本')
    for (const b of MFG_BOMS) {
      if (b.productCode === target.productCode) b.active = b.id === id
    }
    return structuredClone(MFG_BOMS)
  }, 300)
}

export function getWorkOrders(q: PageQuery): Promise<PageResult<WorkOrder>> {
  return mockRequest(() => {
    let rows = filterByKeyword(MFG_WORK_ORDERS, q.keyword as string | undefined, (w) =>
      `${w.no} ${w.productName}`.toLowerCase(),
    )
    if (typeof q.status === 'string' && q.status) rows = rows.filter((w) => w.status === q.status)
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}

export function getWorkOrder(id: string): Promise<WorkOrder> {
  return mockRequest(() => {
    const w = MFG_WORK_ORDERS.find((x) => x.id === id)
    if (!w) throw new Error(`工单不存在: ${id}`)
    return structuredClone(w)
  }, 200)
}

/** 报工：reportedQty += qty；上限 plannedQty，超限抛错由视图 ElMessage 拦截 */
export function reportWork(id: string, qty: number): Promise<WorkOrder> {
  return mockRequest(() => {
    const w = MFG_WORK_ORDERS.find((x) => x.id === id)
    if (!w) throw new Error(`工单不存在: ${id}`)
    if (w.status === 'draft' || w.status === 'closed') {
      throw new Error(`当前状态（${w.status === 'draft' ? '草稿未下达' : '已关闭'}）不可报工`)
    }
    if (!Number.isFinite(qty) || qty <= 0) throw new Error('报工数量必须大于 0')
    if (w.reportedQty + qty > w.plannedQty) {
      throw new Error(
        `报工数量超计划：计划 ${w.plannedQty}、已报 ${w.reportedQty}，本次最多可报 ${w.plannedQty - w.reportedQty}`,
      )
    }
    w.reportedQty += qty
    return structuredClone(w)
  }, 300)
}

export function applyWoAction(
  id: string,
  action: DocActionKey,
  comment?: string,
): Promise<WorkOrder> {
  return mockRequest(() => applyAction(MFG_WORK_ORDERS, id, action, comment, '生产经理·沈建国'), 300)
}

/** 排产建议（scheduler 静态池；NG2 不做 APS 优化，页头说明） */
export function getScheduleSuggestions(): Promise<AiSuggestion[]> {
  return mockRequest(() => structuredClone(MFG_SCHEDULE_SUGGESTIONS), 250)
}
