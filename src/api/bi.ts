import { mockRequest } from './request'
import { BI_SALES_TREND, BI_STAGE_PIE, BI_STATS, BI_TODOS } from '@/mock/bi'
import type { EChartsOption } from 'echarts'
import type { StatData, TodoItem } from '@/types/dashboard'

/**
 * BI 仪表盘示例 service（任务 16）。
 * 计划文件清单仅列 mock/bi.ts；按基线规则「页面只依赖 api/*」（规格 §9），补薄封装出口。
 */
export interface BiDashboard {
  stats: StatData[]
  salesTrend: EChartsOption
  stagePie: EChartsOption
  todos: TodoItem[]
}

export function getBiDashboard(): Promise<BiDashboard> {
  return mockRequest(
    () => ({
      stats: structuredClone(BI_STATS),
      salesTrend: BI_SALES_TREND,
      stagePie: BI_STAGE_PIE,
      todos: structuredClone(BI_TODOS),
    }),
    250,
  )
}
