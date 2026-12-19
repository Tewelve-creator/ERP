import { mockRequest } from './request'
import { SUGGESTION_POOL } from '@/mock/ai'
import type { AiSuggestion } from '@/types/ai'

/**
 * AI 建议跨页共享 service（任务 10 最小集；任务 14 扩展智能体管理与审计）。
 * adopt/reject 修改共享内存池 → 工作台 / 建议工作台 / 补货页状态一致。
 */
export interface SuggestionFilter {
  agentId?: string
  status?: AiSuggestion['status']
}

export function getSuggestions(filter: SuggestionFilter = {}): Promise<AiSuggestion[]> {
  return mockRequest(() => {
    let rows = structuredClone(SUGGESTION_POOL)
    if (filter.agentId) rows = rows.filter((s) => s.agentId === filter.agentId)
    if (filter.status) rows = rows.filter((s) => s.status === filter.status)
    return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, 250)
}

export function adoptSuggestion(id: string): Promise<boolean> {
  return mockRequest(() => {
    const s = SUGGESTION_POOL.find((x) => x.id === id)
    if (!s || s.status !== 'pending') return false
    s.status = 'adopted'
    return true
  }, 200)
}

export function rejectSuggestion(id: string, reason: string): Promise<boolean> {
  return mockRequest(() => {
    const s = SUGGESTION_POOL.find((x) => x.id === id)
    if (!s || s.status !== 'pending') return false
    s.status = 'rejected'
    s.rejectReason = reason
    return true
  }, 200)
}
