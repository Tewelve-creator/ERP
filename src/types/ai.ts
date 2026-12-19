/** 建议溯源条目（REQ-102：说明依据的数据、规则或模型） */
export interface AiTrace {
  basisType: 'data' | 'rule' | 'model'
  description: string
}

export const AI_TRACE_TYPE_LABEL: Record<AiTrace['basisType'], string> = {
  data: '数据依据',
  rule: '规则依据',
  model: '模型判断',
}

/**
 * AI 建议（REQ-101~103 / REQ-203 / AG3）：
 * - fundRelated=true 的建议：卡片必须显示「资金类 · 需人工确认（双人复核）」标签，
 *   采纳前必须弹确认对话框，任何路径不得直接产生「已执行」结果。
 * - status 构成采纳闭环：pending → adopted（生成草稿单据）/ rejected（原因留痕）。
 */
export interface AiSuggestion {
  id: string
  agentId: string
  agentName: string
  title: string
  conclusion: string
  traces: AiTrace[]
  fundRelated: boolean
  status: 'pending' | 'adopted' | 'rejected'
  rejectReason?: string
  /** 采纳后跳转生成草稿单据的路由 */
  targetRoute?: string
  createdAt: string
}
