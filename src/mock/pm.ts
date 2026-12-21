import type { Project, ProjectCostPoint } from '@/api/pm'

/** 6 个项目（initiated/executing/closed 全状态；PRJ-2026-013 实际成本逼近预算演示预警） */
export const PM_PROJECTS: Project[] = [
  { id: 'prj-011', code: 'PRJ-2026-011', name: '智能装配线二期改造', status: 'executing', budget: 1200000, actualCost: 786400, owner: '项目经理·韩磊' },
  { id: 'prj-012', code: 'PRJ-2026-012', name: '新客户样机试制', status: 'executing', budget: 350000, actualCost: 152300, owner: '项目经理·徐珍' },
  { id: 'prj-013', code: 'PRJ-2026-013', name: '仓储自动化立库项目', status: 'executing', budget: 880000, actualCost: 818900, owner: '项目经理·韩磊' },
  { id: 'prj-014', code: 'PRJ-2026-014', name: '出口机型 CE 认证', status: 'initiated', budget: 260000, actualCost: 18000, owner: '项目经理·徐珍' },
  { id: 'prj-015', code: 'PRJ-2026-015', name: '老厂设备搬迁', status: 'closed', budget: 470000, actualCost: 452600, owner: '项目经理·韩磊' },
  { id: 'prj-016', code: 'PRJ-2026-016', name: 'MES 一期上线', status: 'closed', budget: 980000, actualCost: 917500, owner: '项目经理·徐珍' },
]

/** 成本中心（REQ-402：成本按天归集到项目/订单/成本中心） */
export const PM_COST_CENTERS = ['装配车间', '外协加工', '差旅与其他'] as const

/** 确定性伪随机（同一项目每次生成一致） */
function seeded(seedStr: string): () => number {
  let s = 0
  for (let i = 0; i < seedStr.length; i++) s = (s * 31 + seedStr.charCodeAt(i)) >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

/**
 * 按天归集的项目成本（12-01 ~ 12-19）：
 * 生成后整体缩放，使合计与项目 actualCost 一致（口径闭环，末行吸收舍入差）。
 */
export function buildDailyCosts(project: Project): ProjectCostPoint[] {
  const rand = seeded(project.id)
  const days: ProjectCostPoint[] = []
  for (let d = 1; d <= 19; d++) {
    const date = `2026-12-${String(d).padStart(2, '0')}`
    const weekend = d % 7 === 6 || d % 7 === 0
    const costCenter = PM_COST_CENTERS[(d + project.id.length) % PM_COST_CENTERS.length]
    const raw = weekend ? Math.round(rand() * 4000) : Math.round(8000 + rand() * 42000)
    days.push({ date, cost: raw, costCenter })
  }
  const rawSum = days.reduce((s, x) => s + x.cost, 0)
  const scale = project.actualCost / rawSum
  let acc = 0
  return days.map((x, i) => {
    if (i === days.length - 1) return { ...x, cost: project.actualCost - acc }
    const cost = Math.round(x.cost * scale)
    acc += cost
    return { ...x, cost }
  })
}
