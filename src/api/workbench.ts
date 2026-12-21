import type { EChartsOption } from 'echarts'
import { mockRequest } from './request'
import {
  WORKBENCH_COST_PIE,
  WORKBENCH_REVENUE_TREND,
  WORKBENCH_STATS,
  WORKBENCH_TODOS,
} from '@/mock/workbench'
import { SUGGESTION_POOL } from '@/mock/ai'
import type { StatData, TodoItem } from '@/types/dashboard'
import type { AiSuggestion } from '@/types/ai'

/** 工作台数据（计划任务 10 钉死：stats 4 项 = 收入/毛利率/费用/经营现金流） */
export interface WorkbenchData {
  stats: StatData[]
  revenueTrend: EChartsOption
  costPie: EChartsOption
  todos: TodoItem[]
  suggestions: AiSuggestion[]
}

export function getWorkbenchData(): Promise<WorkbenchData> {
  return mockRequest(
    () => ({
      stats: structuredClone(WORKBENCH_STATS),
      revenueTrend: structuredClone(WORKBENCH_REVENUE_TREND),
      costPie: structuredClone(WORKBENCH_COST_PIE),
      todos: structuredClone(WORKBENCH_TODOS),
      // 最新 3 条待处理建议（共享池，跨页一致）
      suggestions: structuredClone(
        SUGGESTION_POOL.filter((s) => s.status === 'pending')
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 3),
      ),
    }),
    300,
  )
}
