/**
 * 单据状态机（规格 §3.1 术语，逐字统一）：
 * 草稿 → 待审 → 已审核 → 已过账 → 已关闭
 * 「红冲」是已过账单据的附加标记（reversed），不是独立状态；禁止删除已过账凭证（FIN-003）。
 */
export type DocStatus = 'draft' | 'pending' | 'approved' | 'posted' | 'closed'

/** 状态流转顺序（DocStatusBar el-steps 用） */
export const DOC_STATUS_FLOW: DocStatus[] = ['draft', 'pending', 'approved', 'posted', 'closed']

export const DOC_STATUS_LABEL: Record<DocStatus, string> = {
  draft: '草稿',
  pending: '待审',
  approved: '已审核',
  posted: '已过账',
  closed: '已关闭',
}

/** 时间轴动作 = 状态 + 驳回 / 红冲 两个附加动作 */
export type TimelineAction = DocStatus | 'rejected' | 'reversed'

export const TIMELINE_ACTION_LABEL: Record<TimelineAction, string> = {
  ...DOC_STATUS_LABEL,
  rejected: '已驳回',
  reversed: '已红冲',
}

/** 时间轴条目（UX-003：状态 + 处理人 + 时间） */
export interface DocTimelineEntry {
  action: TimelineAction
  operator: string
  time: string
  comment?: string
}

/** 单据明细行（采购/销售/报价/发货/工单等通用复用） */
export interface DocLine {
  id: string
  code: string
  name: string
  qty: number
  unit: string
  price: number
  amount: number
}
