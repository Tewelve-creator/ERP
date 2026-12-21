import type { DocStatus, DocTimelineEntry, TimelineAction } from '@/types/document'

export type DocActionKey = 'submit' | 'approve' | 'reject' | 'post' | 'reverse' | 'close'

/**
 * 状态机所需的最小单据形状（凭证/采购订单/销售订单/工单/报价单等均满足）。
 */
export interface DocFlowLike {
  status: DocStatus
  reversed: boolean
  timeline: DocTimelineEntry[]
}

/**
 * 单据状态机唯一实现（纯函数；任务 7 定义于 api/patterns，任务 12 抽取至此共用）。
 * 矩阵：submit: draft→pending；approve: pending→approved；reject: pending→draft（意见入时间轴）；
 * post: approved→posted；reverse: posted→reversed 标记（状态保持 posted，FIN-003 保留关联）；
 * close: posted→closed。非法流转抛错。
 */
export function transitionDoc<T extends DocFlowLike>(
  doc: T,
  action: DocActionKey,
  comment?: string,
  operator = '演示用户',
): T {
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
  const next: T = { ...doc, timeline: [...doc.timeline] }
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
