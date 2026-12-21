import { mockRequest } from './request'
import { AGENTS, AUDIT_LOGS, SUGGESTION_POOL } from '@/mock/ai'
import type { AiSuggestion } from '@/types/ai'

/**
 * AI 建议跨页共享 service（任务 10 最小集；任务 14 扩展智能体管理与运行审计）。
 * adopt/reject/toggleAgent 修改共享内存池 → 工作台 / 建议工作台 / 补货页 / 智能体管理状态一致。
 */

/** 智能体（AI-202：首批 5 个，id 钉死；AI-204：停用立即停止产生新建议） */
export interface AgentInfo {
  id: string
  name: string
  description: string
  /** 授权范围说明（读/写边界，REQ-203） */
  scope: string
  enabled: boolean
  todayCount: number
}

/** 运行审计条目（AI-204：每次运行留痕、steps 可回放） */
export interface AuditEntry {
  id: string
  time: string
  agentId: string
  agentName: string
  action: string
  target: string
  result: 'success' | 'failed' | 'suggested'
  steps: { time: string; label: string }[]
}

export interface SuggestionFilter {
  agentId?: string
  status?: AiSuggestion['status']
}

export function getAgents(): Promise<AgentInfo[]> {
  return mockRequest(() => structuredClone(AGENTS), 200)
}

/** 启停智能体（停用确认文案与 AI-204 语义由视图层负责） */
export function toggleAgent(id: string, enabled: boolean): Promise<AgentInfo> {
  return mockRequest(() => {
    const a = AGENTS.find((x) => x.id === id)
    if (!a) throw new Error(`智能体不存在: ${id}`)
    a.enabled = enabled
    return structuredClone(a)
  }, 250)
}

/** 建议流：已停用智能体的建议被过滤（AI-204 → 工作台/补货页不再出现） */
export function getSuggestions(filter: SuggestionFilter = {}): Promise<AiSuggestion[]> {
  return mockRequest(() => {
    const enabledIds = new Set(AGENTS.filter((a) => a.enabled).map((a) => a.id))
    let rows = structuredClone(SUGGESTION_POOL).filter((s) => enabledIds.has(s.agentId))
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

export function getAuditLogs(agentId?: string): Promise<AuditEntry[]> {
  return mockRequest(() => {
    const rows = agentId ? AUDIT_LOGS.filter((l) => l.agentId === agentId) : AUDIT_LOGS
    return structuredClone(rows)
  }, 250)
}
