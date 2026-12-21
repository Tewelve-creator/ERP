import { filterByKeyword, mockRequest, paginate } from './request'
import { PM_PROJECTS, buildDailyCosts } from '@/mock/pm'
import type { PageQuery, PageResult } from '@/types/common'

/** 成本中心字典（经 api 层出口，视图不直接触 mock） */
export { PM_COST_CENTERS } from '@/mock/pm'

/** 项目（P1 简化：立项/执行/关闭三态） */
export interface Project {
  id: string
  code: string
  name: string
  status: 'initiated' | 'executing' | 'closed'
  budget: number
  actualCost: number
  owner: string
}

export const PROJECT_STATUS_LABEL: Record<Project['status'], string> = {
  initiated: '已立项',
  executing: '执行中',
  closed: '已关闭',
}

/** 按天成本行（FIN-203/REQ-402：按天归集到项目/订单/成本中心） */
export interface ProjectCostPoint {
  date: string
  cost: number
  costCenter: string
}

export interface ProjectCost {
  daily: ProjectCostPoint[]
  budget: number
  actualCost: number
}

export function getProjects(q: PageQuery): Promise<PageResult<Project>> {
  return mockRequest(() => {
    let rows = filterByKeyword(PM_PROJECTS, q.keyword as string | undefined, (p) =>
      `${p.code} ${p.name} ${p.owner}`.toLowerCase(),
    )
    if (typeof q.status === 'string' && q.status) rows = rows.filter((p) => p.status === q.status)
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}

export function getProjectCost(id: string): Promise<ProjectCost> {
  return mockRequest(() => {
    const p = PM_PROJECTS.find((x) => x.id === id)
    if (!p) throw new Error(`项目不存在: ${id}`)
    return {
      daily: buildDailyCosts(p),
      budget: p.budget,
      actualCost: p.actualCost,
    }
  }, 300)
}
