import type { DocStatus, DocTimelineEntry } from '@/types/document'

export interface OperatorSet {
  draft: string
  pending: string
  approved: string
  posted: string
  closed: string
}

/** 按单据当前状态生成完整流转历史时间轴（mock 种子通用 helper） */
export function buildDocTimeline(
  status: DocStatus,
  reversed: boolean,
  date: string,
  ops: OperatorSet,
): DocTimelineEntry[] {
  const order: { action: DocStatus; hour: number }[] = [
    { action: 'draft', hour: 9 },
    { action: 'pending', hour: 10 },
    { action: 'approved', hour: 14 },
    { action: 'posted', hour: 15 },
    { action: 'closed', hour: 18 },
  ]
  const idx = order.findIndex((o) => o.action === status)
  const entries: DocTimelineEntry[] = order.slice(0, idx + 1).map((s) => ({
    action: s.action,
    operator: ops[s.action],
    time: `${date} ${String(s.hour).padStart(2, '0')}:00:00`,
  }))
  if (reversed) {
    entries.push({
      action: 'reversed',
      operator: ops.posted,
      time: `${date} 20:00:00`,
      comment: '红冲处理，保留与原单据关联',
    })
  }
  return entries
}
