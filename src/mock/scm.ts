import type { DocLine, DocStatus } from '@/types/document'
import type { AiSuggestion } from '@/types/ai'
import type {
  DeliveryNote,
  InventoryItem,
  PurchaseOrder,
  SalesOrder,
  StocktakeNote,
} from '@/api/scm'
import { MDM_CUSTOMERS, MDM_MATERIALS, MDM_SUPPLIERS } from './mdm'
import { buildDocTimeline } from './timeline'

export const SCM_TODAY = '2026-12-19'

const PO_OPS = {
  draft: '采购员·陈明',
  pending: '采购员·陈明',
  approved: '采购经理·赵刚',
  posted: '系统自动过账',
  closed: '采购经理·赵刚',
}
const SO_OPS = {
  draft: '销售员·吴倩',
  pending: '销售员·吴倩',
  approved: '销售经理·孙丽',
  posted: '系统自动过账',
  closed: '销售经理·孙丽',
}
const WH_OPS = {
  draft: '仓管员·郑海',
  pending: '仓管员·郑海',
  approved: '库管经理·周斌',
  posted: '系统自动过账',
  closed: '库管经理·周斌',
}

/** [物料下标, 数量, 单价] → DocLine[]（金额自动计算） */
function lines(specs: [number, number, number][]): DocLine[] {
  return specs.map(([mi, qty, price], i) => {
    const m = MDM_MATERIALS[mi]
    return {
      id: `dl-${mi}-${i}-${qty}`,
      code: m.code,
      name: m.name,
      qty,
      unit: m.unit,
      price,
      amount: Math.round(qty * price * 100) / 100,
    }
  })
}

function sum(ls: DocLine[]): number {
  return Math.round(ls.reduce((s, l) => s + l.amount, 0) * 100) / 100
}

function po(
  seq: number,
  day: number,
  supIdx: number,
  status: DocStatus,
  matchStatus: PurchaseOrder['matchStatus'],
  specs: [number, number, number][],
  diffAmount?: number,
): PurchaseOrder {
  const sup = MDM_SUPPLIERS[supIdx]
  const ls = lines(specs)
  const date = `2026-12-${String(day).padStart(2, '0')}`
  return {
    id: `po-${String(seq).padStart(4, '0')}`,
    no: `PO-2026-${String(seq).padStart(4, '0')}`,
    date,
    supplierCode: sup.code,
    supplierName: sup.name,
    amount: sum(ls),
    status,
    reversed: false,
    matchStatus,
    diffAmount,
    lines: ls,
    timeline: buildDocTimeline(status, false, date, PO_OPS),
  }
}

/** 9 张采购订单：po-0003 为三单匹配差异拦截单（SCM-105，呼应 AI 建议 ai-s003/ai-p002） */
export const SCM_POS: PurchaseOrder[] = [
  po(1, 1, 0, 'posted', 'matched', [[0, 120, 185.5], [1, 60, 96]]),
  po(2, 3, 1, 'approved', 'matched', [[5, 300, 32.8]]),
  po(3, 5, 0, 'posted', 'diff', [[2, 10, 1250]], 1250),
  po(4, 8, 4, 'pending', 'matched', [[4, 500, 18.5]]),
  po(5, 12, 5, 'draft', 'matched', [[8, 40, 210]]),
  po(6, 10, 3, 'posted', 'matched', [[6, 5, 3800]]),
  po(7, 14, 7, 'pending', 'matched', [[7, 2, 12800]]),
  po(8, 20, 9, 'closed', 'matched', [[9, 20, 320]]),
  po(9, 15, 6, 'posted', 'matched', [[10, 200, 45]]),
]

function so(
  seq: number,
  day: number,
  cusIdx: number,
  status: DocStatus,
  creditLimit: number,
  creditUsed: number,
  specs: [number, number, number][],
): SalesOrder {
  const cus = MDM_CUSTOMERS[cusIdx]
  const ls = lines(specs)
  const date = `2026-12-${String(day).padStart(2, '0')}`
  return {
    id: `so-${String(seq).padStart(4, '0')}`,
    no: `SO-2026-${String(seq).padStart(4, '0')}`,
    date,
    customerCode: cus.code,
    customerName: cus.name,
    amount: sum(ls),
    status,
    reversed: false,
    creditLimit,
    creditUsed,
    lines: ls,
    timeline: buildDocTimeline(status, false, date, SO_OPS),
  }
}

/** 8 张销售订单：so-0007 信用占用 93%（SCM-203 红色预警；金额与应收 AR-2026-0199 一致） */
export const SCM_SOS: SalesOrder[] = [
  so(1, 2, 1, 'posted', 1600000, 880000, [[1, 400, 96]]),
  so(2, 4, 2, 'closed', 1000000, 320000, [[5, 800, 32.8]]),
  so(3, 6, 2, 'posted', 1000000, 433000, [[0, 500, 185.5], [5, 625, 32.4]]),
  so(4, 8, 3, 'approved', 2000000, 210000, [[6, 8, 3800]]),
  so(5, 10, 4, 'pending', 800000, 120000, [[1, 800, 96], [10, 52, 45]]),
  so(6, 12, 5, 'posted', 600000, 150000, [[4, 1500, 18.5]]),
  so(7, 16, 0, 'posted', 200000, 186000, [[3, 20, 3600], [10, 320, 45]]),
  so(8, 18, 6, 'draft', 1200000, 60000, [[9, 60, 320]]),
]

/** 3 张发货单（关联 SO） */
export const SCM_DELIVERIES: DeliveryNote[] = [
  {
    id: 'dl-0001',
    no: 'FH-2026-0021',
    soNo: 'SO-2026-0001',
    soId: 'so-0001',
    customerName: MDM_CUSTOMERS[1].name,
    receiver: '李经理',
    receiverPhone: '13810013579',
    address: '江苏省苏州市工业园区精密路 88 号',
    status: 'posted',
    reversed: false,
    lines: lines([[1, 400, 96]]),
    timeline: buildDocTimeline('posted', false, '2026-12-03', WH_OPS),
  },
  {
    id: 'dl-0002',
    no: 'FH-2026-0025',
    soNo: 'SO-2026-0003',
    soId: 'so-0003',
    customerName: MDM_CUSTOMERS[2].name,
    receiver: '张经理',
    receiverPhone: '13810027158',
    address: '浙江省宁波市北仑区港口大道 12 号',
    status: 'approved',
    reversed: false,
    lines: lines([[0, 500, 185.5], [5, 625, 32.4]]),
    timeline: buildDocTimeline('approved', false, '2026-12-07', WH_OPS),
  },
  {
    id: 'dl-0003',
    no: 'FH-2026-0031',
    soNo: 'SO-2026-0007',
    soId: 'so-0007',
    customerName: MDM_CUSTOMERS[0].name,
    receiver: '王经理',
    receiverPhone: '13810000000',
    address: '浙江省杭州市滨江区华腾路 66 号',
    status: 'pending',
    reversed: false,
    lines: lines([[3, 20, 3600], [10, 320, 45]]),
    timeline: buildDocTimeline('pending', false, '2026-12-17', WH_OPS),
  },
]

export const WAREHOUSES = ['原材料一号仓', '成品二号仓', '电子件三号仓']

/**
 * 20 行库存（四维量：在手/可用/在途/锁定，SCM-304）。
 * 与 AI 建议数据对齐：idx0 冷轧钢板可用 80 < 安全库存 150（ai-s001）；
 * idx2 伺服电机可用 52，逼近再订货点 45（ai-s005）。
 */
export const SCM_INVENTORY: InventoryItem[] = MDM_MATERIALS.slice(0, 20).map((m, i) => {
  const onHand = i === 0 ? 96 : i === 2 ? 58 : 200 + ((i * 137) % 900)
  const locked = i === 0 ? 16 : i === 2 ? 6 : Math.round(onHand * 0.1)
  const available = onHand - locked
  return {
    materialCode: m.code,
    materialName: m.name,
    warehouse: WAREHOUSES[i % 3],
    qtyOnHand: onHand,
    qtyAvailable: available,
    qtyInTransit: (i * 53) % 120,
    qtyLocked: locked,
    safetyStock: m.safetyStock,
    belowSafety: available < m.safetyStock,
  }
})

/** 3 张盘点单（差异 ≠0 行红色；过账提示自动生成调整凭证 SCM-305） */
export const SCM_STOCKTAKES: StocktakeNote[] = [
  {
    id: 'st-0001',
    no: 'PD-2026-0011',
    warehouse: '原材料一号仓',
    status: 'draft',
    reversed: false,
    lines: [
      { materialCode: MDM_MATERIALS[0].code, materialName: MDM_MATERIALS[0].name, bookQty: 96, actualQty: 94, diff: -2 },
      { materialCode: MDM_MATERIALS[1].code, materialName: MDM_MATERIALS[1].name, bookQty: 318, actualQty: 318, diff: 0 },
      { materialCode: MDM_MATERIALS[5].code, materialName: MDM_MATERIALS[5].name, bookQty: 742, actualQty: 745, diff: 3 },
      { materialCode: MDM_MATERIALS[10].code, materialName: MDM_MATERIALS[10].name, bookQty: 260, actualQty: 260, diff: 0 },
    ],
    timeline: buildDocTimeline('draft', false, '2026-12-18', WH_OPS),
  },
  {
    id: 'st-0002',
    no: 'PD-2026-0010',
    warehouse: '成品二号仓',
    status: 'posted',
    reversed: false,
    lines: [
      { materialCode: MDM_MATERIALS[3].code, materialName: MDM_MATERIALS[3].name, bookQty: 88, actualQty: 88, diff: 0 },
      { materialCode: MDM_MATERIALS[7].code, materialName: MDM_MATERIALS[7].name, bookQty: 26, actualQty: 26, diff: 0 },
    ],
    timeline: buildDocTimeline('posted', false, '2026-12-10', WH_OPS),
  },
  {
    id: 'st-0003',
    no: 'PD-2026-0012',
    warehouse: '电子件三号仓',
    status: 'pending',
    reversed: false,
    lines: [
      { materialCode: MDM_MATERIALS[2].code, materialName: MDM_MATERIALS[2].name, bookQty: 58, actualQty: 57, diff: -1 },
      { materialCode: MDM_MATERIALS[6].code, materialName: MDM_MATERIALS[6].name, bookQty: 24, actualQty: 24, diff: 0 },
    ],
    timeline: buildDocTimeline('pending', false, '2026-12-19', WH_OPS),
  },
]

/** 补货建议 → 生成的采购订单草稿行（其余建议走通用兜底行） */
export const SUGGESTION_PO_MAP: Record<string, { supplierIdx: number; specs: [number, number, number][] }> = {
  'ai-s001': { supplierIdx: 0, specs: [[0, 240, 185.5]] },
  'ai-s005': { supplierIdx: 3, specs: [[2, 40, 1250]] },
}

export function suggestionToLines(s: AiSuggestion): { supplierIdx: number; specs: [number, number, number][] } {
  return SUGGESTION_PO_MAP[s.id] ?? { supplierIdx: 0, specs: [[0, 100, 185.5]] }
}
