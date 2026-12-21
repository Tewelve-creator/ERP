import { filterByKeyword, mockRequest, paginate } from './request'
import {
  SCM_DELIVERIES,
  SCM_INVENTORY,
  SCM_POS,
  SCM_SOS,
  SCM_STOCKTAKES,
  SCM_TODAY,
  suggestionToLines,
} from '@/mock/scm'
import { MDM_MATERIALS, MDM_SUPPLIERS } from '@/mock/mdm'
import { transitionDoc, type DocActionKey, type DocFlowLike } from './doc-flow'
import { getSuggestions } from './ai'
import type { PageQuery, PageResult } from '@/types/common'
import type { DocLine, DocStatus, DocTimelineEntry } from '@/types/document'
import type { AiSuggestion } from '@/types/ai'

/** 采购订单（SCM-101/104/105；matchStatus='diff' → 详情页三单匹配拦截横幅） */
export interface PurchaseOrder {
  id: string
  no: string
  date: string
  supplierCode: string
  supplierName: string
  amount: number
  status: DocStatus
  reversed: boolean
  matchStatus: 'matched' | 'diff'
  diffAmount?: number
  /** 非空 = 该草稿由补货建议生成（REQ-103，列表页显示来源标记） */
  fromSuggestion?: string
  lines: DocLine[]
  timeline: DocTimelineEntry[]
}

/** 销售订单（SCM-201/203：creditUsed/creditLimit >80% 详情页红色预警） */
export interface SalesOrder {
  id: string
  no: string
  date: string
  customerCode: string
  customerName: string
  amount: number
  status: DocStatus
  reversed: boolean
  creditLimit: number
  creditUsed: number
  lines: DocLine[]
  timeline: DocTimelineEntry[]
}

/** 发货单（单据模式简版） */
export interface DeliveryNote {
  id: string
  no: string
  soNo: string
  soId: string
  customerName: string
  receiver: string
  receiverPhone: string
  address: string
  status: DocStatus
  reversed: boolean
  lines: DocLine[]
  timeline: DocTimelineEntry[]
}

/** 库存四维量（SCM-303/304） */
export interface InventoryItem {
  materialCode: string
  materialName: string
  warehouse: string
  qtyOnHand: number
  qtyAvailable: number
  qtyInTransit: number
  qtyLocked: number
  safetyStock: number
  belowSafety: boolean
}

export interface StocktakeLine {
  materialCode: string
  materialName: string
  bookQty: number
  actualQty: number
  diff: number
}

/** 盘点单（SCM-305：过账提示自动生成调整凭证） */
export interface StocktakeNote {
  id: string
  no: string
  warehouse: string
  status: DocStatus
  reversed: boolean
  lines: StocktakeLine[]
  timeline: DocTimelineEntry[]
}

/** 通用：池内状态流转（与财务 applyVoucherAction 同构） */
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

export function getPurchaseOrders(q: PageQuery): Promise<PageResult<PurchaseOrder>> {
  return mockRequest(() => {
    let rows = filterByKeyword(SCM_POS, q.keyword as string | undefined, (p) =>
      `${p.no} ${p.supplierName}`.toLowerCase(),
    )
    if (typeof q.status === 'string' && q.status) rows = rows.filter((p) => p.status === q.status)
    if (typeof q.matchStatus === 'string' && q.matchStatus) {
      rows = rows.filter((p) => p.matchStatus === q.matchStatus)
    }
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}

export function getPurchaseOrder(id: string): Promise<PurchaseOrder> {
  return mockRequest(() => {
    const p = SCM_POS.find((x) => x.id === id)
    if (!p) throw new Error(`采购订单不存在: ${id}`)
    return structuredClone(p)
  }, 200)
}

export function applyPoAction(id: string, action: DocActionKey, comment?: string): Promise<PurchaseOrder> {
  return mockRequest(() => applyAction(SCM_POS, id, action, comment, '采购经理·赵刚'), 300)
}

export function getSalesOrder(id: string): Promise<SalesOrder> {
  return mockRequest(() => {
    const s = SCM_SOS.find((x) => x.id === id)
    if (!s) throw new Error(`销售订单不存在: ${id}`)
    return structuredClone(s)
  }, 200)
}

export function applySoAction(id: string, action: DocActionKey, comment?: string): Promise<SalesOrder> {
  return mockRequest(() => applyAction(SCM_SOS, id, action, comment, '销售经理·孙丽'), 300)
}

export function getDeliveryNote(id: string): Promise<DeliveryNote> {
  return mockRequest(() => {
    const d = SCM_DELIVERIES.find((x) => x.id === id)
    if (!d) throw new Error(`发货单不存在: ${id}`)
    return structuredClone(d)
  }, 200)
}

/** 按销售订单号查关联发货单（so-detail 跳转发货单用） */
export function getDeliveriesBySoNo(soNo: string): Promise<DeliveryNote[]> {
  return mockRequest(() => structuredClone(SCM_DELIVERIES.filter((d) => d.soNo === soNo)), 200)
}

/** 仓库字典（inventory 筛选用；经 api 层出口，视图不直接触 mock） */
export { WAREHOUSES as SCM_WAREHOUSES } from '@/mock/scm'

export function applyDeliveryAction(
  id: string,
  action: DocActionKey,
  comment?: string,
): Promise<DeliveryNote> {
  return mockRequest(() => applyAction(SCM_DELIVERIES, id, action, comment, '库管经理·周斌'), 300)
}

export function getInventory(q: PageQuery): Promise<PageResult<InventoryItem>> {
  return mockRequest(() => {
    let rows = filterByKeyword(SCM_INVENTORY, q.keyword as string | undefined, (r) =>
      `${r.materialCode} ${r.materialName}`.toLowerCase(),
    )
    if (typeof q.warehouse === 'string' && q.warehouse) {
      rows = rows.filter((r) => r.warehouse === q.warehouse)
    }
    if (q.belowSafetyOnly === true || q.belowSafetyOnly === 'true') {
      rows = rows.filter((r) => r.belowSafety)
    }
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}

export function getStocktakes(q: PageQuery): Promise<PageResult<StocktakeNote>> {
  return mockRequest(() => {
    const rows = filterByKeyword(SCM_STOCKTAKES, q.keyword as string | undefined, (s) =>
      `${s.no} ${s.warehouse}`.toLowerCase(),
    )
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}

export function applyStocktakeAction(
  id: string,
  action: DocActionKey,
  comment?: string,
): Promise<StocktakeNote> {
  return mockRequest(() => applyAction(SCM_STOCKTAKES, id, action, comment, '库管经理·周斌'), 300)
}

/** 补货建议（SCM-106）：共享池过滤 inventory-alert 智能体 */
export function getReplenishSuggestions(): Promise<AiSuggestion[]> {
  return getSuggestions({ agentId: 'inventory-alert' })
}

/** 采纳补货建议 → 池顶新增采购订单草稿（REQ-103；列表跳转后即见） */
export function createPoFromSuggestion(s: AiSuggestion): Promise<PurchaseOrder> {
  return mockRequest(() => {
    const { supplierIdx, specs } = suggestionToLines(s)
    const sup = MDM_SUPPLIERS[supplierIdx]
    const seq = SCM_POS.length + 1
    const ls: DocLine[] = specs.map(([mi, qty, price], i) => {
      const m = MDM_MATERIALS[mi]
      return {
        id: `dl-gen-${seq}-${i}`,
        code: m.code,
        name: m.name,
        qty,
        unit: m.unit,
        price,
        amount: Math.round(qty * price * 100) / 100,
      }
    })
    const draft: PurchaseOrder = {
      id: `po-gen-${seq}`,
      no: `PO-2026-${String(seq).padStart(4, '0')}`,
      date: SCM_TODAY,
      supplierCode: sup.code,
      supplierName: sup.name,
      amount: Math.round(ls.reduce((t, l) => t + l.amount, 0) * 100) / 100,
      status: 'draft',
      reversed: false,
      matchStatus: 'matched',
      fromSuggestion: s.id,
      lines: ls,
      timeline: [
        {
          action: 'draft',
          operator: 'AI 补货建议',
          time: '2026-12-19 12:00:00',
          comment: `由补货建议生成（${s.id}）`,
        },
      ],
    }
    SCM_POS.unshift(draft)
    return structuredClone(draft)
  }, 300)
}
